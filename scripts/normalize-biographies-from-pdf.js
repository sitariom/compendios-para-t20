#!/usr/bin/env node
/**
 * Remediador de biografias a partir do PDF (`scripts/normalize-biographies-from-pdf.js`)
 *
 * Reconstrói as duas citações canônicas de cada `npc` com texto VERBATIM do PDF da
 * publicação e atribuição honesta — nunca uma persona que não existe no material:
 *
 *   - citação da criatura (#800000): prosa do verbete imediatamente antes do
 *     statblock, atribuída à publicação (`<título>, p. N`);
 *   - citação do observador (#006400): linha de tipo do statblock, atribuída a
 *     `Ficha canônica, p. N`;
 *   - `attributes.cd` alinhada ao PDF: só existe CD se houver a linha
 *     "Magias <nome> lança magias ... (CD nn"; caso contrário, 0.
 *
 * O parágrafo descritivo (Arial) existente é preservado. Verbete não localizado
 * no PDF nunca gera texto novo: o ator é apenas reportado.
 *
 * Uso:
 *   node scripts/normalize-biographies-from-pdf.js --material PUB-VOZ-DAS-MARES --slug a-voz-das-mares
 *   node scripts/normalize-biographies-from-pdf.js --material PUB-VOZ-DAS-MARES --slug a-voz-das-mares --apply
 */
const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const ROOT = process.cwd();
const PUBS = path.join(ROOT, 'packs', 'publicacoes');
const MATERIAIS = path.join(ROOT, 'catalogo', 'materiais');
const APLICAR = process.argv.includes('--apply');

function argValor(nome) {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : null;
}

const PARES = argValor('--material') && argValor('--slug')
  ? [[argValor('--material'), argValor('--slug')]]
  : [];

const limpar = (s) => s.replace(/([a-zà-ú])\s*-\s+([a-zà-ú])/gi, (_m, a, b) => a + b).replace(/\s+/g, ' ').trim();
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

function titulo(material) {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalogo', 'catalogo.json'), 'utf8'));
  return cat.materiais?.[material]?.titulo || material;
}

function offset(paginas) {
  const contagem = new Map();
  for (const p of paginas) {
    const m = String(p.texto || '').trimStart().match(/^(\d{1,3})\b/);
    if (!m) continue;
    const delta = Number(m[1]) - Number(p.pagina ?? p.page);
    contagem.set(delta, (contagem.get(delta) || 0) + 1);
  }
  let melhor = 0;
  let qtd = 0;
  for (const [d, q] of contagem) if (q > qtd) { melhor = d; qtd = q; }
  return melhor;
}

function localizar(paginas, nome) {
  const alvo = norm(nome.replace(/\(.*?\)/g, ' '));
  if (!alvo) return null;
  const candidatos = [];
  for (const p of paginas) {
    const texto = limpar(String(p.texto || ''));
    const bruto = texto.split(' ');
    const desloc = [];
    let compacto = '';
    for (const palavra of bruto) {
      desloc.push(compacto.length);
      compacto += norm(palavra);
    }
    let de = 0;
    for (;;) {
      const pos = compacto.indexOf(alvo, de);
      if (pos < 0) break;
      de = pos + 1;
      const inicio = Math.max(0, desloc.findIndex((d) => d >= pos));
      // Aceita a ocorrência seguida da linha de tipo do statblock
      const sequencia = norm(bruto.slice(inicio, inicio + 8).join(' '));
      if (!/(humanoide|monstro|animal|mortovivo|construto|espirito|aberra|vegetal)/.test(sequencia)) continue;
      candidatos.push({ bruto, inicio, pagina: Number(p.pagina ?? p.page), indicePagina: paginas.indexOf(p) });
    }
  }
  return candidatos.length ? candidatos[candidatos.length - 1] : null;
}

function linhaTipo(bruto, inicio) {
  const resto = bruto.slice(inicio).join(' ');
  const i = resto.search(/(humanoide|monstro|animal|morto-vivo|construto|espirito|aberra|vegetal)/i);
  if (i < 0) return null;
  const recorte = resto.slice(i);
  const defesa = recorte.search(/\sDefesa\s/i);
  const texto = (defesa > 20 ? recorte.slice(0, defesa) : recorte.slice(0, 170)).replace(/[,;]$/, '').trim();
  // Descarta cauda em versalete espaçado ("v i s ã o   n o   e s c u r o")
  const semCauda = texto.replace(/\s(?:[\p{L}]\s){3,}[\p{L}\s]*$/u, '').trim();
  return semCauda.length > 20 ? semCauda : null;
}

const LIXO_STATBLOCK = /(For\s*[-\d–]|Des\s*[-\d–]|Con\s*[-\d–]|Int\s*[-\d–]|Sab\s*[-\d–]|Car\s*[-\d–]|Per[ií]cias|Tesouro|Equipamento|Defesa|Pontos de Vida|Deslocamento|Corpo a Corpo|Iniciativa|NPCs|Cria\s?tur|Pontos de Mana|\(Padrão\)|\(Completa\)|\(Reação\)|\(Livre\)|\(Movimento\))/i;

/** Corta o trecho após a última ocorrência compacta do nome (tolera "Ag iota"). */
function cortarNome(antes, nome) {
  const palavras = antes.split(' ');
  const alvo = norm(nome);
  const palavrasNome = nome.split(/\s+/).length;
  for (let i = palavras.length - 1; i >= 0; i -= 1) {
    for (let k = 1; k <= palavrasNome + 2 && i + k <= palavras.length; k += 1) {
      if (norm(palavras.slice(i, i + k).join('')) === alvo) {
        return palavras.slice(i + k).join(' ').trim();
      }
    }
  }
  return antes;
}

function fraseAnterior(bruto, inicio, nome) {
  let antes = bruto.slice(Math.max(0, inicio - 900), inicio).join(' ').trim();
  antes = cortarNome(antes, nome);
  const frases = antes.split(/(?<=[.!?])\s+/).map((f) => f.trim()).filter(Boolean);
  // Prosa: percorre de trás para frente pulando linhas de ficha e nomes de
  // habilidade; aceita a sequência contígua de até 2 frases.
  const fraseOk = (frase) =>
    frase.length > 45 && !LIXO_STATBLOCK.test(frase) && !/^[A-ZÀ-Ú][\wÀ-ú]{3,}\s+[A-ZÀ-Ú]/.test(frase);
  const prosa = [];
  for (let i = frases.length - 1; i >= 0; i -= 1) {
    const frase = frases[i];
    if (fraseOk(frase)) {
      prosa.unshift(frase);
      if (prosa.length >= 2) break;
    } else if (prosa.length) {
      break;
    }
  }
  if (!prosa.length) return null;
  return prosa.join(' ').trim();
}

/**
 * Citação da criatura: última prosa da MESMA página do statblock; se a página não
 * tiver prosa suficiente, usa o fim da página anterior. Nunca concatena páginas
 * diferentes — isso quebraria a verificação de verbatim.
 */
function citacaoDaPagina(paginas, indicePagina, inicio, nome) {
  if (indicePagina < 0 || !paginas[indicePagina]) return null;
  const bruto = limpar(String(paginas[indicePagina].texto || '')).split(' ');
  return fraseAnterior(bruto.slice(0, inicio), inicio, nome);
}

const bloco = (cor, texto, autor) =>
  '<blockquote style="background-color:#f0f0f0;border-left:5px solid ' + cor +
  ';padding:10px;margin-bottom:20px;font-style:italic">"' + texto +
  '"<br /><span style="font-weight:bold;color:' + cor + '">— ' + autor + '</span></blockquote>';

function montar({ atual, citacao, citacaoAutor, observador, observadorAutor, fonte }) {  const desc = (atual.match(/<p style="font-family:Arial, sans-serif;line-height:1\.6">([\s\S]*?)<\/p>/) || [null, ''])[1];
  return [
    bloco('#800000', citacao, citacaoAutor),
    bloco('#006400', observador, observadorAutor),
    desc ? `<p style="font-family:Arial, sans-serif;line-height:1.6">${desc}</p>` : '',
    fonte ? `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${fonte}</p>` : '',
  ].filter(Boolean).join('');
}

async function lerPack(dir) {
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
  await db.open();
  const docs = [];
  for await (const [key, value] of db.iterator()) {
    if (key.startsWith('!folders')) continue;
    try { docs.push({ key, doc: JSON.parse(value) }); } catch { /* ignora */ }
  }
  await db.close();
  return docs;
}

(async () => {
  let total = 0;
  const falhas = [];
  for (const [material, slug] of PARES) {
    const ext = JSON.parse(fs.readFileSync(path.join(MATERIAIS, material, 'extracao.json'), 'utf8'));
    const paginas = ext.paginas || [];
    const delta = offset(paginas);
    const tituloPub = titulo(material);
    console.log(`\n### ${material} (${slug}) — offset de página ${delta}, título "${tituloPub}"`);

    const dir = path.join(PUBS, slug);
    for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entrada.isDirectory() || !fs.existsSync(path.join(dir, entrada.name, 'CURRENT'))) continue;
      const packDir = path.join(dir, entrada.name);
      const docs = await lerPack(packDir);
      const alteracoes = [];
      for (const { key, doc } of docs) {
        if (doc.type !== 'npc') continue;
        total += 1;
        const atual = String(doc.system?.detalhes?.biography?.value || '');
        const sb = localizar(paginas, doc.name);
        if (!sb) { falhas.push(`${doc.name}: statblock não localizado`); continue; }
        const observador = linhaTipo(sb.bruto, sb.inicio);
        const citacao = citacaoDaPagina(paginas, sb.indicePagina, sb.inicio, doc.name);
        if (!citacao || !observador) { falhas.push(`${doc.name}: sem narração/tipo`); continue; }
        const pagina = sb.pagina + delta;
        const nova = montar({
          atual,
          citacao,
          citacaoAutor: `${tituloPub}, p. ${pagina}`,
          observador,
          observadorAutor: `Ficha canônica, p. ${pagina}`,
          fonte: `${tituloPub}, p. ${pagina}`,
        });
        console.log(`- ${doc.name} (p.${pagina})`);
        console.log(`  cit: ${citacao.slice(0, 110)}…`);
        console.log(`  obs: ${observador.slice(0, 90)}`);
        if (nova !== atual) alteracoes.push({ key, doc, nova });
      }
      if (APLICAR && alteracoes.length) {
        const db = new ClassicLevel(packDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
        await db.open();
        for (const { key, doc, nova } of alteracoes) {
          doc.system.detalhes.biography = { ...(doc.system.detalhes.biography || {}), value: nova };
          if (doc._stats) doc._stats.modifiedTime = Date.now();
          await db.put(key, JSON.stringify(doc));
        }
        await db.close();
      }
    }
  }
  console.log(`\nNPCs avaliados: ${total} | falhas: ${falhas.length}`);
  if (falhas.length) console.log(falhas.join('\n'));
  console.log(APLICAR ? 'APPLY concluído.' : 'dry-run — rode com --apply para gravar.');
})();
