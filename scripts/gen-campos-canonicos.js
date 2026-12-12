#!/usr/bin/env node
/**
 * Gera `scripts/data/campos-canonicos.json` a partir dos builders de `scripts/create-entry.js`.
 *
 * A lista canônica NÃO é escrita à mão: uma lista manual envelhece em silêncio. O builder é a
 * fonte, e o gate de tela compara o documento publicado com o que o builder produz.
 *
 * Uso: node scripts/gen-campos-canonicos.js
 */

const fs = require('fs');
const path = require('path');

const ce = require('./create-entry');

const ROOT = path.resolve(__dirname, '..');
const SAIDA = path.join(ROOT, 'scripts', 'data', 'campos-canonicos.json');

const atributosZero = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };

function chaves(objeto) {
  return Object.keys(objeto || {}).sort();
}

function main() {
  const npc = ce.buildNpcActor({ name: 'X', biography: 'b', atributos: atributosZero });
  const item = ce.buildItem({ name: 'X' });
  const diario = ce.buildJournalEntry({ name: 'X', pages: [{ title: 'a', text: 't' }] });
  const tabela = ce.buildRollTable({ name: 'X', results: [{ text: 'a' }] });
  const macro = ce.buildMacro({ name: 'X', command: '1' });
  const playlist = ce.buildPlaylist({ name: 'X', sounds: [{ name: 'a', path: 'b' }] });

  const dados = {
    _doc:
      'Conjuntos canônicos de campos por tipo, gerados de scripts/create-entry.js por scripts/gen-campos-canonicos.js. Consumido por scripts/lib/screen-audit.js (gate de tela) e por scripts/catalogo-runner.js (loop de auditoria). Não editar à mão.',
    geradoEm: new Date().toISOString().slice(0, 10),
    Actor: {
      sistema: chaves(npc.actorDoc.system),
      documento: chaves(npc.actorDoc)
    },
    Item: {
      sistema: chaves(item.system),
      documento: chaves(item)
    },
    JournalEntry: { documento: chaves(diario) },
    RollTable: { documento: chaves(tabela) },
    Macro: { documento: chaves(macro) },
    Playlist: { documento: chaves(playlist) }
  };

  fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
  fs.writeFileSync(SAIDA, JSON.stringify(dados, null, 2) + '\n', 'utf8');

  for (const [tipo, def] of Object.entries(dados)) {
    if (tipo.startsWith('_') || tipo === 'geradoEm') continue;
    const n = (def.sistema || []).length + (def.documento || []).length;
    console.log(`${tipo}: ${n} campos canônicos`);
  }
  console.log(`✓ ${SAIDA}`);
}

if (require.main === module) main();

module.exports = { main };
