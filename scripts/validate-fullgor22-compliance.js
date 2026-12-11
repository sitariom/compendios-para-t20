#!/usr/bin/env node
const { validateEdition } = require('./validate-fullgor-edition');
validateEdition({
  edition: 22,
  actors: [
    { id: 'fld22SlarkNormal', name: 'Slark', nd: '1', tamanho: 'med', pv: 15, def: 12, token: 'slark.png', powers: ['Queda Livre', 'Saliva'] },
    { id: 'fld22SlarkFullgo', name: 'Slark Fullgori', nd: '1', tamanho: 'med', pv: 15, def: 12, token: 'slark-fullgori.png', powers: ['Queda Livre', 'Saliva Luminosa', 'Detonação Fulgurante'] },
    { id: 'fld22AvatarProme', name: 'Avatar da Promessa', nd: '3', tamanho: 'med', pv: 120, def: 20, token: 'avatar-da-promessa.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Investida Fulgaz', 'Julgamento Brutal', 'Apego Fanático'] }
  ],
  items: [{ pack: 'rt20-022-armas', id: 'fld22PromessaCin', type: 'arma', name: 'Promessa das Cinzas' }],
  journalId: 'fld22DiarioProme', journalPages: 4,
  tableId: 'fld22TabMinasEnc', tableResults: 3,
  macroId: 'fld22MacroPromes'
}).catch(err => { console.error(err); process.exit(1); });
