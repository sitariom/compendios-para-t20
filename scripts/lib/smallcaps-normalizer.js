#!/usr/bin/env node
/**
 * Normalizador universal para PDFs com fonte small-caps sem espaços (ex.: Jambô Editora
 * em `Tormenta_20_JdA_Guia_de_NPCs.pdf`).
 *
 * Converte rótulos mistos/colados (`Defesa66`, `PontosDe vIDa2.400`, `corPoa corPo`,
 * `À DIstâncIa`, `for 0, Des 1` com travessão en-dash `–`, `(PaDrão, 1 Pm+)`) em texto
 * canônico PT-BR SEM quebrar palavras reais como `Vontade` (`Von tade`) ou `Defesas` (`Defesa s`).
 */

const RUNNING_HEADERS_RX = /\b(?:Lendas de Arton|Povo de Arton)\b/gi;

function normalizeSmallCaps(raw) {
  let s = String(raw || '');
  // Desfaz hifenização de quebra de linha
  s = s.replace(/-\s*\r?\n\s*/g, '');

  const rules = [
    [/\bInIcIatIva\b/gi, 'Iniciativa'],
    [/\bPerceP[çc][ãa]o\s*([+\-−–—]?\d)/gi, 'Percepção $1'],
    [/\bPerceP[çc][ãa]o\b/gi, 'Percepção'],
    [/\bDefesa\s*(\d)/gi, 'Defesa $1'],
    [/\b(?:fort|Fort)\s*([+\-−–—]\s*\d)/gi, 'Fort $1'],
    [/\b(?:ref|Ref)\s*([+\-−–—]\s*\d)/gi, 'Ref $1'],
    [/\b(?:von|Von)\s*([+\-−–—]\s*\d)/gi, 'Von $1'],
    [/\bPontos\s*De\s+vIDa\s*([\d.]+)/gi, 'Pontos de Vida $1'],
    [/\bPontosDe\s*vIDa\s*([\d.]+)/gi, 'Pontos de Vida $1'],
    [/\bPontos\s*de\s+Vida\s*([\d.]+)/gi, 'Pontos de Vida $1'],
    [/\bPontos\s*De\s+mana\s*(\d+)/gi, 'Pontos de Mana $1'],
    [/\bPontosDe\s*mana\s*(\d+)/gi, 'Pontos de Mana $1'],
    [/\bPontos\s*de\s+Mana\s*(\d+)/gi, 'Pontos de Mana $1'],
    [/\bDeslocamento\s*(\d)/gi, 'Deslocamento $1'],
    [/\bcorPo\s*a\s+corPo\s*/gi, 'Corpo a Corpo '],
    [/\bcorPoa\s*corPo\s*/gi, 'Corpo a Corpo '],
    [/(?:^|(?<=[\s.]))À\s*DIst[âa]ncIa\s*/gi, 'À Distância '],
    [/\bPer[íi]cIas\s*/gi, 'Perícias '],
    [/\bequIPamento\s*/gi, 'Equipamento '],
    [/\btesouro\s*/gi, 'Tesouro '],
    [/\bmagIas\s*(?=Como|Arcana|Divina|•)/gi, 'Magias '],
    [/\bParceIro\s*/gi, 'Parceiro '],
    [/\bfor\s*([+\-−–—]?\d+)\s*,\s*Des\s*([+\-−–—]?\d+)\s*,\s*con\s*([+\-−–—]?\d+)\s*,?\s*Int\s*([+\-−–—]?\d+)\s*,\s*sab\s*([+\-−–—]?\d+)\s*,\s*car\s*([+\-−–—]?\d+)/gi,
      'For $1, Des $2, Con $3, Int $4, Sab $5, Car $6'],
    [/\(\s*PaDr[ãa]o/gi, '(Padrão'],
    [/\(\s*movImento/gi, '(Movimento'],
    [/\(\s*lIvre/gi, '(Livre'],
    [/\(\s*comPleta/gi, '(Completa'],
    [/\(\s*rea[çc][ãa]o/gi, '(Reação'],
    [/(\d+)\s*Pm(\+?)\)/gi, '$1 PM$2)'],
    [/\+\s*(\d+)\s*Pm\b/gi, '+$1 PM'],
    [/\bND\s*s\b/gi, 'ND S'],
    [/\bND\s*s\+/gi, 'ND S+'],
    [/\bND\s*([–—-])(?=\s|$)/g, 'ND —']
  ];
  for (const [rx, rep] of rules) s = s.replace(rx, rep);

  // Corrige glifo PDF ". e " antes de cabeçalho
  s = s.replace(/([.!?])\s+e\s+(?=[A-ZÀ-Úa-zà-ú]{2,})/g, '$1 ');

  // Corrige cabeçalhos small-caps conhecidos (incluindo os colados encontrados na 2ª re-auditoria)
  const abFixes = [
    [/\bmagIa\s+aceleraDa\b/gi, 'Magia Acelerada'],
    [/\bmagIas\s+aceleraDas\b/gi, 'Magias Aceleradas'],
    [/\bmagIa\s+amPlIaDa\b/gi, 'Magia Ampliada'],
    [/\bmagIa\s+amPlIfIcaDa\b/gi, 'Magia Amplificada'],
    [/\bmagIa\s+DIscreta\b/gi, 'Magia Discreta'],
    [/\bPrece\s*De\s+combate\b/gi, 'Prece de Combate'],
    [/\bfluxo\s*De\s+mana\b/gi, 'Fluxo de Mana'],
    [/\bagarrar\s+aPrImoraDo\b/gi, 'Agarrar Aprimorado'],
    [/\bataque\s+furtIvo\b/gi, 'Ataque Furtivo'],
    [/\baura\s+aterraDora\b/gi, 'Aura Aterradora'],
    [/\bPunI[çc][ãa]o\s+DIvIna\b/gi, 'Punição Divina'],
    [/\bcanalIzar\s+energIa\s+PosItIva\b/gi, 'Canalizar Energia Positiva'],
    [/\bsoPro\s*\(/gi, 'Sopro ('],
    [/\bmeDo\s*De\s+altura\b/gi, 'Medo de Altura'],
    [/\bbloqueIo\s*com\s+escuDo\b/gi, 'Bloqueio com Escudo'],
    [/\bbloqueIo\s+DesarmaDo\b/gi, 'Bloqueio Desarmado'],
    [/\bInvestIDa\s+PesaDa\b/gi, 'Investida Pesada'],
    [/\bfarejar\s+traI[çc][ãa]o\b/gi, 'Farejar Traição'],
    [/\brajaDa\s+PrIsm[áa]tIca\b/gi, 'Rajada Prismática'],
    [/\bvIs[ãa]o\s+fe[ée]rIca\b/gi, 'Visão Feérica'],
    [/\braIo\s+arcano\b/gi, 'Raio Arcano'],
    [/\bcan[çc][ãa]o\s*Dos\s+mares\b/gi, 'Canção dos Mares'],
    [/\boPortunIsta\b/gi, 'Oportunista'],
    [/\bfInta\s+aPrImoraDa\b/gi, 'Finta Aprimorada'],
    [/\bl[íi]ngua\s+veloz\b/gi, 'Língua Veloz'],
    [/\bmestre\s*Da\s+escaPaDa\b/gi, 'Mestre da Escapada'],
    [/\bauD[áa]cIa\b/gi, 'Audácia'],
    [/\bquebrar\s+Pernas\b/gi, 'Quebrar Pernas'],
    [/\bassassInar\b/gi, 'Assassinar'],
    [/\bDesPrezo\b/gi, 'Desprezo'],
    [/\bemboscar\b/gi, 'Emboscar'],
    [/\bexPloraDor\b/gi, 'Explorador'],
    [/\bataque\s+corromPIDo\b/gi, 'Ataque Corrompido'],
    [/\bca[çc]aDor\s+rubro\b/gi, 'Caçador Rubro'],
    [/\bcorvo\s+fe[ée]rIco\b/gi, 'Corvo Feérico'],
    [/\bantecipar\s+PerIgo\b/gi, 'Antecipar Perigo'],
    [/\bgolPe\s+PunItIvo\b/gi, 'Golpe Punitivo'],
    [/\bforma\s*De\s+maDeIra\b/gi, 'Forma de Madeira'],
    [/\bfor[çc]a\s*Da\s+natureza\b/gi, 'Força da Natureza'],
    [/\bsenhora\s*Do\s+frIo\b/gi, 'Senhora do Frio'],
    [/\bescamas\s+refletoras\b/gi, 'Escamas Refletoras'],
    [/\bromPer\s*os\s+grIlh[õo]es\b/gi, 'Romper os Grilhões'],
    [/\bsacrIf[íi]cIo\s+fan[áa]tIco\b/gi, 'Sacrifício Fanático'],
    [/\bserPentes\s+Drac[ôo]nIcas\b/gi, 'Serpentes Dracônicas'],
    [/\bPresen[çc]a\s+arIstocr[áa]tIca\b/gi, 'Presença Aristocrática'],
    [/\bsoberana\s+majestosa\b/gi, 'Soberana Majestosa'],
    [/\bIrm[ãa]os\s+maIs\s+novos\b/gi, 'Irmãos Mais Novos'],
    [/\bchamar\s+emPregaDos\b/gi, 'Chamar Empregados'],
    [/\bl[íi]ngua\s*Dos\s+tolos\b/gi, 'Língua dos Tolos'],
    [/\btuDo\s*que\s+voc[êe]\s+PrecIsa\b/gi, 'Tudo que Você Precisa'],
    [/\bmIl\s+olhos\b/gi, 'Mil Olhos'],
    [/\bvontaDe\s*De\s+ferren\b/gi, 'Vontade de Ferren'],
    [/\bklunc\s+maIs\s+klunc\b/gi, 'Klunc Mais Klunc'],
    [/\bklunc\s+n[ãa]o\s+morre\b/gi, 'Klunc Não Morre'],
    [/\bklunc\s+quebra\b/gi, 'Klunc Quebra'],
    [/\bklunk\s+quase\s+ogro\b/gi, 'Klunc Quase Ogro'],
    [/\bamIgo\s*De\s+klunc\b/gi, 'Amigo de Klunc'],
    [/\btruques\s+mercen[áa]rIos\b/gi, 'Truques Mercenários'],
    [/\baura\s+sagraDa\b/gi, 'Aura Sagrada'],
    [/\bsustentaDa\b/gi, 'sustentada'],
    [/\bDefesas?\s*s?\s*Do\s+temPlo\b/gi, 'Defesas do Templo'],
    [/\bDuro\s*De\s+Dar\s+Porra\s*Da\b/gi, 'Duro de Dar Porrada'],
    [/\bPorra\s*Da\s+avassalaDora\b/gi, 'Porrada Avassaladora'],
    [/\bDuro\s*De\s+enrolar(?=[A-ZÀ-Ú]|$|\s)/gi, 'Duro de Enrolar '],
    [/\bDuroDe\s*/g, 'Duro de '],
    [/\bDIstraIr\b/gi, 'Distrair'],
    [/\bsaborear\s*o\s+tormento\b/gi, 'Saborear o Tormento'],
    [/\bDesejos\s*(?=Se\s+Niala)/gi, 'Desejos '],
    [/\bItemDe\s*PoDer\s*(?=Nas)/gi, 'Item de Poder '],
    [/\bInje[çc][ãa]o\s+alqu[íi]mIca\s*(?=Presente)/gi, 'Injeção Alquímica '],
    [/[“"]De\s+P[ée],\s*PreguI[çc]oso![”"]/gi, '“De Pé, Preguiçoso!”'],
    [/\bengambelar\b/gi, 'Engambelar'],
    [/\bsaraIvaDa\b/gi, 'Saraivada'],
    [/\bmeu\s+cantInho\b/gi, 'Meu Cantinho'],
    [/\bDesconfIar\b/gi, 'Desconfiar'],
    [/\batroPelamento\b/gi, 'Atropelamento'],
    [/\bDIsfarce\s+m[íi]stIco\b/gi, 'Disfarce Místico'],
    [/\bDan[çc]a\s*Da\s+morte\b/gi, 'Dança da Morte'],
    [/\bsoPro\s+IrIDescente\b/gi, 'Sopro Iridescente'],
    [/\bProtetores\s+DuyshIDakk\b/gi, 'Protetores Duyshidakk'],
    [/\baPrIsIonar\b/gi, 'Aprisionar'],
    [/\brolamento\s+DefensIvo\b/gi, 'Rolamento Defensivo'],
    [/\boferta\s+Irrecus[áa]vel\b/gi, 'Oferta Irrecusável'],
    [/\bsolDaDos\s*Do\s+P[âa]ntano\b/gi, 'Soldados do Pântano'],
    [/\bservos\s*Do\s+Drag[ãa]o\b/gi, 'Servos do Dragão'],
    [/\bcrIar\s+toscos\b/gi, 'Criar Toscos'],
    [/\bfor[çc]a\s*Da\s+f[ée]\b/gi, 'Força da Fé'],
    [/\bDefesa\s+Dura\b/gi, 'Defesa Dura'],
    [/\bescuDo\s+energIzaDo\b/gi, 'Escudo Energizado'],
    [/\bcomanDar\s+orDens\b/gi, 'Comandar Ordens'],
    [/\bInsPIra[çc][ãa]o\b/gi, 'Inspiração'],
    [/\bVon\s+tade\b/g, 'Vontade'],
    [/\bDefesa\s+s\s+do\s+Templo\b/gi, 'Defesas do Templo']
  ];
  for (const [rx, rep] of abFixes) s = s.replace(rx, rep);

  // Separa rótulo colado SOMENTE quando seguido de dígito ou sinal +/-/– (NUNCA quebra Vontade / Defesas!)
  s = s.replace(/\b(Defesa|Fort|Ref|Von|Deslocamento|Pontos de Vida|Pontos de Mana)(?=[+\-−–—\d])/g, '$1 ');

  // Separa `Equipamento`, `Tesouro`, `Parceiro`, `Perícias`, `Magias` quando colados antes de letra maiúscula de início de valor
  s = s.replace(/\b(Perícias|Equipamento|Tesouro|Parceiro|Magias|Corpo a Corpo|À Distância)(?=[A-ZÀ-Ú])/g, '$1 ');

  s = s.replace(/\s{2,}/g, ' ');
  return s.trim();
}

/**
 * Detecta vazamentos residuais de fonte small-caps sem normalização em texto ou nomes de itens.
 * Case-sensitive de propósito: só dispara em casing misto corrompido (`aPrImoraDo`, `PaDrão`, `Von tade`),
 * nunca em palavras PT-BR legítimas (`Aprimorado`, `padrão`, `movimento`, `Vontade`).
 */
const SMALLCAPS_LEAK_RX = /\b(?:InIcIatIva|PerceP[çc][ãa]o|PontosDe|corPoa|DIst[âa]ncIa|Per[íi]cIas|equIPamento|ParceIro|PaDr[ãa]o|movImento|comPleta|lIvre|DuroDe|Defesa\s+s\s+do|Von\s+tade|saraIvaDa|exPloraDor|atroPelamento|DIsfarce|PrIsIonar|DuyshIDakk|aPrImoraDo)\b/;

function detectSmallCapsLeak(text) {
  const m = String(text || '').match(SMALLCAPS_LEAK_RX);
  return m ? m[0] : null;
}

/**
 * Limpa artefatos de cabeçalho corrido (`Povo de Arton`, `Lendas de Arton`) e texto redundante de `detalhes.movimento`.
 */
function stripRunningHeaders(text) {
  return String(text || '').replace(RUNNING_HEADERS_RX, '').replace(/\s{2,}/g, ' ').trim();
}

function titleCasePt(s) {
  const small = new Set(['a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'no', 'na', 'nos', 'nas', 'com', 'por', 'para', 'ao', 'à', 'às', 'aos', 'que', 'se']);
  return String(s || '')
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      const low = w.toLowerCase();
      if (i > 0 && small.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

module.exports = {
  normalizeSmallCaps,
  detectSmallCapsLeak,
  stripRunningHeaders,
  titleCasePt,
  SMALLCAPS_LEAK_RX,
  RUNNING_HEADERS_RX
};
