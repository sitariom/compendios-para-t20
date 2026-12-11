#!/usr/bin/env node
const { validateEdition } = require('./validate-fullgor-edition');
validateEdition({
  edition: 24,
  actors: [
    { id: 'fld24EmissariaDe', name: 'Emissária Deturpada', nd: '4', tamanho: 'med', pv: 100, def: 21, token: 'emissaria-deturpada.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Absorver Energia Positiva', 'Chuva de Lágrimas', 'Fullgor pelas Mãos', 'Implorar por Misericórdia'] },
    { id: 'fld24ZumbiFullgo', name: 'Zumbis Fullgori', nd: '1/2', tamanho: 'med', pv: 6, def: 13, token: 'zumbi-fullgori.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Cura Agressiva', 'Detonação Regenerativa', 'Mortos do Fullgor', 'Toque Fullgori'] },
    { id: 'fld24CriancaSolo', name: 'Criança do Solo Mudo', nd: '1/2', tamanho: 'peq', pv: 6, def: 13, token: 'crianca-solo-mudo.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Prantos Desesperantes', 'Semente do Fullgor', 'Toque do Solo Mudo'] }
  ],
  journalId: 'fld24DiarioJardi', journalPages: 4,
  tableId: 'fld24TabCuraAgre', tableResults: 4,
  macroId: 'fld24MacroJardim'
}).catch(err => { console.error(err); process.exit(1); });
