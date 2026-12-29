#!/usr/bin/env node
/**
 * Mapa canônico das 32 categorias de ameaças do Capítulo 1 de Tormenta 20 — Ameaças de Arton (JdA)
 * (Sumário pp. 3–5 do livro) para organização das pastas do compêndio em 2 níveis:
 *   `<Categoria do Livro>` → `ND X` (profundidade 2 <= CONST.FOLDER_MAX_DEPTH = 3).
 *
 * Para Perigos (56 entradas):
 *   - Doenças → `['Doenças', ndFolder]`
 *   - Maldições → `['Maldições', ndFolder]`
 *   - Fenômenos Rubros → `['Fenômenos Rubros', ndFolder]`
 *   - Perigos Complexos → `['Perigos Complexos', ndFolder]`
 *   - Demais perigos/armadilhas → `['Novos Perigos', ndFolder]`
 */

const EXACT_CATEGORY_MAP = {
  // 1. Áreas de Tormenta (p. 18)
  'Alma Acorrentada': 'Áreas de Tormenta',
  'Armadilhas Vivas': 'Áreas de Tormenta',
  'Bruxo da Tormenta': 'Áreas de Tormenta',
  'Arquibruxo da Tormenta': 'Áreas de Tormenta',
  'Enxame Infernal': 'Áreas de Tormenta',
  'Esmagador Coletivo': 'Áreas de Tormenta',
  'Infecto': 'Áreas de Tormenta',
  'Turba de Infectos': 'Áreas de Tormenta',
  'Lefeu, Veridak': 'Áreas de Tormenta',
  'Lefeu, Hurobakk': 'Áreas de Tormenta',
  'Lefeu, Burodron': 'Áreas de Tormenta',
  'Lefeu, Morgadrel': 'Áreas de Tormenta',
  'Lefeu, Ezzayn': 'Áreas de Tormenta',
  'Gatzvalith, Lorde da Tormenta': 'Áreas de Tormenta',

  // 2. Brutos & Indomáveis (p. 30)
  'Meio-Orc Bandoleiro': 'Brutos & Indomáveis',
  'Meio-Orc Capanga': 'Brutos & Indomáveis',
  'Meio-Orc Chefe': 'Brutos & Indomáveis',
  'Orc Combatente': 'Brutos & Indomáveis',
  'Orc Veterano': 'Brutos & Indomáveis',
  'Orc Chefe': 'Brutos & Indomáveis',
  'Orc Rei': 'Brutos & Indomáveis',
  'Orc Mutante': 'Brutos & Indomáveis',
  'Orc Mutante Superior': 'Brutos & Indomáveis',
  'Orc Xamã': 'Brutos & Indomáveis',
  'Sapo Atroz': 'Brutos & Indomáveis',
  'Tabrachi Soldado': 'Brutos & Indomáveis',
  'Tabrachi Campeão': 'Brutos & Indomáveis',
  'Trog Combatente': 'Brutos & Indomáveis',
  'Trog Caçador': 'Brutos & Indomáveis',
  'Trog Rei dos Túneis': 'Brutos & Indomáveis',
  'Trog Anão Bruto': 'Brutos & Indomáveis',
  'Trog Anão Eremita': 'Brutos & Indomáveis',
  'Ogro': 'Brutos & Indomáveis',
  'Ogro Caçador': 'Brutos & Indomáveis',
  'Ogro Capanga': 'Brutos & Indomáveis',

  // 3. Capangas & Bandoleiros (p. 42)
  'Bandido Comum': 'Capangas & Bandoleiros',
  'Bandido Ligeiro': 'Capangas & Bandoleiros',
  'Bandido Selvagem': 'Capangas & Bandoleiros',
  'Chefe Bandido': 'Capangas & Bandoleiros',
  'Capanga': 'Capangas & Bandoleiros',
  'Capanga Minotauro': 'Capangas & Bandoleiros',
  'Jagunço': 'Capangas & Bandoleiros',
  'Chefe de Gangue': 'Capangas & Bandoleiros',
  'Chefe de Quadrilha': 'Capangas & Bandoleiros',
  'Clérigo de Hyninn': 'Capangas & Bandoleiros',
  'Sacerdote de Hyninn': 'Capangas & Bandoleiros',
  'Alto Sacerdote de Hyninn': 'Capangas & Bandoleiros',
  'Devoto de Hyninn Manhoso': 'Capangas & Bandoleiros',
  'Devoto de Hyninn Simão': 'Capangas & Bandoleiros',
  'Devoto de Hyninn Velhaco': 'Capangas & Bandoleiros',
  'Gatuno': 'Capangas & Bandoleiros',
  'Gatuno Mestre': 'Capangas & Bandoleiros',
  'Duplo': 'Capangas & Bandoleiros',

  // 4. Culto de Aharadak (p. 52)
  'Iniciado da Agonia': 'Culto de Aharadak',
  'Sacerdote da Agonia': 'Culto de Aharadak',
  'Aspecto de Aharadak': 'Culto de Aharadak',
  'Fanático Lefou': 'Culto de Aharadak',
  'Líder Fanático Lefou': 'Culto de Aharadak',
  'Reishid': 'Culto de Aharadak',
  'Reishid Líder de Culto': 'Culto de Aharadak',
  'Senhor do Gigante Rubro (Forma Inicial)': 'Culto de Aharadak',
  'Senhor do Gigante Rubro (Forma Final)': 'Culto de Aharadak',
  'Zyrrinaz': 'Culto de Aharadak',
  'Avatar de Aharadak': 'Culto de Aharadak',

  // 5. Dragões (p. 64)
  'Ninhada de Dragões Filhotes': 'Dragões',
  'Dragão Filhote do Bosque': 'Dragões',
  'Dragão Filhote dos Rios': 'Dragões',
  'Dragão Jovem da Proteção': 'Dragões',
  'Dragão Jovem do Ocaso': 'Dragões',
  'Dragão Adulto da Tirania': 'Dragões',
  'Dragão Adulto dos Segredos': 'Dragões',
  'Dragão Venerável da Equidade': 'Dragões',
  'Dragão Venerável dos Recifes': 'Dragões',
  'Dragão Feral': 'Dragões',
  'Dragão Bicéfalo': 'Dragões',
  'Sckhar, Dragão-Rei do Fogo': 'Dragões',

  // 6. Duyshidakk (p. 78)
  'Bugbear Sentinela': 'Duyshidakk',
  'Bugbear Guarda-Costas': 'Duyshidakk',
  'Bruxa Goblin': 'Duyshidakk',
  'Gangue Goblin': 'Duyshidakk',
  'Horda Goblin': 'Duyshidakk',
  'Goblin-Bomba': 'Duyshidakk',
  'Goblin de Ferro': 'Duyshidakk',
  'Goblin de Ferro Mark II': 'Duyshidakk',
  'Hobgoblin Atirador': 'Duyshidakk',
  'Hobgoblin Comandante Tático': 'Duyshidakk',
  'Hobgoblin Gladiador': 'Duyshidakk',
  'Sangue do Ayrrak': 'Duyshidakk',

  // 7. Elementais (p. 88)
  "Aquin'ne": 'Elementais',
  "Cardume de Aquin'ne": 'Elementais',
  'Corgann': 'Elementais',
  'Namasqall': 'Elementais',
  "T'peel": 'Elementais',
  'Rarvnaak': 'Elementais',
  "Hallus'tir": 'Elementais',
  'Pakk': 'Elementais',
  'Ber-baram': 'Elementais',
  'Serpentaar': 'Elementais',
  'Terrier': 'Elementais',
  'Pamgra': 'Elementais',
  'Bando de Pamgras': 'Elementais',
  'Tanaloom': 'Elementais',
  'Elemental Corrompido': 'Elementais',

  // 8. Ermos (p. 102)
  'Bulette': 'Ermos',
  'Carrasco de Lena': 'Ermos',
  'Centauro Chefe': 'Ermos',
  'Centauro Xamã de Megalokk': 'Ermos',
  'Ente': 'Ermos',
  'Estirge': 'Ermos',
  'Enxame de Estirges': 'Ermos',
  'Nuvem de Estirges': 'Ermos',
  'Fera-Cacto': 'Ermos',
  'Lagarto Perseguidor': 'Ermos',
  'Tendrículo': 'Ermos',
  'Rhandomm': 'Ermos',

  // 9. Gnolls (p. 114)
  'Gnoll Caçador de Cabeças': 'Gnolls',
  'Gnoll Capanga': 'Gnolls',
  'Gnoll Saqueador': 'Gnolls',
  'Gnoll Filibusteiro': 'Gnolls',
  'Gnoll Líder de Alcateia': 'Gnolls',
  'Gnoll Xamã de Allihanna': 'Gnolls',
  'Gnoll Xamã de Marah': 'Gnolls',
  'Gnoll Xamã de Megalokk': 'Gnolls',
  'Hiena': 'Gnolls',
  'Hiena Rainha': 'Gnolls',
  'Hienodonte': 'Gnolls',
  'Matrona Gnoll': 'Gnolls',
  "Gnoll Vuul'rak": 'Gnolls',

  // 10. Golens (p. 124)
  'Gárgula': 'Golens',
  'Gárgula Assassina': 'Golens',
  'Golem de Barro': 'Golens',
  'Golem de Bronze': 'Golens',
  'Golem de Carne': 'Golens',
  'Golem de Espelhos': 'Golens',
  'Golem de Ferro': 'Golens',
  'Golem de Ferro Superior': 'Golens',
  'Golem de Matéria Vermelha': 'Golens',
  'Golem de Pedra': 'Golens',
  'Instrumento Divino': 'Golens',
  'Soldado Mecânico': 'Golens',

  // 11. Igreja de Arsenal (p. 136)
  'Coletor de Arsenal': 'Igreja de Arsenal',
  'Forjador Litúrgico': 'Igreja de Arsenal',
  'Concílio Forjador': 'Igreja de Arsenal',
  'Guerreiro Perpétuo': 'Igreja de Arsenal',
  'Kishin': 'Igreja de Arsenal',
  'Bispo de Guerra': 'Igreja de Arsenal',
  'Bispo do Forte Sagrado': 'Igreja de Arsenal',
  'Capelão de Guerra': 'Igreja de Arsenal',
  'Kishinauros': 'Igreja de Arsenal',

  // 12. Igreja de Kallyadranoch (p. 144)
  'Cavaleiro de Kallyadranoch': 'Igreja de Kallyadranoch',
  'Acólito de Kally': 'Igreja de Kallyadranoch',
  'Clérigo de Kally': 'Igreja de Kallyadranoch',
  'Alto Clérigo de Kally': 'Igreja de Kallyadranoch',
  'Corcel de Kally': 'Igreja de Kallyadranoch',
  'Dracomante': 'Igreja de Kallyadranoch',
  'Dracomante Superior': 'Igreja de Kallyadranoch',
  'Kallyanach Bárbaro': 'Igreja de Kallyadranoch',
  'Kallyanach Morte Glacial': 'Igreja de Kallyadranoch',
  'Avatar de Kallyadranoch': 'Igreja de Kallyadranoch',

  // 13. Império de Jade (p. 154)
  'CHIBI-KABUTO': 'Império de Jade',
  'KO-KABUTO': 'Império de Jade',
  'HORDA DE KO-KABUTO': 'Império de Jade',
  'DAI-KABUTO': 'Império de Jade',
  'KAIJIN CAPANGA': 'Império de Jade',
  'KAIJIN BRUTO': 'Império de Jade',
  'KAIJIN NINJA': 'Império de Jade',
  'KAPPA BRIGÃO': 'Império de Jade',
  'KAPPA YOKOZUNA': 'Império de Jade',
  'MASHIN MONGE': 'Império de Jade',
  'MASHIN SAMURAI': 'Império de Jade',
  'NEZUMI CAPANGA': 'Império de Jade',
  'NEZUMI BRUTAMONTES': 'Império de Jade',
  'NEZUMI NINJA': 'Império de Jade',
  'ONI': 'Império de Jade',
  'AKA ONI': 'Império de Jade',
  'TENGU BANDOLEIRO': 'Império de Jade',
  'DAITENGU': 'Império de Jade',
  'DRAGÃO CELESTIAL JOVEM': 'Império de Jade',
  'DRAGÃO CELESTIAL ADULTO': 'Império de Jade',
  'DRAGÃO CELESTIAL VENERÁVEL': 'Império de Jade',

  // 14. Império de Tauron (p. 168)
  'Arqueiro Escravo': 'Império de Tauron',
  'Centurião': 'Império de Tauron',
  'Centurião de Elite': 'Império de Tauron',
  'Decúria': 'Império de Tauron',
  'Fúria de Tauron': 'Império de Tauron',
  'Estouro de Fúrias de Tauron': 'Império de Tauron',
  'Gladiador Táurico': 'Império de Tauron',
  'Legionário': 'Império de Tauron',
  'Legionário Insano': 'Império de Tauron',
  'Minauro Arcanista': 'Império de Tauron',
  'Minauro Ladino': 'Império de Tauron',
  'Governador Corrupto': 'Império de Tauron',

  // 15. Kobolds (p. 178)
  'Armadilhas Kobolds': 'Kobolds',
  'Cão de Kally': 'Kobolds',
  'Enxame Larval': 'Kobolds',
  'Heróis Kobolds (Habilidades de Raça)': 'Kobolds',
  'Kobold Patrulheiro': 'Kobolds',
  'Kobold Veterano': 'Kobolds',
  'Patrulha Kobold': 'Kobolds',
  'Ninhada de Kobolds': 'Kobolds',
  'Kobold Bruto': 'Kobolds',
  'Kobold Explosivo': 'Kobolds',
  'Kobold Xamã': 'Kobolds',
  'Kobold-Mãe': 'Kobolds',
  'Vagalhão Kobold': 'Perigos Complexos',

  // 16. Mascotes & Familiares (p. 190)
  'Bogum': 'Mascotes & Familiares',
  'Escudeiro': 'Mascotes & Familiares',
  'Fofo': 'Mascotes & Familiares',
  'Gambá': 'Mascotes & Familiares',
  'Homúnculo': 'Mascotes & Familiares',
  "Kill'bone": 'Mascotes & Familiares',
  'Tentacute': 'Mascotes & Familiares',
  'Tropa de Tentacutes': 'Mascotes & Familiares',
  'Verilêmur': 'Mascotes & Familiares',
  'Malafex': 'Mascotes & Familiares',

  // 17. Masmorras (p. 198)
  'Asa-Assassina': 'Masmorras',
  'Cocatriz': 'Masmorras',
  'Cocatriz-Real': 'Masmorras',
  'Harpia Saqueadora': 'Masmorras',
  'Glop': 'Masmorras',
  'Glooop': 'Masmorras',
  'Mamãe Glop': 'Masmorras',
  'Mantor': 'Masmorras',
  'Mímico': 'Masmorras',
  'Quimera': 'Masmorras',
  'Slark': 'Masmorras',
  'Tigre-de-Hyninn': 'Masmorras',
  'Tigre-de-Hyninn Primordial': 'Masmorras',
  'Brawar': 'Masmorras',

  // 18. Montarias (p. 210)
  'Baleote': 'Montarias',
  'Capivara': 'Montarias',
  'Cavalo de Carga': 'Montarias',
  'Cavalo de Montaria': 'Montarias',
  'Cavalo de Guerra': 'Montarias',
  'Cavalo de Namalkah': 'Montarias',
  'Cavalo Glacial': 'Montarias',
  'Corcel do Deserto': 'Montarias',
  'Dromedário': 'Montarias',
  'Elefante': 'Montarias',
  'Gorlogg': 'Montarias',
  'Gorlogg Alfa': 'Montarias',
  'Leão': 'Montarias',
  'Pantera': 'Montarias',
  'Tigre': 'Montarias',
  'Rinoceronte': 'Montarias',
  'Rinoceronte Lanoso': 'Montarias',
  'Tatu-Montanha': 'Montarias',
  'Trobo': 'Montarias',
  'Tumarkhân': 'Montarias',
  'Urso Panda': 'Montarias',
  'Urso Pardo': 'Montarias',
  'Urso das Cavernas': 'Montarias',
  'Warg': 'Montarias',
  'Unicórnio': 'Montarias',

  // 19. Mortos-Vivos (p. 228)
  'Carniçal': 'Mortos-Vivos',
  'Cavalo Esqueleto': 'Mortos-Vivos',
  'Ogro Esqueleto': 'Mortos-Vivos',
  'Gigante Esqueleto': 'Mortos-Vivos',
  'Mamute Esqueleto': 'Mortos-Vivos',
  'Urso Pardo Esqueleto': 'Mortos-Vivos',
  'Hidra Esqueleto': 'Mortos-Vivos',
  'Rei-Tirano Esqueleto': 'Mortos-Vivos',
  'Fantasma': 'Mortos-Vivos',
  'Fantasma Ancestral': 'Mortos-Vivos',
  'Garra-Zumbi': 'Mortos-Vivos',
  'Garra-Zumbi Ogro': 'Mortos-Vivos',
  'Garra-Zumbi Gigante': 'Mortos-Vivos',
  'Garra-Zumbi Enxame': 'Mortos-Vivos',
  'Lívido': 'Mortos-Vivos',
  'Mortalha': 'Mortos-Vivos',
  'Múmia': 'Mortos-Vivos',
  'Senhor das Múmias': 'Mortos-Vivos',
  'Necrodraco Esqueleto': 'Mortos-Vivos',
  'Necrodraco Zumbi': 'Mortos-Vivos',
  'Necrodraco Lich': 'Mortos-Vivos',
  'Tarso, Dragão-Rei dos Mortos': 'Mortos-Vivos',

  // 20. Mundo Perdido (p. 242)
  'Árvore-Matilha': 'Mundo Perdido',
  'Burafonte': 'Mundo Perdido',
  'Armento de Burafontes': 'Mundo Perdido',
  'Deinonico': 'Mundo Perdido',
  'Bando de Deinonicos': 'Mundo Perdido',
  'Espada-da-Floresta': 'Mundo Perdido',
  'Galhada Macho': 'Mundo Perdido',
  'Galhada Fêmea': 'Mundo Perdido',
  'Gali-Gali': 'Mundo Perdido',
  'Enxame de Gali-Gali': 'Mundo Perdido',
  'Grande Battham': 'Mundo Perdido',
  'Raagoran': 'Mundo Perdido',
  'Tuntram': 'Mundo Perdido',
  'Rei-Tirano': 'Mundo Perdido',

  // 21. Piratas & Pistoleiros (p. 252)
  'Afogado': 'Piratas & Pistoleiros',
  'Grumete Afogado': 'Piratas & Pistoleiros',
  'Capitão Afogado': 'Piratas & Pistoleiros',
  'Lacedon': 'Piratas & Pistoleiros',
  'Armeiro de Tenebra Devoto': 'Piratas & Pistoleiros',
  'Armeiro de Tenebra Clérigo': 'Piratas & Pistoleiros',
  'Demônio da Pólvora': 'Piratas & Pistoleiros',
  'Goblin de Sombreiro': 'Piratas & Pistoleiros',
  'Líder Goblin de Sombreiro': 'Piratas & Pistoleiros',
  'Homem-Piranha': 'Piratas & Pistoleiros',
  'Homem-Piranha Imediato': 'Piratas & Pistoleiros',
  'Homem-Piranha Capitão': 'Piratas & Pistoleiros',
  'Pirata': 'Piratas & Pistoleiros',
  'Bando Pirata': 'Piratas & Pistoleiros',
  'Imediato': 'Piratas & Pistoleiros',
  'Capitão Pirata': 'Piratas & Pistoleiros',
  'Capitão do Conclave Pirata': 'Piratas & Pistoleiros',
  'Capitão da Frota Áurea': 'Piratas & Pistoleiros',
  'Pistoleiro': 'Piratas & Pistoleiros',
  'Líder Pistoleiro': 'Piratas & Pistoleiros',
  'Sahuagin Predador': 'Piratas & Pistoleiros',
  'Sahuagin Metamorfo': 'Piratas & Pistoleiros',
  'Chapéu-Preto': 'Piratas & Pistoleiros',
  'Lobo do Mar': 'Piratas & Pistoleiros',

  // 22. Povos-Trovão (p. 264)
  'Ceratops Guerreiro': 'Povos-Trovão',
  'Ceratops Chefe da Tribo': 'Povos-Trovão',
  'Pteros Ceifador': 'Povos-Trovão',
  'Pteros do Céu Infinito': 'Povos-Trovão',
  'Velocis Caçador': 'Povos-Trovão',
  'Xamã de Sarana': 'Povos-Trovão',
  'Voracis Caçadora': 'Povos-Trovão',
  'Voracis Rainha': 'Povos-Trovão',
  'Totem de Sarana': 'Povos-Trovão',
  'Totem da Divina Serpente': 'Povos-Trovão',
  'Totem do Rei-Tirano': 'Povos-Trovão',
  'Totem do Pai-de-Tudo': 'Povos-Trovão',

  // 23. Puristas (p. 274)
  'Arcano de Guerra Adepto': 'Puristas',
  'Arcano de Guerra Veterano': 'Puristas',
  'Caçador de Impuros': 'Puristas',
  'Carruagem de Comando': 'Puristas',
  'Corcel de Comando': 'Puristas',
  'Dançarino de Guerra': 'Puristas',
  'Dançarino de Guerra Veterano': 'Puristas',
  'Purificado': 'Puristas',
  'Soldado Blindado': 'Puristas',
  'Companhia Blindada de Elite': 'Puristas',
  'Soldado Superior': 'Puristas',

  // 24. Reino dos Mortos (p. 284)
  'Alzeras': 'Reino dos Mortos',
  'Cemitério Vivo': 'Reino dos Mortos',
  'Chacal-Zumbi': 'Reino dos Mortos',
  'Mercenário de Aslothia': 'Reino dos Mortos',
  'Líder Mercenário de Aslothia': 'Reino dos Mortos',
  "Morgue'raz": 'Reino dos Mortos',
  'Wisphago': 'Reino dos Mortos',
  'Lich': 'Reino dos Mortos',
  'Lich de Aslothia': 'Reino dos Mortos',
  'Arquilich Ferren Asloth': 'Reino dos Mortos',

  // 25. Reinos de Moreania (p. 296)
  'Búfalo-de-Guerra': 'Reinos de Moreania',
  'Brontotério': 'Reinos de Moreania',
  'Hippossauro': 'Reinos de Moreania',
  'Mantícora': 'Reinos de Moreania',
  'Mantícora Primal': 'Reinos de Moreania',
  'Otyugh': 'Reinos de Moreania',
  'Horda de Otyughs': 'Reinos de Moreania',
  'Yidishan Bugbear': 'Reinos de Moreania',
  'Búfalo Paladino de Bullton': 'Reinos de Moreania',
  'Coruja Druida': 'Reinos de Moreania',
  'Hynne Dormente': 'Reinos de Moreania',
  'Raposa Bucaneira': 'Reinos de Moreania',

  // 26. Sanguinárias (p. 306)
  'Cerianthar': 'Sanguinárias',
  'Grande Tachygloss': 'Sanguinárias',
  'Oxxdon': 'Sanguinárias',
  'Oxxdon Imenso': 'Sanguinárias',
  "Razza'kham": 'Sanguinárias',
  'Serpe': 'Sanguinárias',
  'Serpe Anciã': 'Sanguinárias',
  'Uraghian Jovem': 'Sanguinárias',
  'Uraghian Adulto': 'Sanguinárias',
  'Kaiju': 'Sanguinárias',

  // 27. Sob as Ondas (p. 314)
  'Canceronte': 'Sob as Ondas',
  'Canceronte de Guerra': 'Sob as Ondas',
  'Elfo-do-Mar Pescador': 'Sob as Ondas',
  'Elfo-do-Mar Chefe': 'Sob as Ondas',
  'Elfo-do-Mar Druida': 'Sob as Ondas',
  'Enguia Rainha': 'Sob as Ondas',
  'Irukanjin': 'Sob as Ondas',
  'Nereida': 'Sob as Ondas',
  'Peixe-Recife': 'Sob as Ondas',
  'Platan': 'Sob as Ondas',
  'Selako': 'Sob as Ondas',
  'Selako-Tigre': 'Sob as Ondas',
  'Cardume de Selakos': 'Sob as Ondas',
  'Mega-Selako': 'Sob as Ondas',
  'Água-Viva': 'Sob as Ondas',
  'Água-Viva Gigante': 'Sob as Ondas',
  'Enxame de Águas-Vivas': 'Sob as Ondas',
  'Kraken': 'Sob as Ondas',
  'Tentáculo do Kraken': 'Sob as Ondas',
  'Pliorex': 'Sob as Ondas',
  'Pliorex Abissal': 'Sob as Ondas',

  // 28. Sszzaazitas (p. 326)
  'Cultista de Sszzaas': 'Sszzaazitas',
  'Elemental do Veneno Pequeno': 'Sszzaazitas',
  'Elemental do Veneno Médio': 'Sszzaazitas',
  'Elemental do Veneno Grande': 'Sszzaazitas',
  'Górgona': 'Sszzaazitas',
  'Górgona Matriarca': 'Sszzaazitas',
  'Iniciada de Sszzaas': 'Sszzaazitas',
  'Nagah Dormente': 'Sszzaazitas',
  'Nagah Defensor': 'Sszzaazitas',
  'Nagah Encantadora': 'Sszzaazitas',
  'Nagah Mística': 'Sszzaazitas',
  'Nagah Retalhador': 'Sszzaazitas',
  'Nagah Sacerdotisa': 'Sszzaazitas',
  'Rival Espelho': 'Sszzaazitas',
  'Zumbi Peçonha': 'Sszzaazitas',
  'Sszzaazita Celebrante': 'Sszzaazitas',
  'Nastarrath': 'Sszzaazitas',

  // 29. Trolls Nobres (p. 338)
  'Arcanista Finntroll': 'Trolls Nobres',
  'Cavaleiro Finntroll': 'Trolls Nobres',
  'Finntroll Caçador': 'Trolls Nobres',
  'Finntroll Feitor': 'Trolls Nobres',
  'Finntroll Senhor de Estábulo': 'Trolls Nobres',
  'Sacerdote Finntroll': 'Trolls Nobres',
  'Alto Sacerdote Finntroll': 'Trolls Nobres',
  'Defeituoso': 'Trolls Nobres',
  'Mycotann Labutador': 'Trolls Nobres',
  'Mycotann Druida': 'Trolls Nobres',
  'Horda Mycotann': 'Trolls Nobres',
  'Perdigueiro Troll': 'Trolls Nobres',
  'Protetor-Refém': 'Trolls Nobres',

  // 30. Uivantes (p. 348)
  'Carcaju': 'Uivantes',
  'Golem de Nor Médio': 'Uivantes',
  'Golem de Nor Grande': 'Uivantes',
  'Golem de Nor Enorme': 'Uivantes',
  'Mamute': 'Uivantes',
  'Lyuba': 'Uivantes',
  'Minotauro da Manada': 'Uivantes',
  'Minotauro Chefe da Manada': 'Uivantes',
  'Ogro Furioso': 'Uivantes',
  'Soterrado Vagante': 'Uivantes',
  'Stagh': 'Uivantes',
  'Urso das Neves': 'Uivantes',
  'Verme do Gelo Larva': 'Uivantes',
  'Verme do Gelo Adulto': 'Uivantes',

  // Extras / Manual de Criação (Cap. 2) / Feras
  'Dejeto Vivo': 'Novos Perigos',
  'Fera-Vassalo': 'Ermos',
  'Fera-Líder': 'Ermos',
  'Fera-Mãe': 'Ermos',
  'Keylor': 'Áreas de Tormenta'
};

function formatNdFolder(ndStr) {
  const s = String(ndStr ?? '').trim();
  if (!s || s === '?' || s === '-') return 'Sem ND';
  if (/^varia/i.test(s)) return 'ND Variável';
  return /^ND\s+/i.test(s) ? s : `ND ${s}`;
}

function resolveAmeacasActorFolder(name, docType, ndStr) {
  const ndFolder = formatNdFolder(ndStr);
  if (docType === 'hazard') {
    if (/^(Doença:|Febre|Gripe|Podridão|Pulmão|Rinite|Infecção|Praga|Tremedeira|Náusea|Alergia|Doença de|Extrato|Peste|Malária|Bócio|Zumbificação)/i.test(name)) {
      return ['Doenças', ndFolder];
    }
    if (/^Maldição/i.test(name)) return ['Maldições', ndFolder];
    if (/^Fenômeno Rubro/i.test(name)) return ['Fenômenos Rubros', ndFolder];
    if (/^(Naufrágio|Tempestade|Pesquisa|Inundação|Labirinto|Biblioteca|Construção|Briga|Ciclone|Incêndio|Perseguição|Travessia|Invasão|Vagalhão)/i.test(name)) {
      return ['Perigos Complexos', ndFolder];
    }
    return ['Novos Perigos', ndFolder];
  }
  const cat = EXACT_CATEGORY_MAP[name];
  if (cat) return [cat, ndFolder];
  // Fallback semântico caso algum ator novo seja adicionado futuramente
  const nl = String(name || '').toLowerCase();
  if (/drag[ãa]o|draco/.test(nl)) return ['Dragões', ndFolder];
  if (/goblin|hobgoblin|bugbear/.test(nl)) return ['Duyshidakk', ndFolder];
  if (/kobold/.test(nl)) return ['Kobolds', ndFolder];
  if (/gnoll/.test(nl)) return ['Gnolls', ndFolder];
  if (/finntroll|mycotann/.test(nl)) return ['Trolls Nobres', ndFolder];
  if (/golem/.test(nl)) return ['Golens', ndFolder];
  if (/lefeu|tormenta/.test(nl)) return ['Áreas de Tormenta', ndFolder];
  if (/esqueleto|zumbi|lich|múmia|fantasma/.test(nl)) return ['Mortos-Vivos', ndFolder];
  if (/purista/.test(nl)) return ['Puristas', ndFolder];
  return ['Ermos', ndFolder];
}

module.exports = {
  EXACT_CATEGORY_MAP,
  formatNdFolder,
  resolveAmeacasActorFolder
};
