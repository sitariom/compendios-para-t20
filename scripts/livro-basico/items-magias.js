#!/usr/bin/env node
/**
 * Capítulo 4: Magias — PUB-LIVRO-BASICO (Tormenta 20 — Jogo do Ano)
 * Fonte: PDF pp. 180–217 (páginas impressas 174–211).
 *
 * Lista oficial JdA (verificada integralmente):
 *  - Lista de Magias Arcanas (pp. 174–175 / PDF 180–181): 124 magias
 *  - Lista de Magias Divinas (pp. 176–177 / PDF 182–183): 103 magias
 *  - Total único (Arcanas + Divinas + Universais): 198 magias (29 Universais)
 *
 * Uso direto para verificação:
 *   node scripts/livro-basico/items-magias.js
 */

const fs = require('fs');
const path = require('path');
const {
  ROOT,
  FONTE_LABEL,
  ICONS,
  getPageText,
  safeIcon,
  buildSpellItem
} = require('./helpers');
const { findSpell, normalizeSpellName } = require('../spell-library');
const { isVerifiedIconPath } = require('../icon-resolver');
const { extrairAprimoramentos, ESCOLAS } = require('../lib/spell-parser');

const SPELL_PDF_START = 184;
const SPELL_PDF_END = 217;
const PDF_PAGE_OFFSET = 6; // PDF 184 = página impressa 178

// Listas oficiais transcritas diretamente das pp. 180–181 (Arcanas) e 182–183 (Divinas)
const OFFICIAL_ARCANA = [
  // 1º Círculo (32)
  [1, 'abj', 'Alarme'],
  [1, 'abj', 'Armadura Arcana'],
  [1, 'abj', 'Resistência a Energia'],
  [1, 'abj', 'Tranca Arcana'],
  [1, 'adv', 'Aviso'],
  [1, 'adv', 'Compreensão'],
  [1, 'adv', 'Concentração de Combate'],
  [1, 'adv', 'Visão Mística'],
  [1, 'con', 'Área Escorregadia'],
  [1, 'con', 'Conjurar Monstro'],
  [1, 'con', 'Névoa'],
  [1, 'con', 'Teia'],
  [1, 'enc', 'Adaga Mental'],
  [1, 'enc', 'Enfeitiçar'],
  [1, 'enc', 'Hipnotismo'],
  [1, 'enc', 'Sono'],
  [1, 'evo', 'Explosão de Chamas'],
  [1, 'evo', 'Luz'],
  [1, 'evo', 'Seta Infalível de Talude'],
  [1, 'evo', 'Toque Chocante'],
  [1, 'ilu', 'Criar Ilusão'],
  [1, 'ilu', 'Disfarce Ilusório'],
  [1, 'ilu', 'Imagem Espelhada'],
  [1, 'ilu', 'Leque Cromático'],
  [1, 'nec', 'Amedrontar'],
  [1, 'nec', 'Escuridão'],
  [1, 'nec', 'Raio do Enfraquecimento'],
  [1, 'nec', 'Vitalidade Fantasma'],
  [1, 'tra', 'Arma Mágica'],
  [1, 'tra', 'Primor Atlético'],
  [1, 'tra', 'Queda Suave'],
  [1, 'tra', 'Transmutar Objetos'],
  // 2º Círculo (28)
  [2, 'abj', 'Campo de Força'],
  [2, 'abj', 'Dissipar Magia'],
  [2, 'abj', 'Refúgio'],
  [2, 'abj', 'Runa de Proteção'],
  [2, 'adv', 'Ligação Telepática'],
  [2, 'adv', 'Localização'],
  [2, 'adv', 'Mapear'],
  [2, 'con', 'Amarras Etéreas'],
  [2, 'con', 'Montaria Arcana'],
  [2, 'con', 'Salto Dimensional'],
  [2, 'con', 'Servos Invisíveis'],
  [2, 'enc', 'Desespero Esmagador'],
  [2, 'enc', 'Marca da Obediência'],
  [2, 'enc', 'Sussurros Insanos'],
  [2, 'evo', 'Bola de Fogo'],
  [2, 'evo', 'Flecha Ácida'],
  [2, 'evo', 'Relâmpago'],
  [2, 'evo', 'Sopro das Uivantes'],
  [2, 'ilu', 'Aparência Perfeita'],
  [2, 'ilu', 'Camuflagem Ilusória'],
  [2, 'ilu', 'Esculpir Sons'],
  [2, 'ilu', 'Invisibilidade'],
  [2, 'nec', 'Conjurar Mortos-Vivos'],
  [2, 'nec', 'Crânio Voador de Vladislav'],
  [2, 'nec', 'Toque Vampírico'],
  [2, 'tra', 'Alterar Tamanho'],
  [2, 'tra', 'Metamorfose'],
  [2, 'tra', 'Velocidade'],
  // 3º Círculo (24)
  [3, 'abj', 'Âncora Dimensional'],
  [3, 'abj', 'Dificultar Detecção'],
  [3, 'abj', 'Globo de Invulnerabilidade'],
  [3, 'adv', 'Contato Extraplanar'],
  [3, 'adv', 'Lendas e Histórias'],
  [3, 'adv', 'Vidência'],
  [3, 'con', 'Convocação Instantânea'],
  [3, 'con', 'Enxame Rubro de Ichabod'],
  [3, 'con', 'Teletransporte'],
  [3, 'enc', 'Imobilizar'],
  [3, 'enc', 'Selo de Mana'],
  [3, 'evo', 'Erupção Glacial'],
  [3, 'evo', 'Lança Ígnea de Aleph'],
  [3, 'evo', 'Muralha Elemental'],
  [3, 'ilu', 'Ilusão Lacerante'],
  [3, 'ilu', 'Manto de Sombras'],
  [3, 'ilu', 'Miragem'],
  [3, 'nec', 'Ferver Sangue'],
  [3, 'nec', 'Servo Morto-Vivo'],
  [3, 'nec', 'Tentáculos de Trevas'],
  [3, 'tra', 'Pele de Pedra'],
  [3, 'tra', 'Telecinesia'],
  [3, 'tra', 'Transformação de Guerra'],
  [3, 'tra', 'Voo'],
  // 4º Círculo (20)
  [4, 'abj', 'Campo Antimagia'],
  [4, 'abj', 'Libertação'],
  [4, 'adv', 'Sonho'],
  [4, 'adv', 'Visão da Verdade'],
  [4, 'con', 'Conjurar Elemental'],
  [4, 'con', 'Mão Poderosa de Talude'],
  [4, 'con', 'Viagem Planar'],
  [4, 'enc', 'Alterar Memória'],
  [4, 'enc', 'Marionete'],
  [4, 'evo', 'Raio Polar'],
  [4, 'evo', 'Relâmpago Flamejante de Reynard'],
  [4, 'evo', 'Talho Invisível de Edauros'],
  [4, 'ilu', 'Duplicata Ilusória'],
  [4, 'ilu', 'Explosão Caleidoscópica'],
  [4, 'nec', 'Assassino Fantasmagórico'],
  [4, 'nec', 'Muralha de Ossos'],
  [4, 'tra', 'Animar Objetos'],
  [4, 'tra', 'Controlar a Gravidade'],
  [4, 'tra', 'Desintegrar'],
  [4, 'tra', 'Forma Etérea'],
  // 5º Círculo (20)
  [5, 'abj', 'Aprisionamento'],
  [5, 'abj', 'Engenho de Mana'],
  [5, 'abj', 'Invulnerabilidade'],
  [5, 'adv', 'Alterar Destino'],
  [5, 'adv', 'Projetar Consciência'],
  [5, 'con', 'Buraco Negro'],
  [5, 'con', 'Chuva de Meteoros'],
  [5, 'con', 'Semiplano'],
  [5, 'enc', 'Legião'],
  [5, 'enc', 'Palavra Primordial'],
  [5, 'enc', 'Possessão'],
  [5, 'evo', 'Barragem Elemental de Vectorius'],
  [5, 'evo', 'Deflagração de Mana'],
  [5, 'evo', 'Mata-Dragão'],
  [5, 'ilu', 'Réquiem'],
  [5, 'ilu', 'Sombra Assassina'],
  [5, 'nec', 'Roubar a Alma'],
  [5, 'nec', 'Toque da Morte'],
  [5, 'tra', 'Controlar o Tempo'],
  [5, 'tra', 'Desejo']
];

const OFFICIAL_DIVINA = [
  // 1º Círculo (30)
  [1, 'abj', 'Escudo da Fé'],
  [1, 'abj', 'Proteção Divina'],
  [1, 'abj', 'Resistência a Energia'],
  [1, 'abj', 'Santuário'],
  [1, 'abj', 'Suporte Ambiental'],
  [1, 'adv', 'Aviso'],
  [1, 'adv', 'Compreensão'],
  [1, 'adv', 'Detectar Ameaças'],
  [1, 'adv', 'Orientação'],
  [1, 'adv', 'Visão Mística'],
  [1, 'con', 'Arma Espiritual'],
  [1, 'con', 'Caminhos da Natureza'],
  [1, 'con', 'Criar Elementos'],
  [1, 'con', 'Névoa'],
  [1, 'enc', 'Acalmar Animal'],
  [1, 'enc', 'Bênção'],
  [1, 'enc', 'Comando'],
  [1, 'enc', 'Tranquilidade'],
  [1, 'evo', 'Consagrar'],
  [1, 'evo', 'Curar Ferimentos'],
  [1, 'evo', 'Despedaçar'],
  [1, 'evo', 'Luz'],
  [1, 'nec', 'Escuridão'],
  [1, 'nec', 'Infligir Ferimentos'],
  [1, 'nec', 'Perdição'],
  [1, 'nec', 'Profanar'],
  [1, 'tra', 'Abençoar Alimentos'],
  [1, 'tra', 'Arma Mágica'],
  [1, 'tra', 'Armamento da Natureza'],
  [1, 'tra', 'Controlar Plantas'],
  // 2º Círculo (24)
  [2, 'abj', 'Círculo da Justiça'],
  [2, 'abj', 'Dissipar Magia'],
  [2, 'abj', 'Runa de Proteção'],
  [2, 'abj', 'Vestimenta da Fé'],
  [2, 'adv', 'Augúrio'],
  [2, 'adv', 'Condição'],
  [2, 'adv', 'Globo da Verdade de Gwen'],
  [2, 'adv', 'Mente Divina'],
  [2, 'adv', 'Voz Divina'],
  [2, 'con', 'Enxame de Pestes'],
  [2, 'con', 'Soco de Arsenal'],
  [2, 'enc', 'Aliado Animal'],
  [2, 'enc', 'Marca da Obediência'],
  [2, 'enc', 'Oração'],
  [2, 'evo', 'Controlar Fogo'],
  [2, 'evo', 'Purificação'],
  [2, 'evo', 'Raio Solar'],
  [2, 'evo', 'Tempestade Divina'],
  [2, 'ilu', 'Silêncio'],
  [2, 'nec', 'Conjurar Mortos-Vivos'],
  [2, 'nec', 'Miasma Mefítico'],
  [2, 'nec', 'Rogar Maldição'],
  [2, 'tra', 'Controlar Madeira'],
  [2, 'tra', 'Físico Divino'],
  // 3º Círculo (23)
  [3, 'abj', 'Banimento'],
  [3, 'abj', 'Proteção contra Magia'],
  [3, 'adv', 'Comunhão com a Natureza'],
  [3, 'adv', 'Lendas e Histórias'],
  [3, 'adv', 'Vidência'],
  [3, 'con', 'Servo Divino'],
  [3, 'con', 'Viagem Arbórea'],
  [3, 'enc', 'Despertar Consciência'],
  [3, 'enc', 'Heroísmo'],
  [3, 'enc', 'Imobilizar'],
  [3, 'enc', 'Missão Divina'],
  [3, 'enc', 'Selo de Mana'],
  [3, 'evo', 'Coluna de Chamas'],
  [3, 'evo', 'Dispersar as Trevas'],
  [3, 'evo', 'Sopro da Salvação'],
  [3, 'ilu', 'Manto de Sombras'],
  [3, 'nec', 'Anular a Luz'],
  [3, 'nec', 'Poeira da Podridão'],
  [3, 'nec', 'Servo Morto-Vivo'],
  [3, 'tra', 'Controlar Água'],
  [3, 'tra', 'Controlar Terra'],
  [3, 'tra', 'Pele de Pedra'],
  [3, 'tra', 'Potência Divina'],
  // 4º Círculo (14)
  [4, 'abj', 'Cúpula de Repulsão'],
  [4, 'abj', 'Libertação'],
  [4, 'adv', 'Premonição'],
  [4, 'adv', 'Visão da Verdade'],
  [4, 'con', 'Guardião Divino'],
  [4, 'con', 'Viagem Planar'],
  [4, 'enc', 'Conceder Milagre'],
  [4, 'evo', 'Círculo da Restauração'],
  [4, 'evo', 'Cólera de Azgher'],
  [4, 'evo', 'Manto do Cruzado'],
  [4, 'evo', 'Terremoto'],
  [4, 'nec', 'Ligação Sombria'],
  [4, 'nec', 'Muralha de Ossos'],
  [4, 'tra', 'Controlar o Clima'],
  // 5º Círculo (12)
  [5, 'abj', 'Aura Divina'],
  [5, 'abj', 'Invulnerabilidade'],
  [5, 'abj', 'Lágrimas de Wynna'],
  [5, 'adv', 'Projetar Consciência'],
  [5, 'con', 'Buraco Negro'],
  [5, 'con', 'Intervenção Divina'],
  [5, 'enc', 'Palavra Primordial'],
  [5, 'evo', 'Fúria do Panteão'],
  [5, 'evo', 'Segunda Chance'],
  [5, 'nec', 'Reanimação Impura'],
  [5, 'nec', 'Roubar a Alma'],
  [5, 'nec', 'Toque da Morte']
];

// Fallback explícito para ícones não verificados no sistema (ex.: Criar Elementos usa SVG externo no índice)
const ICON_OVERRIDES = {
  'criar elementos': 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp'
};

const TIPO_MAP = {
  arcana: 'arc',
  divina: 'div',
  universal: 'uni'
};

const RE_HEADER = /(?:^|\n)[ \t]*(Universal|Arcana|Divina)[ \t]+([1-5])[ \t]*\(([^)]+)\)[ \t]*(?:\n|$)/gi;
const RE_FIELD_KEY = /(?:^|[;.])\s*(Execu[çc][ãa]o|Alcance|Alvo\s+ou\s+[Áá]rea|Alvos?|Área|Area|Efeito|Dura[çc][ãa]o|Resist[êe]ncia)\s*:\s*/gi;

function buildOfficialCatalog() {
  const catalog = new Map();
  for (const [circulo, escola, name] of OFFICIAL_ARCANA) {
    const key = normalizeSpellName(name);
    catalog.set(key, { name, circulo, escola, tipo: 'arc' });
  }
  for (const [circulo, escola, name] of OFFICIAL_DIVINA) {
    const key = normalizeSpellName(name);
    const prev = catalog.get(key);
    if (prev) {
      if (prev.circulo !== circulo || prev.escola !== escola) {
        throw new Error(`Divergência Arcana/Divina em "${name}": (${prev.circulo}, ${prev.escola}) vs (${circulo}, ${escola})`);
      }
      prev.tipo = 'uni';
    } else {
      catalog.set(key, { name, circulo, escola, tipo: 'div' });
    }
  }
  return catalog;
}

function buildPageStream(startPdfPage, endPdfPage) {
  const parts = [];
  for (let p = startPdfPage; p <= endPdfPage; p++) {
    const raw = getPageText(p);
    if (!raw) continue;
    const lines = String(raw)
      .replace(/\u00ad/g, '')
      .replace(/\r\n?/g, '\n')
      .split('\n');
    const clean = lines.filter((line, idx) => {
      const s = line.trim();
      if (!s) return false;
      if (/Felipe Sim[õo]es de Almeida/i.test(s) || /simoesfsa@gmail\.com/i.test(s)) return false;
      if (/^\d{1,3}$/.test(s)) return false;
      const onEdge = idx <= 2 || idx >= lines.length - 3;
      if (onEdge && /^(Capítulo Quatro|Magia|Descrição das magias)$/i.test(s)) return false;
      if (s === 'Descrição das magias') return false;
      return true;
    });
    parts.push(`<<<PG:${p}>>>\n${clean.join('\n')}`);
  }

  // Junta hifenizações entre quebras de linha e entre páginas preservando o marcador de página
  const joined = parts
    .join('\n')
    .replace(/([A-Za-zÀ-ÿ])-[ \t]*\n<<<PG:(\d+)>>>\n[ \t]*([a-zà-ÿ])/g, '$1$3\n<<<PG:$2>>>')
    .replace(/([A-Za-zÀ-ÿ])-[ \t]*\n[ \t]*([a-zà-ÿ])/g, '$1$2');

  const offsets = [];
  let removed = 0;
  const reMark = /<<<PG:(\d+)>>>\n?/g;
  let m;
  while ((m = reMark.exec(joined)) !== null) {
    offsets.push({ offset: m.index - removed, page: Number(m[1]) });
    removed += m[0].length;
  }
  const text = joined.replace(reMark, '');
  return { text, offsets };
}

function pageAtOffset(offsets, pos) {
  let page = SPELL_PDF_START;
  for (const entry of offsets) {
    if (entry.offset <= pos) page = entry.page;
    else break;
  }
  return page;
}

function resolveOfficialTitle(linesBefore, catalog, headerInfo) {
  const maxLines = Math.min(4, linesBefore.length);
  for (let n = maxLines; n >= 1; n--) {
    const candidate = linesBefore
      .slice(-n)
      .map((l) => l.trim())
      .join(' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    const key = normalizeSpellName(candidate);
    const official = catalog.get(key);
    if (official) {
      if (
        official.circulo === headerInfo.circulo &&
        official.escola === headerInfo.escola &&
        official.tipo === headerInfo.tipo
      ) {
        return { official, titleLineCount: n, matchedText: candidate };
      }
    }
  }
  return null;
}

/**
 * Separa o bloco de cabeçalho de parâmetros (`Execução: ...; ...; Duração: ...[; Resistência: ...].`)
 * do restante da descrição da magia, sem cortar antes de `Resistência:`.
 */
function splitParamsAndBody(rawSlice) {
  // Procura o final real do bloco de parâmetros: última chave conhecida seguida de valor até `.`
  const joined = rawSlice.replace(/\r?\n/g, ' ').replace(/\s{2,}/g, ' ').trim();
  const keyMatches = [];
  let m;
  const re = new RegExp(RE_FIELD_KEY.source, 'gi');
  while ((m = re.exec(joined)) !== null) {
    // Limita busca de chaves ao bloco inicial de parâmetros (evita falsos positivos no corpo)
    if (m.index > 360) break;
    // Se já vimos Duração/Resistência e há um ponto antes desta chave, só aceita se for Resistência:
    if (keyMatches.length > 0 && !/^[;.]/.test(m[0].trimStart())) {
      const between = joined.slice(keyMatches[keyMatches.length - 1].end, m.index);
      if (/\./.test(between)) break;
    }
    if (keyMatches.length > 0 && m[0].trimStart().startsWith('.') && !/^resist/i.test(m[1])) {
      break;
    }
    keyMatches.push({
      rawKey: m[1],
      start: m.index,
      end: m.index + m[0].length
    });
  }

  if (keyMatches.length === 0) {
    return { params: {}, body: rawSlice.trim() };
  }

  // Encontra o ponto final após a última chave do bloco de parâmetros
  const last = keyMatches[keyMatches.length - 1];
  let endDot = joined.indexOf('.', last.end);
  if (endDot === -1) endDot = Math.min(joined.length, last.end + 120);
  // Segurança contra parênteses contendo ponto ou ausência de ponto
  const paramStr = joined.slice(keyMatches[0].start, endDot + 1).trim();

  const params = {};
  for (let i = 0; i < keyMatches.length; i++) {
    const cur = keyMatches[i];
    const nextStart = i + 1 < keyMatches.length ? keyMatches[i + 1].start : endDot;
    const rawVal = joined
      .slice(cur.end, nextStart)
      .replace(/[;.\s]+$/, '')
      .trim();
    const kNorm = normalizeSpellName(cur.rawKey);
    if (kNorm.startsWith('execu')) params.execucao = rawVal;
    else if (kNorm === 'alcance') params.alcance = rawVal;
    else if (kNorm === 'alvo ou area') {
      params.alvo = rawVal;
      params.area = rawVal;
    }
    else if (kNorm === 'alvo' || kNorm === 'alvos') params.alvo = rawVal;
    else if (kNorm === 'area') params.area = rawVal;
    else if (kNorm === 'efeito') params.efeito = rawVal;
    else if (kNorm.startsWith('dura')) params.duracao = rawVal;
    else if (kNorm.startsWith('resist')) params.resistencia = rawVal;
  }

  // Encontra onde o bloco de parâmetros termina no texto original (preservando quebras de parágrafo)
  // Procura as últimas palavras de paramStr antes do ponto
  const bodyAfter = joined.slice(endDot + 1).trim();
  // Tenta localizar no rawSlice preservando linhas para melhor formatação de parágrafos
  const tailToken = paramStr.slice(Math.max(0, paramStr.length - 18)).replace(/\s+/g, '\\s+').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let bodyRaw = bodyAfter;
  try {
    const tailMatch = new RegExp(tailToken).exec(rawSlice);
    if (tailMatch) {
      bodyRaw = rawSlice.slice(tailMatch.index + tailMatch[0].length).trim();
    }
  } catch {
    bodyRaw = bodyAfter;
  }

  return { params, body: bodyRaw, paramStr };
}

function normalizeTextNoCd(text) {
  return String(text || '')
    .replace(/\u00ad/g, '')
    .replace(/\bCD\s+(\d+)\b/gi, 'dificuldade $1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function mapExecucaoValue(raw) {
  const s = normalizeSpellName(raw || '');
  if (/livre/.test(s)) return 'free';
  if (/rea/.test(s)) return 'reaction';
  if (/movimento/.test(s)) return 'move';
  if (/completa/.test(s)) return 'full';
  if (/padr/.test(s)) return 'action';
  return 'action';
}

function mapAlcanceValue(raw) {
  const s = normalizeSpellName(raw || '');
  if (/pessoal/.test(s)) return 'self';
  if (/toque/.test(s)) return 'touch';
  if (/curto/.test(s)) return 'short';
  if (/medio/.test(s)) return 'medium';
  if (/longo/.test(s)) return 'long';
  if (/ilimitado/.test(s)) return 'any';
  if (/^\d+\s*km\b/.test(s)) return 'km';
  if (/^\d+\s*m\b/.test(s)) return 'm';
  return 'spec';
}

function mapDuracaoValue(raw) {
  const clean = normalizeTextNoCd(raw || '');
  const s = normalizeSpellName(clean);
  if (/^instantane/.test(s)) return { value: 0, units: 'inst', special: '' };
  if (s === 'cena') return { value: 0, units: 'scene', special: '' };
  if (s === 'sustentada') return { value: 0, units: 'sust', special: '' };
  if (s === 'permanente') return { value: 0, units: 'perm', special: '' };

  // Durações compostas ou especiais (ex.: "1d4 rodadas", "1 dia ou até ser descarregada", "veja texto")
  if (/veja texto|descarregad|\d+d\d+|ou ate|ou até/.test(s)) {
    let units = 'special';
    if (/rodada/.test(s)) units = 'round';
    else if (/turno/.test(s)) units = 'turn';
    else if (/minuto/.test(s)) units = 'minute';
    else if (/hora/.test(s)) units = 'hour';
    else if (/dia/.test(s)) units = 'day';
    else if (/cena/.test(s)) units = 'scene';
    else if (/sustentad/.test(s)) units = 'sust';
    const numMatch = clean.match(/^(\d+)\b(?!d)/i);
    return { value: numMatch ? Number(numMatch[1]) : 0, units, special: clean };
  }

  const m = s.match(/^(\d+)\s*(rodada|turno|minuto|hora|dia|semana|mes|ano)/);
  if (m) {
    const unitMap = {
      rodada: 'round',
      turno: 'turn',
      minuto: 'minute',
      hora: 'hour',
      dia: 'day',
      semana: 'special',
      mes: 'special',
      ano: 'special'
    };
    const units = unitMap[m[2]] || 'special';
    return { value: Number(m[1]), units, special: units === 'special' ? clean : '' };
  }

  if (/cena/.test(s)) return { value: 0, units: 'scene', special: clean };
  if (/sustentad/.test(s)) return { value: 0, units: 'sust', special: clean };
  if (/permanente/.test(s)) return { value: 0, units: 'perm', special: clean };
  return { value: 0, units: 'special', special: clean };
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatBodyToHtmlAndAprimoramentos(rawBody) {
  const flat = normalizeTextNoCd(String(rawBody || '').replace(/\r?\n/g, ' '));
  // Extrai aprimoramentos estruturados (`Truque:` e `+N PM:`)
  const rawApr = extrairAprimoramentos(flat);
  const aprimoramentos = rawApr.map((ap) => ({
    custo: ap.custo,
    rotulo: ap.rotulo,
    descricao: normalizeTextNoCd(ap.descricao)
  }));

  // Localiza início do primeiro aprimoramento ou "Custo adicional:" para separar descrição base
  const reEnhStart = /(?:^|\s)(Truque|\+\s*\d+\s*PM)\s*(?:\([^)]*\))?\s*:\s*/i;
  const enhMatch = reEnhStart.exec(flat);
  let baseText = enhMatch ? flat.slice(0, enhMatch.index).trim() : flat;

  // Destaca "Custo adicional:" se existir na base
  const custoAdicRe = /\s*(Custo adicional:\s*[^.]+\.)/i;
  let custoAdicText = '';
  const custoMatch = custoAdicRe.exec(baseText);
  if (custoMatch) {
    custoAdicText = custoMatch[1].trim();
    baseText = baseText.replace(custoAdicRe, ' ').trim();
  }

  const paragraphs = [];
  if (baseText) {
    // Divide subtítulos em negrito conhecidos dentro de magias longas (ex.: "dificuldade 20.")
    const subParts = baseText.split(/\s+(?=(?:dificuldade\s+\d+\.|Exemplos?:|Opção\s+\d))/i);
    for (const part of subParts) {
      const t = part.trim();
      if (t) paragraphs.push(`<p>${escapeHtml(t)}</p>`);
    }
  }
  if (custoAdicText) {
    paragraphs.push(`<p><strong>Custo adicional:</strong> ${escapeHtml(custoAdicText.replace(/^Custo adicional:\s*/i, ''))}</p>`);
  }
  for (const ap of aprimoramentos) {
    paragraphs.push(`<p><strong>${escapeHtml(ap.rotulo)}:</strong> ${escapeHtml(ap.descricao)}</p>`);
  }

  return {
    descriptionHtml: paragraphs.join(''),
    aprimoramentos
  };
}

function resolveSpellIcon(officialName, canon) {
  const key = normalizeSpellName(officialName);
  if (ICON_OVERRIDES[key] && isVerifiedIconPath(ICON_OVERRIDES[key])) {
    return ICON_OVERRIDES[key];
  }
  if (canon?.img && isVerifiedIconPath(canon.img)) {
    return canon.img;
  }
  return safeIcon(ICONS.svgPotion, ICONS.svgPotion);
}

const ONUSE_DISABLE_DEFAULT = new Set([
  'Conjurar Elemental::Elemental do Fogo Fortão',
  'Animar Objetos::Assassino Iniciante',
  'Animar Objetos::Combatente Iniciante',
  'Animar Objetos::Combatente Veterano',
  'Animar Objetos::Fortão Veterano',
  'Animar Objetos::Fortão Mestre'
]);

const ONUSE_EMPTY_CHANGES_PATCH = [
  ['Pele de Pedra', /duração permanente/i, [{ key: 'duracao', mode: 5, value: 'permanente', priority: 0 }]],
  ['Círculo da Justiça', /duração para permanente/i, [{ key: 'duracao', mode: 5, value: 'permanente', priority: 0 }]],
  ['Controlar o Clima', /raio da área para 3km/i, [{ key: 'area', mode: 5, value: 'raio de 3km', priority: 0 }, { key: 'duracao', mode: 5, value: '1d4 dias', priority: 0 }]],
  ['Toque Chocante', /resistências? para nenhum/i, [{ key: 'resistencia', mode: 5, value: 'nenhuma', priority: 0 }]],
  ['Infligir Ferimentos', /resistências? para nenhum/i, [{ key: 'resistencia', mode: 5, value: 'nenhuma', priority: 0 }]],
  ['Toque Vampírico', /resistências? para nenhum/i, [{ key: 'resistencia', mode: 5, value: 'nenhuma', priority: 0 }]],
  ['Sono', /muda o alvo para criatura/i, [{ key: 'alvo', mode: 5, value: 'criatura', priority: 0 }]],
  ['Amedrontar', /muda o alvo para 1 criatura/i, [{ key: 'alvo', mode: 5, value: '1 criatura', priority: 0 }]],
  ['Amedrontar', /ficam apavorados/i, [{ key: 'condicao', mode: 0, value: 'apavorado', priority: 0 }]],
  ['Físico Divino', /alcance para curto e o alvo para criaturas escolhidas/i, [{ key: 'alcance', mode: 5, value: 'curto', priority: 0 }, { key: 'alvo', mode: 5, value: 'criaturas escolhidas', priority: 0 }]],
  ['Físico Divino', /\+4 nos três atributos físicos/i, [{ key: 'system.atributos.for.bonus', mode: 2, value: '4', priority: 0 }, { key: 'system.atributos.des.bonus', mode: 2, value: '4', priority: 0 }, { key: 'system.atributos.con.bonus', mode: 2, value: '4', priority: 0 }]],
  ['Mente Divina', /\+2 nos três atributos mentais/i, [{ key: 'system.atributos.int.bonus', mode: 2, value: '2', priority: 0 }, { key: 'system.atributos.sab.bonus', mode: 2, value: '2', priority: 0 }, { key: 'system.atributos.car.bonus', mode: 2, value: '2', priority: 0 }]],
  ['Mente Divina', /\+4 nos três atributos mentais/i, [{ key: 'system.atributos.int.bonus', mode: 2, value: '4', priority: 0 }, { key: 'system.atributos.sab.bonus', mode: 2, value: '4', priority: 0 }, { key: 'system.atributos.car.bonus', mode: 2, value: '4', priority: 0 }]],
  ['Orientação', /muda o alvo para criaturas escolhidas/i, [{ key: 'alvo', mode: 5, value: 'criaturas escolhidas', priority: 0 }]],
  ['Orientação', /muda a duração para cena/i, [{ key: 'duracao', mode: 5, value: 'cena', priority: 0 }]],
  ['Runa de Proteção', /alcance para "pessoal"/i, [{ key: 'alcance', mode: 5, value: 'pessoal', priority: 0 }, { key: 'alvo', mode: 5, value: 'você', priority: 0 }]],
  ['Raio Solar', /ficam cegas/i, [{ key: 'condicao', mode: 0, value: 'cego', priority: 0 }]],
  ['Queda Suave', /categoria de tamanho do alvo em uma/i, [{ key: 'system.tracos.tamanho', mode: 0, value: '1', priority: 0 }]],
  ['Tentáculos de Trevas', /raio da área em \+3m/i, [{ key: 'area', mode: 2, value: '3m', priority: 0 }]],
  ['Luz', /área iluminada em \+3m/i, [{ key: 'area', mode: 2, value: '3m', priority: 0 }]],
  ['Escuridão', /área da escuridão em \+1,5m/i, [{ key: 'area', mode: 2, value: '1,5m', priority: 0 }]],
  ['Ilusão Lacerante', /cubo de 90m/i, [{ key: 'area', mode: 5, value: 'cubo de 90m', priority: 0 }]],
  ['Marca da Obediência', /3d6 pontos de dano psíquico/i, [{ key: 'dano:psiquico', mode: 0, value: '3d6', priority: 0 }]],
  ['Muralha Elemental', /dano por atravessar a muralha em \+2d6/i, [{ key: 'dano', mode: 0, value: '2d6', priority: 0 }]],
  ['Arma Espiritual', /dano causado pela arma em \+1d6/i, [{ key: 'dano', mode: 0, value: '1d6', priority: 0 }]],
  ['Amarras Etéreas', /1d8\+1 pontos de dano de essência/i, [{ key: 'dano:essencia', mode: 0, value: '1d8+1', priority: 0 }]],
  ['Leque Cromático', /ficam vulneráveis/i, [{ key: 'condicao', mode: 0, value: 'vulneravel', priority: 0 }]],
  ['Controlar Plantas', /ficam imóveis/i, [{ key: 'condicao', mode: 0, value: 'imovel', priority: 0 }]],
  ['Teia', /ficam imóveis/i, [{ key: 'condicao', mode: 0, value: 'imovel', priority: 0 }]],
  ['Névoa', /fica enjoada/i, [{ key: 'condicao', mode: 0, value: 'enjoado', priority: 0 }]],
  ['Enxame Rubro de Ichabod', /fica agarrada/i, [{ key: 'condicao', mode: 0, value: 'agarrado', priority: 0 }]]
];

function sanitizeEffects(spellName, rawEffects, fallbackImg, validIcons) {
  const seenNames = new Map();
  const out = [];
  for (const ef of rawEffects || []) {
    let efName = normalizeTextNoCd(ef.name || 'Aprimoramento');
    const isOnUse = ef.flags?.tormenta20?.onuse === true;

    // Remove efeito base morto (todos os bônus zerados) de Alterar Destino
    if (
      spellName === 'Alterar Destino' &&
      !isOnUse &&
      Array.isArray(ef.changes) &&
      ef.changes.length > 0 &&
      ef.changes.every((c) => String(c.value) === '0')
    ) {
      continue;
    }

    const count = seenNames.get(efName) || 0;
    seenNames.set(efName, count + 1);
    if (count > 0) {
      efName = `${efName} (${count + 1})`;
    }
    const efDesc = normalizeTextNoCd(ef.description || '') || (isOnUse ? efName : '');
    const efImg = validIcons.has(ef.img) ? ef.img : fallbackImg;

    // Normaliza changes conhecidos com typo, valor vazio ou placeholder zero
    let changes = (ef.changes || []).map((c) => {
      const nc = { ...c };
      if (nc.key === 'system.attibutes.movement.walk') {
        nc.key = 'system.attributes.movement.walk.base';
      }
      if (nc.key === 'resistência') {
        nc.key = 'resistencia';
      }
      if (spellName === 'Armadura Arcana' && isOnUse && nc.key === 'system.attributes.defesa.bonus' && String(nc.value) === '0' && /fornece \+5 na Defesa/i.test(efName)) {
        nc.value = '5';
      }
      if (spellName === 'Armamento da Natureza' && isOnUse && nc.key === 'execucao' && String(nc.value).trim() === '' && /ação de movimento/i.test(efName)) {
        nc.value = 'movimento';
      }
      if (spellName === 'Transmutar Objetos' && isOnUse && nc.key === 'duracao' && nc.value === 'in' && /instantânea/i.test(efName)) {
        nc.value = 'instantânea';
      }
      if (spellName === 'Escudo da Fé' && isOnUse && nc.key === 'execucao' && nc.value === 'ação padrão') {
        nc.value = 'padrão';
      }
      return nc;
    });

    // Preenche changes determinísticos ausentes em aprimoramentos mecânicos
    if (isOnUse && changes.length === 0) {
      for (const [sp, rx, patch] of ONUSE_EMPTY_CHANGES_PATCH) {
        if (spellName === sp && rx.test(efName)) {
          changes = patch.map((c) => ({ ...c }));
          break;
        }
      }
    }

    // Padroniza flags.tormenta20.custo="0" em onuse sem custo (Truques + Alterar Destino)
    const flags = ef.flags ? JSON.parse(JSON.stringify(ef.flags)) : undefined;
    if (isOnUse && flags?.tormenta20) {
      const cVal = flags.tormenta20.custo;
      if (cVal === null || cVal === undefined || String(cVal).trim() === '') {
        flags.tormenta20.custo = '0';
      }
    }

    // Padroniza disabled=true em variantes mutuamente exclusivas de onuse
    let disabled = ef.disabled;
    if (isOnUse && ONUSE_DISABLE_DEFAULT.has(`${spellName}::${efName}`)) {
      disabled = true;
    }

    out.push({
      ...ef,
      name: efName,
      description: efDesc,
      img: efImg,
      type: 'base',
      changes,
      disabled,
      ...(flags ? { flags } : {})
    });
  }
  return out;
}

function parseAllSpells() {
  const validIconsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8'));
  const validIcons = new Set(Array.isArray(validIconsRaw) ? validIconsRaw : Object.keys(validIconsRaw));
  const catalog = buildOfficialCatalog();
  const { text, offsets } = buildPageStream(SPELL_PDF_START, SPELL_PDF_END);

  const headers = [];
  let m;
  const reHdr = new RegExp(RE_HEADER.source, 'gi');
  while ((m = reHdr.exec(text)) !== null) {
    const tipo = TIPO_MAP[m[1].toLowerCase()];
    const circulo = Number(m[2]);
    const escolaNorm = normalizeSpellName(m[3].split(/[,/]/)[0]);
    const escola = ESCOLAS[escolaNorm];
    if (!tipo || !escola) {
      throw new Error(`Cabeçalho de magia inválido no PDF: "${m[0].trim()}"`);
    }
    const beforeLines = text.slice(0, m.index).split('\n').filter((l) => l.trim().length > 0);
    const resolved = resolveOfficialTitle(beforeLines, catalog, { tipo, circulo, escola });
    if (!resolved) {
      const tail = beforeLines.slice(-4).join(' | ');
      throw new Error(`Magia não encontrada na lista oficial (pp. 180–183): "${tail}" -> "${m[0].trim()}"`);
    }
    headers.push({
      matchIndex: m.index,
      matchEnd: m.index + m[0].length,
      pdfPage: pageAtOffset(offsets, m.index),
      official: resolved.official,
      titleLineCount: resolved.titleLineCount
    });
  }

  const entries = [];
  const parsedKeys = new Set();

  for (let i = 0; i < headers.length; i++) {
    const cur = headers[i];
    const key = normalizeSpellName(cur.official.name);
    if (parsedKeys.has(key)) {
      throw new Error(`Magia duplicada no Capítulo 4: "${cur.official.name}" (PDF p. ${cur.pdfPage})`);
    }
    parsedKeys.add(key);

    const next = headers[i + 1] || null;
    let rawSlice = next ? text.slice(cur.matchEnd, next.matchIndex) : text.slice(cur.matchEnd);
    if (next) {
      const lines = rawSlice.split('\n');
      let removed = 0;
      while (lines.length && removed < next.titleLineCount) {
        if (lines.pop().trim().length > 0) removed++;
      }
      rawSlice = lines.join('\n');
    }

    const { params, body } = splitParamsAndBody(rawSlice);
    if (!params.execucao || !params.alcance || !params.duracao) {
      throw new Error(
        `Parâmetros incompletos em "${cur.official.name}" (PDF p. ${cur.pdfPage}): ${JSON.stringify(params)}`
      );
    }

    const { descriptionHtml, aprimoramentos } = formatBodyToHtmlAndAprimoramentos(body);
    const canon = findSpell(cur.official.name);
    const img = resolveSpellIcon(cur.official.name, canon);
    const printedPage = cur.pdfPage - PDF_PAGE_OFFSET;

    const RES_OVERRIDES = {
      'Missão Divina': 'Vontade anula (veja texto)',
      'Despedaçar': 'Fortitude parcial ou Reflexos anula',
      'Crânio Voador de Vladislav': 'Fortitude reduz à metade'
    };
    const ROLL_OVERRIDES = {
      'Conjurar Monstro': [{ name: 'Ataque do monstro', key: 'dano0', type: 'dano', adaptavel: '', parts: [['2d4+2', 'corte', '']] }],
      'Transmutar Objetos': [{ name: 'Cura / Efeito', key: 'dano0', type: 'dano', adaptavel: '', parts: [['2d8', 'cura', '']] }],
      'Arma Mágica': [{ name: 'Dano elemental (aprimoramento)', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'fogo', '']] }],
      'Névoa': [{ name: 'Dano ácido (aprimoramento)', key: 'dano0', type: 'dano', adaptavel: '', parts: [['2d4', 'acido', '']] }],
      'Amarras Etéreas': [{ name: 'Choque de energia', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d8+1', 'essencia', '']] }],
      'Controlar Madeira': [{ name: 'Dano (espinhos)', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'corte', '']] }],
      'Marca da Obediência': [{ name: 'Dano psíquico', key: 'dano0', type: 'dano', adaptavel: '', parts: [['3d6', 'psiquico', '']] }],
      'Muralha Elemental': [{ name: 'Dano elemental', key: 'dano0', type: 'dano', adaptavel: '', parts: [['2d6', 'fogo', '']] }],
      'Telecinesia': [{ name: 'Arremesso violento', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'impacto', '']] }],
      'Controlar Terra': [{ name: 'Desabamento', key: 'dano0', type: 'dano', adaptavel: '', parts: [['10d6', 'impacto', '']] }],
      'Viagem Arbórea': [{ name: 'Destruição da árvore', key: 'dano0', type: 'dano', adaptavel: '', parts: [['10d6', 'impacto', '']] }],
      'Controlar a Gravidade': [{ name: 'Queda', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'impacto', '']] }],
      'Forma Etérea': [{ name: 'Expulsão planar', key: 'dano0', type: 'dano', adaptavel: '', parts: [['1d6', 'impacto', '']] }],
      'Manto do Cruzado': [{ name: 'Cura de aliados', key: 'dano0', type: 'dano', adaptavel: '', parts: [['2d8', 'cura', '']] }],
      'Terremoto': [{ name: 'Desabamento', key: 'dano0', type: 'dano', adaptavel: '', parts: [['12d6', 'impacto', '']] }],
      'Muralha de Ossos': [{ name: 'Dano de corte', key: 'dano0', type: 'dano', adaptavel: '', parts: [['4d8', 'corte', '']] }]
    };
    const resistenciaTxt = RES_OVERRIDES[cur.official.name] || normalizeTextNoCd(params.resistencia || '');
    const rolls = Array.isArray(canon?.rolls) && canon.rolls.length > 0
      ? canon.rolls
      : (ROLL_OVERRIDES[cur.official.name] || []);

    const item = buildSpellItem({
      name: cur.official.name,
      img,
      description: descriptionHtml,
      circulo: cur.official.circulo,
      tipo: cur.official.tipo,
      escola: cur.official.escola,
      execucao: mapExecucaoValue(params.execucao),
      alcance: mapAlcanceValue(params.alcance),
      alvo: normalizeTextNoCd(params.alvo || ''),
      area: normalizeTextNoCd(params.area || ''),
      efeito: normalizeTextNoCd(params.efeito || ''),
      duracao: mapDuracaoValue(params.duracao),
      resistencia: resistenciaTxt,
      aprimoramentos,
      rolls,
      source: `${FONTE_LABEL}, p. ${printedPage}`
    });

    // Regra v3 estrita: chatFlavor sempre vazio em magias standalone
    item.system.chatFlavor = '';

    // Move ActiveEffects canônicos (onuse/aprimoramentos) para `entry.effects` (sem efeitos inline)
    const effects = sanitizeEffects(cur.official.name, item.effects, img, validIcons);
    item.effects = [];

    entries.push({ item, effects });
  }

  // Valida cobertura 100% contra a lista oficial combinada (198 magias)
  const missing = [];
  for (const [k, off] of catalog.entries()) {
    if (!parsedKeys.has(k)) missing.push(off.name);
  }
  if (missing.length > 0) {
    throw new Error(`Magias faltando em relação às listas oficiais (pp. 180–183): ${missing.join(', ')}`);
  }

  // Ordenação estável por círculo, tipo e nome
  const tipoOrder = { arc: 0, div: 1, uni: 2 };
  entries.sort((a, b) => {
    const ca = a.item.system.circulo;
    const cb = b.item.system.circulo;
    if (ca !== cb) return ca - cb;
    const ta = tipoOrder[a.item.system.tipo] ?? 9;
    const tb = tipoOrder[b.item.system.tipo] ?? 9;
    if (ta !== tb) return ta - tb;
    return a.item.name.localeCompare(b.item.name, 'pt-BR');
  });

  return entries;
}

let _cached = null;
function buildMagias() {
  if (!_cached) _cached = parseAllSpells();
  return _cached;
}

function verifyEntries(entries) {
  const validIconsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'valid-system-icons.json'), 'utf8'));
  const validIcons = new Set(Array.isArray(validIconsRaw) ? validIconsRaw : Object.keys(validIconsRaw));

  const seen = new Set();
  const errors = [];
  const byCircle = {};
  const byTipo = { arc: 0, div: 0, uni: 0 };
  const byCircleTipo = {};
  const byEscola = {};
  let withRolls = 0;
  let withEffects = 0;
  let withRes = 0;
  let withApr = 0;
  let totalEffects = 0;

  for (const { item, effects } of entries) {
    const s = item.system;
    const key = `${item.type}::${item.name}`;
    if (seen.has(key)) errors.push(`Duplicata: ${key}`);
    seen.add(key);

    if (![1, 2, 3, 4, 5].includes(s.circulo)) errors.push(`Círculo inválido em ${item.name}: ${s.circulo}`);
    if (!['arc', 'div', 'uni'].includes(s.tipo)) errors.push(`Tipo inválido em ${item.name}: ${s.tipo}`);
    if (!['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(s.escola)) errors.push(`Escola inválida em ${item.name}: ${s.escola}`);
    if (s.chatFlavor !== '') errors.push(`chatFlavor não vazio em ${item.name}`);
    if (!validIcons.has(item.img)) errors.push(`Ícone fora de valid-system-icons.json em ${item.name}: ${item.img}`);
    if (!Array.isArray(item.effects) || item.effects.length !== 0) errors.push(`item.effects deve ser [] antes do writer em ${item.name}`);

    const textCheck = `${s.resistencia?.txt || ''} ${s.description?.value || ''}`;
    if (/\bCD\s*\d+/i.test(textCheck)) errors.push(`CD numérica encontrada em ${item.name}: ${textCheck.match(/\bCD\s*\d+/gi)}`);
    for (const ap of s.aprimoramentos || []) {
      if (/\bCD\s*\d+/i.test(ap.descricao || '')) errors.push(`CD numérica em aprimoramento de ${item.name}`);
    }

    const effSeen = new Set();
    for (const ef of effects || []) {
      totalEffects++;
      if (ef.type !== 'base') errors.push(`Effect type != base em ${item.name}: ${ef.name}`);
      if (!/^[a-zA-Z0-9]{16}$/.test(ef._id || '')) errors.push(`Effect _id inválido em ${item.name}: ${ef._id}`);
      if (effSeen.has(ef.name)) errors.push(`Effect name duplicado em ${item.name}: ${ef.name}`);
      effSeen.add(ef.name);
      if (!validIcons.has(ef.img)) errors.push(`Effect img fora de valid-system-icons.json em ${item.name}: ${ef.img}`);
      if (/\bCD\s*\d+/i.test(`${ef.name || ''} ${ef.description || ''}`)) {
        errors.push(`CD numérica em effect de ${item.name}: ${ef.name}`);
      }
    }

    byCircle[s.circulo] = (byCircle[s.circulo] || 0) + 1;
    byTipo[s.tipo] = (byTipo[s.tipo] || 0) + 1;
    const ct = `${s.circulo}º`;
    if (!byCircleTipo[ct]) byCircleTipo[ct] = { arc: 0, div: 0, uni: 0, total: 0 };
    byCircleTipo[ct][s.tipo]++;
    byCircleTipo[ct].total++;
    byEscola[s.escola] = (byEscola[s.escola] || 0) + 1;
    if ((s.rolls || []).length > 0) withRolls++;
    if ((effects || []).length > 0) withEffects++;
    if (s.resistencia?.txt) withRes++;
    if ((s.aprimoramentos || []).length > 0) withApr++;
  }

  return {
    total: entries.length,
    officialArcana: OFFICIAL_ARCANA.length,
    officialDivina: OFFICIAL_DIVINA.length,
    byTipo,
    byCircle,
    byCircleTipo,
    byEscola,
    withRolls,
    withEffects,
    totalEffects,
    withRes,
    withApr,
    errors
  };
}

if (require.main === module) {
  const entries = buildMagias();
  const report = verifyEntries(entries);
  console.log(JSON.stringify(report, null, 2));
  if (report.errors.length > 0) {
    process.exit(1);
  }
}

module.exports = buildMagias;
