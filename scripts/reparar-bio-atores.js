#!/usr/bin/env node
/**
 * Repara a biografia de atores JÁ criados no pack sem reescrever o texto.
 *
 * Duas correções cirúrgicas, exigidas pelo gate de conformidade:
 *
 *   1. a assinatura da fala (#800000) tem de ser o nome EXATO do ator — o legado
 *      assinava `O Aço Selvagem` no ator `Aço Selvagem` e `Xellmaras` no ator
 *      `Xellmaras, a Ladra Acorrentada`;
 *   2. o rodapé `Fonte: <publicação>, p. N.` ausente — a página vem do próprio
 *      recorte (`catalogo/materiais/<id>/extracao.json`), nunca é inventada.
 *
 * O corpo da fala, o reporte de campo e a descrição não são tocados.
 *
 * Uso:
 *   node scripts/reparar-bio-atores.js --material RT20-026 [--apply]
 *   node scripts/reparar-bio-atores.js --material RT20-026 --ator "Xellmaras" [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { packDoMaterial } = require('./lib/packs');
const { findStatblock } = require('./validate-spec-conformance');

const ROOT = path.resolve(__dirname, '..');
const CATALOGO = path.join(ROOT, 'catalogo', 'catalogo.json');
const ESTILO_RODAPE = 'font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px';

const ASSINATURA = /(—\s*)([^<]*)/;

/** Nome do ator como o gate compara: sem o sufixo de desambiguação não, exato. */
function mesmoNome(a, b) {
  return String(a || '').trim() === String(b || '').trim();
}

/**
 * Corrige a assinatura da PRIMEIRA blockquote (a fala do personagem).
 * Devolve o texto intacto quando não há assinatura ou já está correta.
 */
function corrigirAssinatura(bio, nome) {
  const texto = String(bio || '');
  const bloco = /<blockquote([^>]*)>([\s\S]*?)<\/blockquote>/i.exec(texto);
  if (!bloco) return texto;

  const corpo = bloco[2];
  const partes = corpo.split(/<br\s*\/?>/i);
  if (partes.length < 2) return texto;

  const assinatura = partes.slice(1).join('<br />');
  const achado = ASSINATURA.exec(assinatura);
  if (!achado) return texto;
  if (mesmoNome(achado[2], nome)) return texto;

  const novaAssinatura = assinatura.replace(ASSINATURA, `$1${nome}`);
  const novoCorpo = [partes[0], novaAssinatura].join('<br />');
  return texto.slice(0, bloco.index) + `<blockquote${bloco[1]}>${novoCorpo}</blockquote>` + texto.slice(bloco.index + bloco[0].length);
}

/** Rodapé canônico. `fonte` já vem como "Publicação, p. N" — o ponto final é do acervo. */
function montarRodape(fonte) {
  const texto = String(fonte || '').trim().replace(/\.+$/, '');
  return `<p style="${ESTILO_RODAPE}">Fonte: ${texto}.</p>`;
}

/**
 * Anexa o rodapé quando ausente e garante o ponto final quando já existe.
 * Idempotente: rodapé completo volta intacto. `fonte` vazio não inventa rodapé.
 */
function comRodapeFonte(bio, fonte) {
  const texto = String(bio || '');
  if (texto.includes('Fonte:')) {
    return texto.replace(/(Fonte:[^<]*?)(<\/p>)/, (inteiro, miolo, fim) =>
      /\.\s*$/.test(miolo) ? inteiro : `${miolo.replace(/\s+$/, '')}.${fim}`
    );
  }
  if (!String(fonte || '').trim()) return texto;
  return texto + montarRodape(String(fonte).trim());
}

/** Aplica as duas correções. */
function repararBio(bio, { nome, fonte }) {
  return comRodapeFonte(corrigirAssinatura(bio, nome), fonte);
}

/** Normalização tolerante a hifenização e justificação do PDF. */
function normDoc(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Página do statblock do ator.
 *
 * `findStatblock` do gate exige a linha `ND` colada no nome — em revista, `ND` e `Defesa`
 * ficam em colunas separadas e o nome vem quebrado (`Tigre-de-Hyninn  Deturpado`). Aqui a
 * âncora é o nome seguido de `Defesa <n>` na mesma página, que é o cabeçalho da ficha
 * impressa. `findStatblock` continua sendo tentado primeiro.
 */
function paginaDoAtor(extracao, nome) {
  const direto = findStatblock(extracao, nome);
  if (direto?.page) return direto.page;

  const alvo = normDoc(nome);
  if (!alvo) return null;
  // `Xellmaras, a Ladra Acorrentada` imprime na ficha só `Xellmaras`: a vírgula precisa
  // ser cortada no nome ORIGINAL, antes de `normDoc` transformá-la em espaço.
  const curto = normDoc(String(nome || '').split(',')[0]);
  const variantes = new Set([alvo, curto]);

  const achados = [];
  for (const pagina of extracao?.paginas || []) {
    const texto = normDoc(pagina.texto);
    for (const variante of variantes) {
      if (!variante) continue;
      let i = texto.indexOf(variante);
      while (i >= 0) {
        if (/defesa\s+\d/.test(texto.slice(i, i + 3000))) achados.push(pagina.pagina);
        i = texto.indexOf(variante, i + 1);
      }
    }
  }
  return achados.length ? Math.max(...achados) : null;
}

/** Título canônico do material no catálogo. */
function tituloDoMaterial(materialId) {
  try {
    const cat = JSON.parse(fs.readFileSync(CATALOGO, 'utf8'));
    const m = cat.materiais?.[materialId] || cat.materiais?.find?.((x) => x.id === materialId);
    return m?.titulo || null;
  } catch {
    return null;
  }
}

function extracaoDoMaterial(materialId) {
  const arquivo = path.join(ROOT, 'catalogo', 'materiais', materialId, 'extracao.json');
  if (!fs.existsSync(arquivo)) return null;
  try {
    return JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const material = (argv[argv.indexOf('--material') + 1] || '').toUpperCase();
  const filtroAtor = argv.includes('--ator') ? argv[argv.indexOf('--ator') + 1] : null;

  if (!material) {
    console.error('uso: node scripts/reparar-bio-atores.js --material RT20-026 [--ator NOME] [--apply]');
    process.exit(1);
  }

  const packDir = packDoMaterial(material, 'Actor');
  if (!packDir || !fs.existsSync(packDir)) {
    console.error(`❌ pack de Actor não encontrado para ${material}`);
    process.exit(1);
  }

  const titulo = tituloDoMaterial(material) || material;
  const extracao = extracaoDoMaterial(material);

  console.log('='.repeat(78));
  console.log(`🩹 BIOGRAFIA DE ATORES — ${material} — ${aplicar ? 'APLICANDO' : 'DRY-RUN'}`);
  console.log(`   pack: ${path.relative(ROOT, packDir)}`);
  console.log(`   publicação: ${titulo}`);
  console.log('='.repeat(78));

  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  const updates = [];
  try {
    for await (const [key, doc] of db.iterator()) {
      if (!String(key).startsWith('!actors!') || !doc || doc.type !== 'npc') continue;
      if (filtroAtor && !String(doc.name).includes(filtroAtor)) continue;

      const bio = String(doc.system?.detalhes?.biography?.value || '');
      const pagina = paginaDoAtor(extracao, doc.name);
      const fonte = pagina ? `${titulo}, p. ${pagina}` : titulo;
      const nova = repararBio(bio, { nome: doc.name, fonte });
      if (nova === bio) continue;
      updates.push({ key, name: doc.name, pagina, bio: nova, doc });
    }

    if (aplicar) {
      for (const u of updates) {
        const detalhes = { ...(u.doc.system?.detalhes || {}) };
        detalhes.biography = { ...(detalhes.biography || {}), value: u.bio };
        await db.put(u.key, { ...u.doc, system: { ...u.doc.system, detalhes } });
      }
    }
  } finally {
    await db.close();
  }

  for (const u of updates) {
    const bioAntiga = String(u.doc.system?.detalhes?.biography?.value || '');
    const mudancas = [];
    if (corrigirAssinatura(bioAntiga, u.name) !== bioAntiga) mudancas.push('assinatura');
    if (!bioAntiga.includes('Fonte:')) mudancas.push(`rodapé (p. ${u.pagina || '?'})`);
    console.log(`  ${aplicar ? '✓' : '·'} ${u.name}: ${mudancas.join(' + ')}`);
  }
  console.log('-'.repeat(78));
  console.log(`Atores a reparar: ${updates.length}${aplicar ? ' — gravados' : ' — rode com --apply para gravar'}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Erro ao reparar biografia:', err);
    process.exit(1);
  });
}

module.exports = { corrigirAssinatura, comRodapeFonte, repararBio, montarRodape };
