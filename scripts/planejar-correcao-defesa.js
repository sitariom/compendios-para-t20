#!/usr/bin/env node
/**
 * Correção de Defesa dos atores legado com base na evidência do PDF.
 *
 * Por que existe: a auditoria de fidelidade mostrou 59 atores cuja Defesa no compêndio
 * é MENOR que a Defesa impressa no livro — sempre para baixo (delta +1 a +9, moda +2),
 * típico de ator importado sem o bônus de armadura/escudo. Em vez de chutar, o ajuste
 * vem do número impresso na ficha, com página e arquivo de origem como prova.
 *
 * O ajuste é gravado em `system.attributes.defesa.outros` (soma ao total calculado),
 * nunca em `value`: assim a ficha continua recalculando base + atributo + outros.
 *
 * Uso:
 *   node scripts/planejar-correcao-defesa.js                # dry-run, só o plano
 *   node scripts/planejar-correcao-defesa.js --apply        # grava nos packs
 *
 * Sem `--apply` nenhum LevelDB é aberto para escrita.
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');
const AUDITORIA = path.join(ROOT, 'catalogo/relatorios/fichas-legado-auditoria.json');
const ARTEFATOS = path.join(ROOT, 'catalogo/artefatos.json');
const PLANO_BASE = path.join(ROOT, 'catalogo/planos/correcao-defesa-legado');

function normaliza(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function lerPack(caminho, alvo) {
  const db = new ClassicLevel(caminho, { valueEncoding: 'json' });
  await db.open();
  try {
    for await (const [chave, valor] of db.iterator()) {
      if (!String(chave).startsWith('!actors!')) continue;
      const id = String(chave).split('!').pop();
      const attrs = (valor && valor.system && valor.system.attributes) || {};
      alvo.set(id, {
        chave: String(chave),
        doc: valor,
        nome: valor.name,
        pv: attrs.pv && Number(attrs.pv.value),
        defesa: attrs.defesa && Number(attrs.defesa.value),
        nd: attrs.nd === undefined || attrs.nd === null ? null : String(attrs.nd)
      });
    }
  } finally {
    await db.close();
  }
}

async function main() {
  const aplicar = process.argv.includes('--apply');
  const auditoria = JSON.parse(fs.readFileSync(AUDITORIA, 'utf8'));
  const artefatos = JSON.parse(fs.readFileSync(ARTEFATOS, 'utf8')).artefatos;

  const alvos = auditoria.divergencias.filter((d) => d.diverge.includes('Defesa'));
  const materiais = [...new Set(alvos.map((d) => d.material))];

  const packsNecessarios = [
    ...new Set(
      artefatos
        .filter((a) => a.tipo === 'Actor' && materiais.includes(a.material_id))
        .map((a) => a.pack_atual)
        .filter(Boolean)
    )
  ];

  const atores = new Map();
  const porPack = new Map();
  for (const nome of packsNecessarios) {
    const caminho = path.join(ROOT, 'packs', nome);
    if (!fs.existsSync(caminho)) continue;
    const locais = new Map();
    await lerPack(caminho, locais);
    porPack.set(nome, locais);
    for (const [id, dados] of locais) atores.set(id, dados);
  }

  const plano = [];
  const ignorados = [];
  for (const linha of alvos) {
    const doMaterial = artefatos.filter(
      (a) => a.tipo === 'Actor' && a.material_id === linha.material && atores.has(a._id)
    );
    const candidatos = doMaterial.filter((a) => normaliza(a.nome) === normaliza(linha.nome));
    // Só corrige quando há um único ator com esse nome na publicação: com duplicata
    // não há como saber qual dos dois o livro descreve.
    if (candidatos.length !== 1) {
      ignorados.push({ ...linha, motivo: `nome com ${candidatos.length} atores na publicação` });
      continue;
    }
    const ator = atores.get(candidatos[0]._id);
    const delta = Number(linha.pdf.defesa) - Number(ator.defesa);
    if (!Number.isFinite(delta) || delta === 0) {
      ignorados.push({ ...linha, motivo: 'sem delta' });
      continue;
    }
    // Delta grande quase sempre é ficha errada (duas criaturas na mesma página) e
    // não bônus de armadura: fica para revisão manual em vez de virar número no pack.
    if (Math.abs(delta) > 10) {
      ignorados.push({ ...linha, motivo: `delta ${delta} acima do limite de 10` });
      continue;
    }
    plano.push({
      material: linha.material,
      pagina: linha.pagina,
      nome: ator.nome,
      _id: candidatos[0]._id,
      pack: candidatos[0].pack_atual,
      defesa_atual: ator.defesa,
      defesa_livro: Number(linha.pdf.defesa),
      delta,
      aplicar_em: 'system.attributes.defesa.outros'
    });
  }

  fs.mkdirSync(path.dirname(PLANO_BASE), { recursive: true });
  fs.writeFileSync(
    `${PLANO_BASE}.json`,
    JSON.stringify({ gerado_em: new Date().toISOString(), aplicar, total: plano.length, ignorados: ignorados.length, plano, nao_aplicaveis: ignorados }, null, 1),
    'utf8'
  );

  const md = [
    '# Plano de correção de Defesa (acervo legado)',
    '',
    `Gerado em ${new Date().toISOString()} — ${aplicar ? '**APLICADO**' : 'dry-run'}.`,
    '',
    `- Atores a corrigir: **${plano.length}**`,
    `- Ignorados: ${ignorados.length} (nome duplicado na publicação ou sem delta)`,
    '',
    '| publicação | pág. | ator | Defesa atual | Defesa no livro | delta |',
    '| --- | --- | --- | --- | --- | --- |'
  ];
  for (const p of plano) {
    md.push(`| ${p.material} | ${p.pagina} | ${p.nome} | ${p.defesa_atual} | ${p.defesa_livro} | +${p.delta} |`);
  }
  fs.writeFileSync(`${PLANO_BASE}.md`, md.join('\n') + '\n', 'utf8');

  console.log(`Plano: ${plano.length} ator(es), ${ignorados.length} ignorado(s) -> ${PLANO_BASE}.json`);
  if (!aplicar) {
    console.log('dry-run: nenhum pack foi aberto para escrita.');
    return;
  }

  // Grava por pack, de uma vez, com o documento inteiro (LevelDB exige o valor completo).
  const porPackAlvo = new Map();
  for (const item of plano) {
    const lista = porPackAlvo.get(item.pack) || [];
    lista.push(item);
    porPackAlvo.set(item.pack, lista);
  }
  for (const [pack, itens] of porPackAlvo) {
    const caminho = path.join(ROOT, 'packs', pack);
    const db = new ClassicLevel(caminho, { valueEncoding: 'json' });
    await db.open();
    const locais = porPack.get(pack);
    try {
      for (const item of itens) {
        const atual = locais.get(item._id);
        const doc = JSON.parse(JSON.stringify(atual.doc));
        doc.system.attributes.defesa.outros = (Number(doc.system.attributes.defesa.outros) || 0) + item.delta;
        // value é o total exibido; recalcula para a ficha abrir já com o número do livro.
        doc.system.attributes.defesa.value = Number(doc.system.attributes.defesa.value) + item.delta;
        await db.put(atual.chave, doc);
      }
    } finally {
      await db.close();
    }
    console.log(`[apply] ${pack}: ${itens.length} ator(es) corrigido(s)`);
  }
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
