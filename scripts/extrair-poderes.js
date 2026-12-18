#!/usr/bin/env node
/**
 * Extrator de poderes formatados em lista com marcador (`• Nome. Descrição`) a partir das
 * extrações de texto (`extracao.json.gz`), gravando em packs `pub-*-poderes`.
 *
 * Regras de conformidade (`items-specification`):
 *   - Restrito a seções de poderes (`Poderes de ...`, `Poderes da distinção`, `Animais Totêmicos`,
 *     `Heranças...`), evitando listas de atributos, patamares, ofícios, manobras e ingredientes.
 *   - Nunca cria item `type: "poder"` colidindo com magia canônica (`isCanonicalSpell`).
 *   - Mantém `system.chatFlavor` vazio (""), sem citações ou flavor inventado.
 *   - Cita publicação e página de origem na descrição.
 *
 * Uso:
 *   node scripts/extrair-poderes.js --material PUB-LIVRO-BASICO           # dry-run
 *   node scripts/extrair-poderes.js --material PUB-LIVRO-BASICO --apply   # grava no pack
 *   node scripts/extrair-poderes.js --all [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { lerExtracao } = require('./extrair-tabelas');
const { buildSpecialPower, generateId, saveToSourcePacks } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack, rt20Info } = require('./lib/packs');
const { isCanonicalSpell } = require('./spell-library');
const { extrairPoderesTipograficos } = require('./lib/poderes-tipografia');

const VALID_POWER_TYPES = new Set(['ability', 'classe', 'concedido', 'geral', 'origem', 'racial', 'distincao', 'complicacao']);

const ROOT = path.resolve(__dirname, '..');
const CATALOGO_PATH = path.join(ROOT, 'catalogo', 'catalogo.json');
const MODULE_PATH = path.join(ROOT, 'module.json');

const MATERIAIS_PADRAO = [
  'PUB-LIVRO-BASICO',
  'PUB-HEROIS-DE-ARTON',
  'PUB-DEUSES-DE-ARTON',
  'PUB-GHANOR-RPG',
  'PUB-SKYFALL-RPG'
];

const RE_WATERMARK = /Felipe\s+Sim[õo]es\s+de\s+Almeida(?:\s+\S+@\S+)?/gi;
const RE_BULLET = /^\s*[•·]\s*([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^\n.!?]{1,65}?)\.\s*(.*)$/;
const RE_EXECUCAO_SUFIXO = /\s*\((Livre|Rea[çc][ãa]o|Padr[ãa]o|Movimento|Completa)(?:\s*,\s*[^)]+)?\)\s*$/i;

const RE_RODAPE =
  /^(?:Cap[íi]tulo\s+(?:\d+|Um|Dois|Tr[êe]s|Quatro|Cinco|Seis|Sete)|Campe[õo]es\s+de\s+Arton|Deuses\s+de\s+Arton|Constru[çc][ãa]o\s+de\s+Personagem|A\s+Lenda\s+de\s+Ghanor)$/i;

const RE_PARADA_SECAO =
  /^(?:Distin[çc][ãa]o\s*:|Per[íi]cias$|Equipamento$|Magias$|Manobras\s+de\s+Combate|Condi[çc][õo]es$|Patamares$|Of[íi]cio$|Devo[çc][õo]es$|Dom[íi]nios$|Inimigos\s+Favoritos$|Caminhos\s+do\s+Arcanista$|Ingredientes$|Melhorias$|Encantos$|Obriga[çc][õo]es\s*(?:&|e)\s*Restri[çc][õo]es$)/i;

const NOMES_BLOQUEADOS = new Set([
  'iniciante', 'veterano', 'campeao', 'lenda',
  'basica', 'aprimorada', 'superior',
  'agua', 'fogo', 'vegetacao', 'terra', 'ar', 'nuvem',
  'forca', 'destreza', 'constituicao', 'inteligencia', 'sabedoria', 'carisma',
  'animal', 'humanoide', 'monstro', 'morto-vivo', 'espirito', 'construto', 'comuns',
  'bruxo', 'feiticeiro', 'mago',
  'cone', 'esfera', 'linha', 'outros',
  'abissal', 'celestial', 'elemental', 'feerico',
  'vida', 'ignorancia', 'mudanca', 'fim', 'morte', 'conhecimento', 'continuidade',
  'inicio', 'nos', 'dentro', 'estagnacao', 'trevas', 'fora', 'eles', 'movimento',
  'amor', 'coragem', 'felicidade', 'juventude',
  'dilinio', 'hidromel', 'rum', 'sidra', 'vinho',
  'pms temporarios'
]);

const CONECTIVOS_PROSA =
  /^(Um|Uma|Uns|Umas|Os|As|O|A|Se|Quando|Sempre|Para|Com|Sem|Por|Mas|E|Ou|Não|Nenhuma?|Todos?|Cada|Qualquer|Usar|Aumentar|Evocar|Brados|Criar|Manter|Ativar|Fazer|Você|Efeitos|Carrega|Tem|Imunidade|Atirando|Anões)(?=\s|$)/i;

const PREPOSICOES = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'com', 'para', 'ao', 'à']);
const RE_VERSALETE = /[a-zà-ú][A-ZÀ-Ú]/;

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarVersalete(texto) {
  const palavras = String(texto || '').trim().split(/\s+/);
  const temVersalete = palavras.some((p) => RE_VERSALETE.test(p)) || /^[a-zà-ú]{3,}$/.test(palavras[0] || '');
  if (!temVersalete) return palavras.join(' ');
  return palavras
    .map((p, idx) => {
      const low = p.toLowerCase();
      if (idx > 0 && PREPOSICOES.has(low)) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

function detectarSecaoPoder(linha, proxLinha = '') {
  const limpa = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const l = limpa(linha);
  if (!l || /\.\.\./.test(l)) return null;
  if (/^(?:Poder|Poderes)\s+de\s+[A-ZÀ-Ú][a-zà-ú-]+\.\s+(?:No|A\s+partir\s+do)\s+\d+º\s+n[íi]vel|\bvoc[êe]\s+escolhe\s+um\s+dos\s+poderes\s+a\s+seguir\b/i.test(l)) {
    return { tipo: 'classe', usadaProx: false };
  }
  if (l.length > 55 || /\.\s*$/.test(l)) return null;
  const combinada = proxLinha && l.length <= 20 ? `${l} ${limpa(proxLinha)}` : l;

  for (const cand of [l, combinada]) {
    if (/^Poderes\s+da\s+distin[çc][ãa]o$/i.test(cand)) return { tipo: 'distincao', usadaProx: cand !== l };
    if (/^Poderes\s+(?:de\s+Ra[çc]a|Raciais)|Habilidades\s+de\s+Ra[çc]a|^Animais\s+Tot[êe]micos$|^Heran[çc]as(?:\s+Planares)?$/i.test(cand)) {
      return { tipo: 'racial', usadaProx: cand !== l };
    }
    if (/^Poderes\s+Concedidos$/i.test(cand)) return { tipo: 'concedido', usadaProx: cand !== l };
    if (/^Poderes\s+de\s+Origem$/i.test(cand)) return { tipo: 'origem', usadaProx: cand !== l };
    if (/^Poderes\s+(?:Gerais|da\s+Tormenta|de\s+Combate|de\s+Destino|de\s+Magia|de\s+Fabricação|de\s+Grupo)$/i.test(cand)) {
      return { tipo: 'geral', usadaProx: cand !== l };
    }
    if (/^Poderes\s+(?:de|da|do)\s+[A-ZÀ-Úa-zà-ú-]+$/i.test(cand)) {
      return { tipo: 'classe', usadaProx: cand !== l };
    }
  }
  return null;
}

function nomePoderValido(rawNome) {
  const nome = normalizarVersalete(String(rawNome || '').replace(/\s+/g, ' ').trim());
  if (nome.length < 3 || nome.length > 55) return null;
  if (/\d|T\$|[!?:;“”"]/i.test(nome)) return null;
  if (/\((?:Arma|Armadura|Escudo)\)/i.test(nome)) return null;
  if (NOMES_BLOQUEADOS.has(norm(nome))) return null;
  if (CONECTIVOS_PROSA.test(nome)) return null;
  if (nome.split(/\s+/).length > 6) return null;
  if (isCanonicalSpell(nome)) return null;
  return nome;
}

function extrairExecucao(nomeBruto) {
  const m = RE_EXECUCAO_SUFIXO.exec(nomeBruto);
  if (!m) return { nomeLimpo: nomeBruto.trim(), execucao: 'passive' };
  const tag = norm(m[1]);
  let execucao = 'passive';
  if (tag === 'livre') execucao = 'free';
  else if (tag === 'reacao') execucao = 'reaction';
  else if (tag === 'padrao') execucao = 'action';
  else if (tag === 'movimento') execucao = 'move';
  else if (tag === 'completa') execucao = 'full';
  return { nomeLimpo: nomeBruto.slice(0, m.index).trim(), execucao };
}

function juntarLinhas(linhas) {
  let out = '';
  for (const raw of linhas) {
    const l = raw.trim();
    if (!l) continue;
    if (!out) { out = l; continue; }
    if (/[a-záéíóúâêôãõç]-$/i.test(out) && /^[a-záéíóúâêôãõç]/i.test(l)) {
      out = out.slice(0, -1) + l;
    } else {
      out += ' ' + l;
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Extrai todos os poderes em formato bullet de um array de páginas (`{ pagina, texto }`).
 * Puro e determinístico, sem depender de arquivos em disco.
 */
function extrairPoderesDasPaginas(paginas = []) {
  const poderes = [];
  const vistos = new Set();
  let secaoAtiva = null;
  let secaoPagina = 0;

  for (const pg of paginas) {
    if (secaoAtiva && Number(pg.pagina) > secaoPagina + 2) {
      secaoAtiva = null;
    }
    const rawLines = String(pg.texto || '')
      .replace(RE_WATERMARK, '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l) && !RE_RODAPE.test(l));

    let atual = null;
    const registrarBullet = (cand) => {
      const corpo = juntarLinhas(cand.linhas);
      if (!corpo || corpo.length < 20 || /\.\.\.\s*$/.test(corpo)) return;
      if (!/(?:você|quando|seu|sua|recebe|pode|gasta|\+\d|–\d|PM\b|PV\b|CD\b|defesa|pré-requisito|ação\s+(?:livre|padrão|movimento|completa)|reação)/i.test(corpo)) return;
      const chave = norm(cand.nome);
      if (vistos.has(chave)) return;
      vistos.add(chave);
      poderes.push({
        nome: cand.nome,
        tipo: cand.tipo,
        execucao: cand.execucao,
        descricao: corpo,
        pagina: cand.pagina
      });
    };

    for (let i = 0; i < rawLines.length; i++) {
      const linha = rawLines[i];
      if (/^e$/i.test(linha)) continue;

      const novaSecao = detectarSecaoPoder(linha, rawLines[i + 1]);
      if (novaSecao) {
        if (atual) { registrarBullet(atual); atual = null; }
        secaoAtiva = novaSecao.tipo;
        secaoPagina = Number(pg.pagina);
        if (novaSecao.usadaProx) i++;
        continue;
      }

      if (RE_PARADA_SECAO.test(linha)) {
        if (atual) { registrarBullet(atual); atual = null; }
        secaoAtiva = null;
        continue;
      }

      if (!secaoAtiva) continue;

      const m = RE_BULLET.exec(linha);
      if (m) {
        if (atual) { registrarBullet(atual); atual = null; }
        const { nomeLimpo, execucao } = extrairExecucao(m[1]);
        const nomeValido = nomePoderValido(nomeLimpo);
        if (!nomeValido) continue;
        atual = {
          nome: nomeValido,
          tipo: VALID_POWER_TYPES.has(secaoAtiva) ? secaoAtiva : 'classe',
          execucao,
          pagina: pg.pagina,
          linhas: m[2] ? [m[2]] : []
        };
        continue;
      }

      if (atual) {
        // Quebra quando surge subtítulo isolado ou nova seção de classe sem bullet
        if (linha.length <= 35 && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+(?:\s+[A-ZÀ-Úa-záéíóú-]+){0,3}$/.test(linha) && !/[.!?]$/.test(linha)) {
          registrarBullet(atual);
          atual = null;
          continue;
        }
        atual.linhas.push(linha);
      }
    }
    if (atual) registrarBullet(atual);
  }
  return poderes;
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function documentoPoder(poder, material) {
  const tipo = VALID_POWER_TYPES.has(poder.tipo) ? poder.tipo : 'classe';
  const desc = `<p>${escapeHtml(poder.descricao)}</p><p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${escapeHtml(material.titulo)}</em>, p. ${poder.pagina}.</p>`;
  const doc = buildSpecialPower({
    name: poder.nome,
    tipo,
    subtipo: poder.subtipo || '',
    description: desc,
    ativacao: { execucao: poder.execucao || 'passive', custo: 0 },
    flavorPhrase: '',
    flavorAction: ''
  });
  doc.system = doc.system || {};
  doc.system.chatFlavor = '';
  doc.flags = {
    ...(doc.flags || {}),
    tormenta20: { ...(doc.flags?.tormenta20 || {}), source: material.titulo },
    compendios: { ...(doc.flags?.compendios || {}), gerado_por: 'extrair-poderes', pagina: poder.pagina }
  };
  return doc;
}

function destinoDoPackPoder(material, mod) {
  const packName = resolveTargetPack(material.id, 'Item', 'poder');
  const irmao = (mod.packs || []).find((p) => p.name.startsWith(`${packName.replace(/-poderes$/, '')}-`));
  let dir = irmao ? path.posix.dirname(irmao.path) : `packs/livros/${material.id.toLowerCase()}`;
  let folderRaiz = material.serie || 'Publicações';
  let folderCampanha;
  let folderNome = material.titulo;
  if (material.id.startsWith('RT20-')) {
    const info = rt20Info(material.id.replace('RT20-', ''));
    if (!irmao) dir = `packs/revistas/revista-tormenta-20/${info.campanhaSlug}/edicao-${info.edPad}`;
    folderRaiz = 'Revista Tormenta 20';
    folderCampanha = info.campanhaNome;
    folderNome = `Edição ${info.edPad}`;
  } else if (material.id.startsWith('DB-') && !irmao) {
    const ed = Number(material.edicao || material.id.replace('DB-', ''));
    dir = `packs/revistas/dragao-brasil/edicao-${ed}`;
    folderRaiz = 'Dragão Brasil';
    folderNome = `Edição ${ed}`;
  }
  return {
    packName,
    packPath: `${dir}/${packName}`,
    label: `Poderes (${material.id})`,
    type: 'Item',
    folderRaiz,
    folderCampanha,
    folderNome
  };
}

async function processarMaterial(material, aplicar) {
  let paginas = lerExtracao(material.id) || [];
  if (material.id.startsWith('DB-')) {
    const tipT20 = require('./lib/poderes-tipografia').carregarTipografia(material.id);
    if (tipT20 && Array.isArray(tipT20.paginas) && tipT20.paginas.length > 0) {
      const allowedPages = new Set(tipT20.paginas.map((p) => p.pagina));
      paginas = paginas.filter((p) => allowedPages.has(p.pagina));
    }
  }
  const bullets = extrairPoderesDasPaginas(paginas);
  const tipograficos = extrairPoderesTipograficos(material.id);
  const vistosNomes = new Set();
  const extraidos = [];
  for (const p of [...bullets, ...tipograficos]) {
    const k = norm(p.nome);
    if (!k || vistosNomes.has(k)) continue;
    vistosNomes.add(k);
    extraidos.push(p);
  }
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const destino = destinoDoPackPoder(material, mod);
  const abs = path.join(ROOT, destino.packPath);

  const existentes = new Set();
  if (fs.existsSync(abs)) {
    const db = new ClassicLevel(abs, { valueEncoding: 'json' });
    await db.open();
    try {
      for await (const [k, v] of db.iterator({ gte: '!items!', lte: '!items!\uffff' })) {
        if (String(k).slice(7).includes('.')) continue;
        if (v?.name) existentes.add(norm(v.name));
      }
    } finally {
      await db.close();
    }
  }

  const novos = extraidos.filter((p) => !existentes.has(norm(p.nome)));
  console.log(`${material.id}: ${extraidos.length} poder(es) extraído(s), ${novos.length} novo(s) -> ${destino.packName}${aplicar ? '' : ' [dry-run]'}`);
  if (!aplicar) {
    novos.slice(0, 8).forEach((p) => console.log(`  · [${p.tipo}] ${p.nome} (p. ${p.pagina})`));
    return { material_id: material.id, extraidos: extraidos.length, novos: novos.length, gravados: 0 };
  }
  if (!novos.length) return { material_id: material.id, extraidos: extraidos.length, novos: 0, gravados: 0 };

  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  let gravados = 0;
  try {
    for (const p of novos) {
      const doc = documentoPoder(p, material);
      await db.put(`!items!${doc._id}`, doc);
      saveToSourcePacks(destino.packName, doc, []);
      gravados++;
    }
  } finally {
    await db.close();
  }

  if (registrarPack(mod, destino)) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  }
  console.log(`  gravados: ${gravados}`);
  return { material_id: material.id, extraidos: extraidos.length, novos: novos.length, gravados };
}

async function main() {
  const argv = process.argv.slice(2);
  const aplicar = argv.includes('--apply');
  const matArg = argv.indexOf('--material') > -1 ? argv[argv.indexOf('--material') + 1] : null;
  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8')).materiais;
  const alvos = matArg
    ? [matArg]
    : argv.includes('--all-magazines')
      ? Object.keys(catalogo).filter((id) => {
          if (catalogo[id].status === 'LEGADO_MANUAL') return false;
          if (/^RT20-/.test(id)) return true;
          const m = /^DB-(\d+)$/.exec(id);
          return m ? Number(m[1]) >= 156 : false;
        }).sort()
      : MATERIAIS_PADRAO;
  for (const id of alvos) {
    const mat = catalogo[id];
    if (!mat) throw new Error(`material ${id} não está no catálogo`);
    await processarMaterial(mat, aplicar);
  }
}

if (require.main === module) {
  main().catch((erro) => {
    console.error('❌ extrair-poderes:', erro.message);
    process.exit(1);
  });
}

module.exports = {
  extrairPoderesDasPaginas,
  detectarSecaoPoder,
  nomePoderValido,
  normalizarVersalete,
  documentoPoder
};
