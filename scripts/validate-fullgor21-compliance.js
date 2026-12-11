#!/usr/bin/env node
const { validateEdition } = require('./validate-fullgor-edition');
validateEdition({
  edition: 21,
  actors: [
    { id: 'fld21GorloggRanc', name: 'Gorlogg do Rancor', nd: '1', tamanho: 'grd', pv: 16, def: 14, token: 'gorlogg-do-rancor.png', powers: ['Agarrar Aprimorado'] },
    { id: 'fld21CicatrizKee', name: 'Cicatriz de Keenn', nd: '1/2', tamanho: 'med', pv: 8, def: 12, token: 'cicatriz-de-keenn.png', powers: ['Escarificação Ritualística'] },
    { id: 'fld21GuardiaoCin', name: 'Guardião das Cinzas', nd: '1/2', tamanho: 'med', pv: 20, def: 15, token: 'guardiao-das-cinzas.png', powers: ['Arma da Ira', 'Fúria Sagrada'] },
    { id: 'fld21ProtetorKee', name: 'Protetor de Keenn', nd: '1', tamanho: 'med', pv: 40, def: 17, token: 'protetor-de-keenn.png', powers: ['Aura Protetora', 'Rasante'] },
    { id: 'fld21ProtetorFul', name: 'Protetor Fullgori', nd: '2', tamanho: 'med', pv: 80, def: 20, token: 'protetor-fullgori.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Aura Fullgori', 'Rasante'] }
  ],
  journalId: 'fld21DiarioCript', journalPages: 5,
  tableId: 'fld21TabArmasIra', tableResults: 4,
  macroId: 'fld21MacroCripta'
}).catch(err => { console.error(err); process.exit(1); });
