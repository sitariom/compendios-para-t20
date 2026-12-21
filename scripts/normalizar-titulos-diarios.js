#!/usr/bin/env node
/**
 * Normaliza títulos de JournalEntry afetados por kerning/sombra duplicada na extração de PDF.
 *
 * Corrige exclusivamente:
 *  - Rubricas espaçadas da Dragão Brasil (`C A V E R N A D O S A B E R`, `C H E F E D E F A S E`, etc.)
 *  - 27 títulos espaçados de reinos/regiões em `pub-atlas-art-diarios`
 *  - 4 títulos corrompidos por sombra duplicada/truncamento em `db-0228-diarios`
 *
 * Uso:
 *   node scripts/normalizar-titulos-diarios.js --dry-run
 *   node scripts/normalizar-titulos-diarios.js --apply
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = path.resolve(__dirname, '..');

const DB_RUBRIC_MAP = [
  ['C A V E R N A D O S A B E R', 'Caverna do Saber'],
  ['C H E F E D E F A S E', 'Chefe de Fase'],
  ['B R E V E S J O R N A D A S', 'Breves Jornadas'],
  ['A D A P T A Ç Ã O', 'Adaptação'],
  ['D I C A S D E M E S T R E', 'Dicas de Mestre'],
  ['T O O L B O X', 'Toolbox'],
];

const EXACT_TITLE_OVERRIDES = {
  // pub-ameacas-art-diarios (título truncado para "ND  —" na extração do PDF)
  'pub-ameacas-art-diarios:2cDb5fF820xKh1Tn': 'Apêndices A–C: Raças, Parceiros & Índices de Criaturas — Ameaças de Arton, p. 414–423',

  // db-0228-diarios (sombra duplicada / truncamento na extração do PDF)
  'db-0228-diarios:Eun6UcObhVqR5nU1': 'Fabula Ultima: O Travesso Álgide — Dragão Brasil #228, p. 76–85',
  'db-0228-diarios:LFF0y5yBJLHjfEKc': 'Fabula Ultima: Sirderite — Dragão Brasil #228, p. 86–88',
  'db-0228-diarios:lq2wZdmRL71Nl6Oc': 'Atelier of Witch Hat — Dragão Brasil #228, p. 51–59',
  'db-0228-diarios:b6q7dPSOJW0RGaLE': 'Atelier of Witch Hat: Criaturas & Mestrandos — Dragão Brasil #228, p. 61–65',

  // pub-atlas-art-diarios (títulos espaçados por kerning tipográfico do PDF)
  'pub-atlas-art-diarios:ZbhYl66rEdL89oN4': 'A Chama do Oeste — Atlas de Arton, p. 285–294',
  'pub-atlas-art-diarios:zxcTG0P1cRxAgFKk': 'A Cidade Sob a Deusa — Atlas de Arton, p. 71–79',
  'pub-atlas-art-diarios:sf0IivlFFFsLf1FO': 'A Fortaleza Conquistada — Atlas de Arton, p. 339–343',
  'pub-atlas-art-diarios:jNtMYTrw450bzUGN': 'A Grande Savana — Atlas de Arton, p. 365–373',
  'pub-atlas-art-diarios:L46mlevDGYrBJTNS': 'A Montanha de Ferro — Atlas de Arton, p. 409–414',
  'pub-atlas-art-diarios:sfLTFtMAnETh7TBy': 'A Terra de Ninguém — Atlas de Arton, p. 273–282',
  'pub-atlas-art-diarios:3AOWFPkTCgyAxPzE': 'A Terra do Ouro — Atlas de Arton, p. 209–218',
  'pub-atlas-art-diarios:1Rxxq5P1amTgfo2R': 'A Terra dos Mil Barões — Atlas de Arton, p. 237–246',
  'pub-atlas-art-diarios:H05oP6oQ40enIrax': 'O Continente Bestial — Atlas de Arton, p. 329–338',
  'pub-atlas-art-diarios:I0wZhE5fZ1UdUGbb': 'O Covil dos Pistoleiros — Atlas de Arton, p. 306–315',
  'pub-atlas-art-diarios:Z6q6trZ8z5P4ZCPE': 'O Deserto da Perdição — Atlas de Arton, p. 375–384',
  'pub-atlas-art-diarios:KYLYmk8jKpUCTU8N': 'O Exército com uma Nação — Atlas de Arton, p. 177–186',
  'pub-atlas-art-diarios:h6n0hKwHHxK5SI1V': 'O Império de Jade — Atlas de Arton, p. 387–395',
  'pub-atlas-art-diarios:jCjK5MRZFQQ6ow4C': 'O Mercado nas Nuvens — Atlas de Arton, p. 159–168',
  'pub-atlas-art-diarios:kXl7v3NRVBrtQwjj': 'O Reino Arquipélago — Atlas de Arton, p. 345–354',
  'pub-atlas-art-diarios:jShYoaw3jf3KKFaa': 'O Reino Capital — Atlas de Arton, p. 55–64',
  'pub-atlas-art-diarios:DGwH8J6qqv9UpDGQ': 'O Reino da Intriga — Atlas de Arton, p. 121–130',
  'pub-atlas-art-diarios:RLieBuAfYegSLq49': 'O Reino da Magia — Atlas de Arton, p. 109–118',
  'pub-atlas-art-diarios:CncdmkXZZTWTxW54': 'O Reino das Armas — Atlas de Arton, p. 137–146',
  'pub-atlas-art-diarios:NpvNcXzRhW71bHyd': 'O Reino das Fadas — Atlas de Arton, p. 149–158',
  'pub-atlas-art-diarios:4I0vgket8EVuUyXa': 'O Reino do Dragão — Atlas de Arton, p. 253–262',
  'pub-atlas-art-diarios:pWmem1CJXM2s0vSe': 'O Reino dos Cavaleiros — Atlas de Arton, p. 81–90',
  'pub-atlas-art-diarios:OYKSRhlNShAtgz29': 'O Reino dos Mortos — Atlas de Arton, p. 195–204',
  'pub-atlas-art-diarios:1fJoRfSRP5TlDR5B': 'O Reino Indomado — Atlas de Arton, p. 97–106',
  'pub-atlas-art-diarios:FFuT1WC8UJWiBCFJ': 'O Reino Sem Deuses — Atlas de Arton, p. 221–230',
  'pub-atlas-art-diarios:uoNguChdRUZEKHkc': 'Reinos do Povo-Fera — Atlas de Arton, p. 397–406',
  'pub-atlas-art-diarios:hkYZ4E8sMmA7I6V9': 'Um Bom Lugar para Morrer — Atlas de Arton, p. 247–251',
};

function normalizarTitulo(packName, id, name) {
  const override = EXACT_TITLE_OVERRIDES[`${packName}:${id}`];
  if (override) return override;
  let atual = String(name || '');
  if (packName.startsWith('db-')) {
    for (const [errado, certo] of DB_RUBRIC_MAP) {
      if (atual.startsWith(`${errado} —`)) {
        atual = `${certo}${atual.slice(errado.length)}`;
        break;
      }
    }
  }
  return atual;
}

async function processar({ apply = false } = {}) {
  const os = require('os');
  const mod = JSON.parse(fs.readFileSync(path.join(ROOT, 'module.json'), 'utf8'));
  const alteracoes = [];

  for (const p of mod.packs) {
    if (p.type !== 'JournalEntry') continue;
    const relevante = p.name === 'pub-atlas-art-diarios' || p.name === 'pub-ameacas-art-diarios' || /^db-0*(166|170|171|172|173|174|176|177|178|179|180|181|182|183|184|185|187|188|190|191|196|198|199|228)-diarios$/.test(p.name);
    if (!relevante) continue;

    const fullPath = path.join(ROOT, p.path);
    const readDir = apply ? fullPath : fs.mkdtempSync(path.join(os.tmpdir(), 'norm-j-'));
    if (!apply) fs.cpSync(fullPath, readDir, { recursive: true });

    const db = new ClassicLevel(readDir, { valueEncoding: 'json' });
    await db.open();
    try {
      const updates = [];
      for await (const [k, v] of db.iterator()) {
        if (!k.startsWith('!journal!')) continue;
        const novo = normalizarTitulo(p.name, v._id, v.name);
        if (novo !== v.name) {
          alteracoes.push({ pack: p.name, id: v._id, antes: v.name, depois: novo });
          updates.push([k, { ...v, name: novo }]);
        }
      }
      if (apply && updates.length > 0) {
        const batch = db.batch();
        for (const [k, v] of updates) batch.put(k, v);
        await batch.write();
      }
    } finally {
      await db.close();
      if (!apply) fs.rmSync(readDir, { recursive: true, force: true });
    }
  }

  return alteracoes;
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  processar({ apply })
    .then((alteracoes) => {
      console.log(`${apply ? 'APLICADO' : 'DRY-RUN'}: ${alteracoes.length} títulos normalizados.`);
      for (const a of alteracoes) {
        console.log(`  [${a.pack}] ${a.id}: "${a.antes}" -> "${a.depois}"`);
      }
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { normalizarTitulo, processar, DB_RUBRIC_MAP, EXACT_TITLE_OVERRIDES };
