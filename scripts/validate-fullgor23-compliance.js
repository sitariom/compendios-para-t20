#!/usr/bin/env node
const { validateEdition } = require('./validate-fullgor-edition');
validateEdition({
  edition: 23,
  actors: [
    { id: 'fld23CarvarelEnf', name: 'Carvarel Enfraquecido', nd: '1', tamanho: 'med', pv: 30, def: 16, token: 'carvarel-enfraquecido.png', powers: ['Marrada'] },
    { id: 'fld23CarvarelFul', name: 'Carvarel Fullgori', nd: '2', tamanho: 'med', pv: 65, def: 18, token: 'carvarel-fullgori.png', powers: ['Decepador Divino', 'Marrada Fullgori'] },
    { id: 'fld23CultistaPur', name: 'Cultista da Pureza Divina', nd: '1/2', tamanho: 'med', pv: 6, def: 15, token: 'cultista-da-pureza-divina.png', powers: ['Ódio Puro'] },
    { id: 'fld23EspiaoPuris', name: 'Espião Purista', nd: '1', tamanho: 'med', pv: 20, def: 14, token: 'cultista-da-pureza-divina.png', powers: ['Ataque Furtivo +2d6', 'Ódio Puro', 'Um na Multidão', 'Veneno (Peçonha Comum)'] },
    { id: 'fld23AcolitoPure', name: 'Acólito da Pureza Divina', nd: '2', tamanho: 'med', pv: 56, def: 17, token: 'acolito-da-pureza-divina.png', powers: ['Ódio Puro'], spells: ['Arma Espiritual', 'Arma Mágica', 'Bênção', 'Curar Ferimentos'] },
    { id: 'fld23IdoloFullgo', name: 'Ídolo Fullgori', nd: '1', tamanho: 'grd', pv: 150, def: 22, token: 'idolo-fullgori.png', powers: ['Teofagia', 'Imunidades Fullgori', 'Almejar o Fullgor', 'Arsenal Fullgurante', 'Grilhões Luminosos', 'Ódio Fullgori', 'Sinos Infinitos'] }
  ],
  journalId: 'fld23DiarioGlori', journalPages: 4,
  tableId: 'fld23TabIzmorraP', tableResults: 3,
  macroId: 'fld23MacroGloria'
}).catch(err => { console.error(err); process.exit(1); });
