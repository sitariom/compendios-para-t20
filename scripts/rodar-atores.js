#!/usr/bin/env node
/**
 * Onda de ATORES: ficha recortada do PDF (por bloco/coluna) → ator canônico no pack do material.
 *
 * A matéria-prima vem de `scripts/extract-statblocks.py`, que recorta a ficha por bloco e recusa a
 * que não fecha (nome, tipo, Defesa, PV, atributos, ND). Aqui cada ficha aceita passa por
 * `extrairBloco` — o parser canônico do projeto — e vira documento com:
 *
 *   • ND, Defesa, PV, PM, atributos, tamanho, tipo, deslocamento, sentidos, tesouro, ataques;
 *   • 34 perícias calculadas por `buildSkills` (o valor impresso é conferência, não fonte de treino);
 *   • `Fonte:` no rodapé com a página do PDF;
 *   • `flags.compendios.arte_pendente` quando o acervo não tem arte específica (mesma dívida
 *     declarada que o normalizador usa).
 *
 * O que este runner NÃO faz: inventar habilidade. Poderes/habilidades impressos ficam registrados
 * em `flags.compendios.habilidades_impressas` (texto verbatim da ficha) para a próxima onda, em vez
 * de virarem efeito sem contrato.
 *
 * Uso:
 *   node scripts/rodar-atores.js --material PUB-GUIA-DE-NPCS [--apply]
 *   node scripts/rodar-atores.js --all [--limite N] [--apply]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { ClassicLevel } = require('classic-level');

const { extrairBloco } = require('./lib/statblock-parser');
const { buildNpcActor } = require('./create-entry');
const { TOKEN_2MTT_MAP, THREAT_MAP, normalize } = require('./icon-resolver');
const { packDoMaterial, registrarPack, resolverPython, rt20Info } = require('./lib/packs');
const { resolveTargetPack } = require('./catalogo-init');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');
const TRIAGEM_PATH = path.join(ROOT, 'catalogo/triagem.json');
const EXTRACT = path.join(ROOT, 'scripts', 'extract-statblocks.py');
const CACHE_DIR = path.join(ROOT, '.tmp', 'atores');
const SAIDA_JSON = path.join(ROOT, 'catalogo', 'rodar-atores.json');
const SAIDA_MD = path.join(ROOT, 'catalogo', 'rodar-atores.md');

/** ND da ficha vem como `ND 1/2`; o ator espera `1/2`. */
function ndLimpo(ficha) {
  const m = /ND\s*([\d/]+)/i.exec(String(ficha?.nd || ''));
  return m ? m[1] : null;
}

/** Fichas completas do material, com cache em `.tmp/atores/<ID>.json`. */
function fichasDoMaterial(material, forcar = false) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const cache = path.join(CACHE_DIR, `${material.id}.json`);
  if (!forcar && fs.existsSync(cache) && fs.statSync(cache).mtimeMs > fs.statSync(material.arquivo_fonte).mtimeMs) {
    return JSON.parse(fs.readFileSync(cache, 'utf8'));
  }
  execFileSync(resolverPython(), [EXTRACT, material.arquivo_fonte, '--out', cache], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 200 * 1024 * 1024,
    stdio: ['ignore', 'ignore', 'pipe']
  });
  return JSON.parse(fs.readFileSync(cache, 'utf8'));
}

function biografiaComFonte(material, pagina) {
  return `<p><strong>Fonte:</strong> ${material.titulo}, p. ${pagina}.</p>`;
}

/** Converte o bloco estruturado em documento de ator. Puro o bastante para ser testado. */
function atorDoBloco(bloco, ficha, material) {
  const nd = ndLimpo(ficha);
  if (!nd) return null;
  // `buildNpcActor` devolve `{ actorDoc, embeddedDocs }` — tratar como documento simples gravava
  // tudo em `!actors!undefined` (um ator sobrescrevendo o outro). O par tem de ser respeitado.
  const { actorDoc: doc, embeddedDocs } = buildNpcActor({
    name: bloco.nome,
    // `buildNpcActor` aponta por padrão para a pasta "Dragão Brasil" de Ameacas_T20; num pack novo
    // esse id não existe e o audit conta cada documento como "pasta órfã". Sem pasta no pack novo.
    folder: null,
    nd,
    papel: /lacaio/i.test(ficha.tipo_linha || '') ? 'lacaio' : /solo/i.test(ficha.tipo_linha || '') ? 'solo' : 'padrao',
    tipoMonstro: bloco.tipo,
    raca: `${bloco.tipoPalavra}${bloco.subtipo ? ` (${bloco.subtipo})` : ''}`,
    tamanho: bloco.tamanho,
    deslocamento: bloco.deslocamento || '9m (6q)',
    sentidos: bloco.sentidos || '',
    tesouro: bloco.tesouro || 'Nenhum',
    atributos: bloco.atributos,
    attributes: {
      pv: { value: bloco.pv, max: bloco.pv },
      pm: { value: bloco.pm || 0, max: bloco.pm || 0 },
      defesa: { value: bloco.defesa }
    },
    ataquescac: bloco.ataquescac,
    ataquesad: bloco.ataquesad,
    biography: biografiaComFonte(material, ficha.pagina)
  });
  // Arte: só entra se o acervo tem **arte específica** para este nome. O resolvedor devolve
  // fallback genérico (colosso para qualquer ameaça, lynel para qualquer criatura) quando não
  // conhece a criatura — e um Hippion com cara de colosso é mentira visual. Sem mapa específico, o
  // documento assume a dívida (`arte_pendente`) e fica com o placeholder neutro.
  const chave = normalize(bloco.nome || '');
  const temArteEspecifica = Boolean(TOKEN_2MTT_MAP[chave] || THREAT_MAP[chave]);
  if (!temArteEspecifica) {
    doc.img = 'icons/svg/mystery-man.svg';
    if (doc.prototypeToken?.texture) doc.prototypeToken.texture.src = 'icons/svg/mystery-man.svg';
  }

  doc.flags = {
    ...(doc.flags || {}),
    compendios: {
      ...((doc.flags || {}).compendios || {}),
      gerado_por: 'rodar-atores',
      pagina_origem: ficha.pagina,
      habilidades_impressas: (bloco.habilidades || []).map((h) => ({ nome: h.nome, execucao: h.execucao, descricao: h.descricao })),
      pericias_impressas: bloco.pericias || {},
      ...(temArteEspecifica
        ? {}
        : { arte_pendente: { motivo: 'sem arte 2-Minute Tabletop específica para esta criatura', desde: new Date().toISOString() } })
    }
  };
  return { actorDoc: doc, embeddedDocs };
}

/**
 * Destino do pack de ator do material. Se o pack já existe (declarado), usa o caminho dele; se não,
 * cria `<prefixo>-ameacas` ao lado dos packs irmãos do material — mesma convenção que a onda de item
 * usa para `-armas`/`-equipamentos`, e registra no `module.json` (pack no disco sem declaração não
 * aparece no Foundry).
 */
function destinoDoPack(material, mod) {
  const existente = packDoMaterial(material.id, 'Actor');
  if (existente) return { packName: path.basename(existente), packPath: existente, novo: false };

  const packName = resolveTargetPack(material.id, 'Actor');
  const irmao = (mod.packs || []).find((p) => p.name.startsWith(`${packName.replace(/-ameacas$/, '')}-`));
  const dbMatch = material.id.match(/^DB-(\d+)$/i);
  const rtMatch = material.id.match(/^RT20-(\d+)$/i);
  let defaultDir = `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Publicações';
  let folderCampanha;
  let folderNome = material.titulo;
  if (dbMatch) {
    defaultDir = `packs/revistas/dragao-brasil/edicao-${dbMatch[1].padStart(3, '0')}`;
  } else if (rtMatch) {
    const info = rt20Info(rtMatch[1]);
    defaultDir = `packs/revistas/revista-tormenta-20/${info.campanhaSlug}/edicao-${info.edPad}`;
    folderRaiz = 'Revista Tormenta 20';
    folderCampanha = info.campanhaNome;
    folderNome = `Edição ${info.edPad}`;
  }
  const dir = irmao ? path.posix.dirname(irmao.path) : defaultDir;
  return {
    packName,
    packPath: path.join(ROOT, dir, packName),
    novo: true,
    declaracao: {
      packName,
      packPath: `${dir}/${packName}`,
      label: `Ameaças (${material.id})`,
      type: 'Actor',
      folderRaiz,
      folderCampanha,
      folderNome
    }
  };
}

function nomesNoPack(db) {
  const nomes = new Set();
  return (async () => {
    for await (const [k, v] of db.iterator({ gte: '!actors!', lte: '!actors!\uffff' })) {
      if (String(k).slice('!actors!'.length).includes('.')) continue;
      nomes.add(String(v.name || '').toLowerCase());
    }
    return nomes;
  })();
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const alvo = argv.includes('--material') ? argv[argv.indexOf('--material') + 1] : null;
  const limite = argv.includes('--limite') ? Number(argv[argv.indexOf('--limite') + 1]) : null;

  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const triagem = fs.existsSync(TRIAGEM_PATH)
    ? JSON.parse(fs.readFileSync(TRIAGEM_PATH, 'utf8')).materiais || {}
    : {};

  let materiais = Object.values(catalogo.materiais).filter((m) => m.status !== 'LEGADO_MANUAL');
  if (alvo) materiais = materiais.filter((m) => m.id === alvo);
  else materiais = materiais.filter((m) => Number(triagem[m.id]?.atores?.paginas_marcadas || 0) > 0);
  if (limite) materiais = materiais.slice(0, limite);

  const resultados = [];
  for (const material of materiais) {
    const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
    const destino = destinoDoPack(material, mod);
    const packPath = destino.packPath;
    if (!material.arquivo_fonte || !fs.existsSync(material.arquivo_fonte)) {
      resultados.push({ material_id: material.id, fichas: 0, aceitas: 0, criadas: 0, nota: 'PDF ausente' });
      continue;
    }

    let dados;
    try {
      dados = fichasDoMaterial(material);
    } catch (erro) {
      resultados.push({ material_id: material.id, fichas: 0, aceitas: 0, criadas: 0, nota: `extractor: ${String(erro.message).slice(0, 120)}` });
      continue;
    }

    const aceitas = [];
    const rejeitadas = [];
    for (const ficha of dados.fichas || []) {
      // O recorte do Python começa na `Defesa`; nome, linha de tipo e ND vêm dele em campos próprios.
      // Recompõe o cabeçalho E o ND antes de entregar ao parser canônico: sem o ND ele recusa o bloco,
      // e em livro que imprime o ND só no fim da ficha (Bestiário do Folclore) o texto não o traz.
      // O recorte já pode abrir com a linha de tipo; repeti-la faria `escolherNome` eleger o próprio
      // tipo como nome (o nome é a linha logo acima do tipo).
      const tipoJaNoTexto = String(ficha.texto || '').startsWith(String(ficha.tipo_linha || '\u0000'));
      const textoComCabecalho = [ficha.nome, tipoJaNoTexto ? null : ficha.tipo_linha, ficha.texto, ficha.nd]
        .filter(Boolean)
        .join('\n');
      const bloco = extrairBloco(textoComCabecalho, ficha.pagina, ndLimpo(ficha));
      if (!bloco) {
        rejeitadas.push({ pagina: ficha.pagina, nome: ficha.nome, motivo: 'parser canônico não fechou o bloco' });
        continue;
      }
      const par = atorDoBloco(bloco, ficha, material);
      if (!par) {
        rejeitadas.push({ pagina: ficha.pagina, nome: ficha.nome, motivo: 'ND ilegível' });
        continue;
      }
      aceitas.push({ ficha, ...par });
    }

    let criadas = 0;
    if (aplicar && aceitas.length) {
      fs.mkdirSync(packPath, { recursive: true });
      if (destino.novo && registrarPack(mod, destino.declaracao)) {
        fs.writeFileSync(path.join(ROOT, 'module.json'), JSON.stringify(mod, null, 2) + '\n', 'utf8');
      }
      const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
      await db.open();
      try {
        const existentes = await nomesNoPack(db);
        for (const { actorDoc, embeddedDocs } of aceitas) {
          if (existentes.has(String(actorDoc.name).toLowerCase())) continue;
          await db.put(`!actors!${actorDoc._id}`, actorDoc);
          for (const sub of embeddedDocs || []) {
            if (Array.isArray(sub)) await db.put(sub[0], sub[1]);
            else if (sub && sub.key) await db.put(sub.key, sub.doc);
          }
          criadas++;
        }
      } finally {
        await db.close();
      }
    }

    resultados.push({
      material_id: material.id,
      pack: path.basename(packPath),
      fichas: (dados.fichas || []).length,
      completas: dados.resumo?.completas ?? null,
      aceitas: aceitas.length,
      criadas,
      rejeitadas: rejeitadas.slice(0, 20)
    });
    console.log(
      `${material.id}: ${(dados.fichas || []).length} ficha(s) · ${dados.resumo?.completas ?? '?'} completa(s) · ${aceitas.length} aceita(s) pelo parser${aplicar ? ` · ${criadas} criada(s)` : ' [dry-run]'}`
    );
  }

  const totais = resultados.reduce(
    (acc, r) => ({
      materiais: acc.materiais + 1,
      fichas: acc.fichas + (r.fichas || 0),
      aceitas: acc.aceitas + (r.aceitas || 0),
      criadas: acc.criadas + (r.criadas || 0)
    }),
    { materiais: 0, fichas: 0, aceitas: 0, criadas: 0 }
  );

  fs.writeFileSync(
    SAIDA_JSON,
    JSON.stringify({ gerado_em: new Date().toISOString(), aplicado: aplicar, totais, materiais: resultados }, null, 2) + '\n',
    'utf8'
  );
  const md = [
    '# Onda de atores — ficha do PDF → ator canônico',
    '',
    `Materiais: **${totais.materiais}** · fichas recortadas: **${totais.fichas}** · aceitas pelo parser: **${totais.aceitas}**${aplicar ? ` · criadas: **${totais.criadas}**` : ' (dry-run)'}`,
    '',
    '| material | fichas | aceitas | criadas |',
    '| --- | ---: | ---: | ---: |',
    ...resultados.filter((r) => r.fichas).sort((a, b) => b.aceitas - a.aceitas).map((r) => `| \`${r.material_id}\` | ${r.fichas} | ${r.aceitas} | ${r.criadas} |`),
    ''
  ].join('\n');
  fs.writeFileSync(SAIDA_MD, md + '\n', 'utf8');

  console.log(`\ntotal: ${totais.materiais} material(is) · ${totais.fichas} ficha(s) · ${totais.aceitas} aceita(s)${aplicar ? ` · ${totais.criadas} criada(s)` : ' [dry-run]'}`);
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ rodar-atores:', erro.message);
    process.exit(1);
  });
}

module.exports = { ndLimpo, atorDoBloco, biografiaComFonte };
