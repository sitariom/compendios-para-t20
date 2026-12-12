#!/usr/bin/env node
/**
 * Repara os campos de ficha de atores JÁ criados num pack, usando o recorte atual do PDF.
 *
 * `rodar-atores.js` só CRIA quem falta (`if (existentes.has(nome)) continue`), então um ator
 * nascido com o extrator antigo mantém para sempre o número errado. Em DB-0207 isso ficou visível:
 * o `ND` era buscado perto do bloco da `Defesa` e a ficha de Arrax (ND 6) herdava o `ND 14` do
 * Asaprata, que fica 6pt abaixo na mesma página.
 *
 * O reparo NÃO toca em biografia, arte, pasta ou identidade (`_id`): só nos campos que vêm da
 * ficha impressa. Toda diferença é listada antes de gravar.
 *
 * Uso:
 *   node scripts/reparar-atores-campos.js --material DB-0207 [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { extrairBloco, normalizaTexto } = require('./lib/statblock-parser');
const { packDoMaterial } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT, '.tmp', 'atores');

/** ND da ficha vem como `ND 1/2`; o ator espera `1/2`. */
function ndLimpo(ficha) {
  const m = /ND\s*([\d/]+)/i.exec(String(ficha?.nd || ''));
  return m ? m[1] : null;
}

/** Nível numérico: `1/2` vale 1 no campo `nivel.value` (como o resto do catálogo). */
function nivelNumerico(nd) {
  const n = Number(String(nd).split('/')[0]);
  return Number.isFinite(n) ? n : 1;
}

/** Texto de campo sempre numa linha: o recorte do PDF quebra em qualquer coluna. */
function umaLinha(v) {
  return normalizaTexto(String(v || '').replace(/\s*\n\s*/g, ' '));
}

/**
 * `sentidos` é campo de SENTIDO. O recorte de caixa às vezes costura a `Defesa`, os PV e o
 * deslocamento dentro dele (Pakk, Edmond, Suplicante, Sarriel em DB-0215): o campo passa a exibir
 * "visão no escuro defesa 15, fOrt +5, ref +10...". Cortar na primeira linha de ficha devolve ao
 * campo o que ele deve conter, sem inventar nada.
 */
function sentidosLimpos(valor) {
  const texto = String(valor || '');
  const corte = texto.search(/(?:defesa\s+\d|pontos de vida)/i);
  return umaLinha(corte >= 0 ? texto.slice(0, corte) : texto);
}

/** Compara o que está no ator com o que a ficha impressa diz AGORA. Puro, para teste. */
function diferencas(ator, bloco, ficha) {
  const nd = ndLimpo(ficha);
  const esperado = {
    nd,
    nivel: nivelNumerico(nd),
    tesouro: umaLinha(bloco.tesouro || 'Nenhum'),
    ataquescac: umaLinha(bloco.ataquescac),
    ataquesad: umaLinha(bloco.ataquesad),
    movimento: umaLinha(bloco.deslocamento),
    sentidos: sentidosLimpos(bloco.sentidos)
  };
  const atual = {
    nd: String(ator.system?.attributes?.nd ?? ''),
    nivel: Number(ator.system?.attributes?.nivel?.value ?? 0),
    tesouro: umaLinha(ator.system?.detalhes?.tesouro),
    ataquescac: umaLinha(ator.system?.detalhes?.ataquescac),
    ataquesad: umaLinha(ator.system?.detalhes?.ataquesad),
    movimento: umaLinha(ator.system?.detalhes?.movimento),
    sentidos: sentidosLimpos(ator.system?.attributes?.sentidos?.custom)
  };
  const saida = [];
  for (const campo of Object.keys(esperado)) {
    // Campo que o recorte não trouxe (vazio) não apaga o que o ator já tem: a fonte pode
    // simplesmente não ter aquela linha na caixa, e zerar seria inventar informação.
    if (esperado[campo] === '' && atual[campo] !== '') continue;
    // Recorte que termina no meio do valor não é correção: se o que veio é prefixo do que já
    // está gravado, o campo está truncado na origem (falta a linha acima da `Defesa`).
    if (String(atual[campo]).startsWith(String(esperado[campo])) && String(esperado[campo]).length < String(atual[campo]).length) continue;
    if (String(esperado[campo]) !== String(atual[campo])) {
      saida.push({ campo, de: atual[campo], para: esperado[campo] });
    }
  }
  return saida;
}

/** Aplica as diferenças no documento do ator (mutação local, sem gravar). */
function aplicar(ator, lista) {
  ator.system.attributes = ator.system.attributes || {};
  ator.system.detalhes = ator.system.detalhes || {};
  for (const { campo, para } of lista) {
    if (campo === 'nd') ator.system.attributes.nd = para;
    else if (campo === 'nivel') ator.system.attributes.nivel = { ...(ator.system.attributes.nivel || {}), value: para };
    else if (campo === 'sentidos') ator.system.attributes.sentidos = { ...(ator.system.attributes.sentidos || {}), custom: para };
    else ator.system.detalhes[campo] = para;
  }
  return ator;
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicarMudanca = argv.includes('--apply');
  const material = argv.includes('--material') ? argv[argv.indexOf('--material') + 1] : null;
  if (!material) {
    console.error('uso: node scripts/reparar-atores-campos.js --material DB-0207 [--apply]');
    process.exit(1);
  }

  const cache = path.join(CACHE_DIR, `${material}.json`);
  if (!fs.existsSync(cache)) {
    console.error(`recorte ausente: ${path.relative(ROOT, cache)} (rode extract-statblocks.py antes)`);
    process.exit(1);
  }
  const { fichas = [] } = JSON.parse(fs.readFileSync(cache, 'utf8'));

  const packPath = packDoMaterial(material, 'Actor');
  if (!packPath) {
    console.error(`material ${material} sem pack de atores no module.json`);
    process.exit(1);
  }

  let alterados = 0;
  let totalCampos = 0;
  const db = new ClassicLevel(packPath, { valueEncoding: 'json' });
  await db.open();
  try {
    // Modo sem recorte: só limpa `sentidos` que engoliu a linha da Defesa/PV. Serve para ator cuja
    // ficha impressa o parser não fecha — a sujeira do campo é reconhecível sem reler o PDF.
    if (argv.includes('--limpar-sentidos')) {
      for await (const [chave, doc] of db.iterator()) {
        if (!chave.startsWith('!actors!') || doc?.type !== 'npc') continue;
        const atual = String(doc.system?.attributes?.sentidos?.custom || '');
        const limpo = sentidosLimpos(atual);
        if (limpo === atual) continue;
        alterados++;
        totalCampos++;
        console.log(`  ~ ${doc.name}`);
        console.log(`      sentidos: ${JSON.stringify(atual)} -> ${JSON.stringify(limpo)}`);
        if (aplicarMudanca) {
          aplicar(doc, [{ campo: 'sentidos', para: limpo }]);
          await db.put(chave, doc);
        }
      }
      console.log(`${aplicarMudanca ? '' : '[dry-run] '}${alterados} ator(es), ${totalCampos} campo(s) divergente(s) em ${material}`);
      return;
    }

    for (const ficha of fichas) {
      const tipoJaNoTexto = String(ficha.texto || '').startsWith(String(ficha.tipo_linha || '\u0000'));
      const texto = [ficha.nome, tipoJaNoTexto ? null : ficha.tipo_linha, ficha.texto, ficha.nd].filter(Boolean).join('\n');
      const bloco = extrairBloco(texto, ficha.pagina, ndLimpo(ficha));
      if (!bloco) {
        console.log(`  · ${ficha.nome}: parser não fechou o bloco — pulado`);
        continue;
      }
      let achado = null;
      for await (const [chave, doc] of db.iterator()) {
        if (!chave.startsWith('!actors!')) continue;
        if (String(doc.name).trim() === String(ficha.nome).trim()) {
          achado = { chave, doc };
          break;
        }
      }
      if (!achado) {
        console.log(`  · ${ficha.nome}: ator não existe no pack — pulado`);
        continue;
      }
      const lista = diferencas(achado.doc, bloco, ficha);
      if (!lista.length) continue;
      alterados++;
      totalCampos += lista.length;
      console.log(`  ~ ${ficha.nome}`);
      for (const d of lista) console.log(`      ${d.campo}: ${JSON.stringify(d.de)} -> ${JSON.stringify(d.para)}`);
      if (aplicarMudanca) {
        aplicar(achado.doc, lista);
        await db.put(achado.chave, achado.doc);
      }
    }
  } finally {
    await db.close();
  }
  console.log(`${aplicarMudanca ? '' : '[dry-run] '}${alterados} ator(es), ${totalCampos} campo(s) divergente(s) em ${material}`);
}

if (require.main === module) main();
module.exports = { diferencas, aplicar, ndLimpo, nivelNumerico, umaLinha, sentidosLimpos };
