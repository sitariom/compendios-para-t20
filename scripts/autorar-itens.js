#!/usr/bin/env node
/**
 * Autora DOCUMENTOS de item a partir das linhas extraídas da tabela de equipamento.
 *
 * Entrada: o JSON de `scripts/extract-geometria.py` (palavras com x/y) + o material no catálogo.
 * O reconhecimento da linha é de `scripts/extrair-itens.js`; aqui cada item vira documento do
 * sistema Tormenta20, com rodapé `Fonte:` e sem inventar campo que a tabela não dá:
 *
 *   arma        → `buildWeaponItem` (dano, crítico, alcance, tipo de dano, espaços, preço)
 *   armadura /  → `buildArmorItem`  (defesa, penalidade, espaços, preço)
 *   escudo
 *
 * O pack do material é resolvido por `resolveTargetPack` (`-armas`, `-equipamentos`) e registrado
 * no `module.json` se ainda não existir. Reexecutar é seguro: item com o mesmo nome no pack é
 * pulado, e nada de outro autor é tocado.
 *
 * Uso:
 *   python scripts/extract-geometria.py <pdf> --paginas 220-226 > /tmp/geo.json
 *   node scripts/autorar-itens.js --material PUB-HEROIS-DE-ARTON --geometria /tmp/geo.json [--apply]
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const { itensDoArquivo } = require('./extrair-itens');
const { buildWeaponItem, buildArmorItem, buildItem, normalizeDamageType, saveToSourcePacks, generateId } = require('./create-entry');
const { resolveTargetPack } = require('./catalogo-init');
const { registrarPack, rt20Info } = require('./lib/packs');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const CATALOGO_PATH = path.join(ROOT, 'catalogo/catalogo.json');

/** `x2` / `19` / `19/x2` → margem e multiplicador canônicos (padrão T20: 20 e x2). */
function lerCritico(texto) {
  const t = String(texto || '');
  const margem = /(?:^|\D)(\d{2})(?:\D|$)/.exec(t);
  const mult = /x\s*(\d+)/i.exec(t);
  const margemNum = margem ? Number(margem[1]) : 20;
  const multNum = mult ? Number(mult[1]) : 2;
  return {
    criticoMargem: margemNum >= 2 && margemNum <= 20 ? margemNum : 20,
    criticoMultiplicador: multNum >= 2 && multNum <= 6 ? multNum : 2
  };
}

function numeroEspacos(texto) {
  const m = String(texto || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 1;
}

/** Rodapé de origem: sem ele o item não entra (regra do projeto). */
function descricaoComFonte(item, material) {
  const partes = [];
  partes.push(`<p><strong>${item.nome}</strong>${item.categoria ? ` — ${item.categoria}` : ''}.</p>`);
  // O que a fonte imprime sobre o item vai junto: ficha sem a descrição perde a regra de uso
  // ("concede +1 na Defesa", "pode ser comida como ação de movimento"). Se a fonte não traz
  // descrição, nada é inventado.
  if (item.descricao) partes.push(`<p>${item.descricao}</p>`);
  const ficha = [];
  ficha.push(`Preço T$ ${item.preco}`);
  if (item.dano) ficha.push(`Dano ${item.dano}`);
  if (item.critico) ficha.push(`Crítico ${item.critico}`);
  if (item.alcance && item.alcance !== '—') ficha.push(`Alcance ${item.alcance}`);
  if (item.tipoDano) ficha.push(item.tipoDano);
  if (item.espacos) ficha.push(`${item.espacos} espaço(s)`);
  if (item.protecao) ficha.push(`Defesa ${item.protecao}`);
  if (item.penalidade) ficha.push(`Penalidade ${item.penalidade}`);
  partes.push(`<p>${ficha.join(' · ')}.</p>`);
  partes.push(`<p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${material.titulo}</em>, p. ${item.pagina}.</p>`);
  return partes.join('');
}

function ehEscudo(item) {
  return /escudo|broquel/i.test(item.nome) || /escudo/i.test(item.categoria || '');
}

/**
 * Argumentos do construtor para um item extraído. Puro — testável sem tocar em pack.
 * @returns {{arma: boolean, args: object}}
 */
function argumentosDeItem(item, material) {
  const description = descricaoComFonte(item, material);
  if (item.dano) {
    const { criticoMargem, criticoMultiplicador } = lerCritico(item.critico);
    return {
      arma: true,
      args: {
        name: item.nome,
        description,
        dano: item.dano,
        tipoDano: normalizeDamageType(item.tipoDano),
        criticoMargem,
        criticoMultiplicador,
        alcance: item.alcance && item.alcance !== '—' ? item.alcance : '',
        preco: item.preco,
        espacos: numeroEspacos(item.espacos)
      }
    };
  }
  return {
    arma: false,
    args: {
      name: item.nome,
      isShield: ehEscudo(item),
      description,
      defesa: Number(String(item.protecao || '0').replace('+', '')) || 0,
      penalidade: Number(item.penalidade || 0),
      espacos: numeroEspacos(item.espacos),
      preco: item.preco
    }
  };
}

/**
 * Categoria impressa (`Catalisador, T$ 300, 0,5 espaço.`) → `system.tipo` canônico do sistema
 * Tormenta20. Os valores aqui são os que os packs já usam (`acessorio` 78, `equipamento` 35,
 * `esoterico` 8); serviço não tem tipo próprio e entra como equipamento, com a palavra na descrição.
 */
const TIPO_DE_MERCADORIA = {
  'equipamento de aventura': 'equipamento',
  catalisador: 'esoterico',
  'item mágico': 'acessorio',
  'item magico': 'acessorio',
  acessório: 'acessorio',
  acessorio: 'acessorio',
  componente: 'esoterico',
  serviço: 'equipamento',
  servico: 'equipamento',
  consumível: 'equipamento',
  consumivel: 'equipamento'
};

function tipoDeMercadoria(categoria) {
  const chave = String(categoria || '').toLowerCase().trim();
  if (TIPO_DE_MERCADORIA[chave]) return TIPO_DE_MERCADORIA[chave];
  // `Acessório menor/médio/maior` e `Arma específica menor` são a mesma família da categoria base.
  if (chave.startsWith('acess')) return 'acessorio';
  if (chave.startsWith('catalisador')) return 'esoterico';
  // Arma mágica cujo dano NÃO está impresso não vira `arma`: viraria 1d8 inventado.
  return 'equipamento';
}

/** Descrição de mercadoria: nome, categoria, texto verbatim da fonte, ficha e rodapé. */
function descricaoDeMercadoria(item, material) {
  const devocao = item.divindade ? ` (${item.divindade})` : '';
  const partes = [`<p><strong>${item.nome}</strong>${item.categoria ? ` — ${item.categoria}${devocao}` : ''}.</p>`];
  if (item.descricao) partes.push(`<p>${item.descricao}</p>`);
  const precoTexto = item.moeda === 'PP' ? (item.preco_texto || `${item.preco} PP`) : `T$ ${item.preco}`;
  const esp = numeroEspacos(item.espacos);
  const ficha = [`Preço ${precoTexto}`];
  if (esp) ficha.push(`${esp} espaço(s)`);
  partes.push(`<p>${ficha.join(' · ')}.</p>`);
  partes.push(`<p style="font-size:0.85em;color:#555"><strong>Fonte:</strong> <em>${material.titulo}</em>, p. ${item.pagina}.</p>`);
  return partes.join('');
}

function argumentosDeMercadoria(item, material) {
  return {
    name: item.nome,
    type: 'equipamento',
    description: descricaoDeMercadoria(item, material),
    system: {
      tipo: tipoDeMercadoria(item.categoria),
      espacos: numeroEspacos(item.espacos),
      preco: Number(item.preco || 0)
    }
  };
}

function rotuloDoPack(tipo) {
  return tipo === 'armas' ? 'Armas' : 'Equipamentos';
}

function destinoDoPack(material, mod, tipo) {
  const packName = resolveTargetPack(material.id, 'Item', tipo === 'armas' ? 'arma' : 'equipamento');
  const irmao = (mod.packs || []).find((p) => p.name.startsWith(`${packName.replace(/-(armas|equipamentos)$/, '')}-`));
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
  } else if (irmao) {
    function acharTrilha(folders, alvo, trilha = []) {
      for (const f of folders || []) {
        if ((f.packs || []).includes(alvo)) return [...trilha, f.name];
        const sub = acharTrilha(f.folders, alvo, [...trilha, f.name]);
        if (sub) return sub;
      }
      return null;
    }
    const trilha = acharTrilha(mod.packFolders, irmao.name);
    if (trilha && trilha.length >= 2) {
      folderRaiz = trilha[0];
      if (trilha.length >= 3) {
        folderCampanha = trilha[1];
        folderNome = trilha[trilha.length - 1];
      } else {
        folderNome = trilha[1];
      }
    }
  }
  return {
    packName,
    packPath: `${dir}/${packName}`,
    label: `${rotuloDoPack(tipo)} (${material.id})`,
    type: 'Item',
    folderRaiz,
    folderCampanha,
    folderNome
  };
}

async function nomesNoPack(abs) {
  if (!fs.existsSync(abs)) return new Set();
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  try {
    const nomes = new Set();
    for await (const [chave, valor] of db.iterator({ gte: '!items!', lte: '!items!\uffff' })) {
      if (String(chave).slice('!items!'.length).includes('.')) continue;
      if (valor && valor.name) nomes.add(valor.name);
    }
    return nomes;
  } finally {
    await db.close();
  }
}

async function gravarItens(destino, docs) {
  const abs = path.join(ROOT, destino.packPath);
  fs.mkdirSync(abs, { recursive: true });
  const db = new ClassicLevel(abs, { valueEncoding: 'json' });
  await db.open();
  try {
    for (const doc of docs) {
      await db.put(`!items!${doc._id}`, doc);
      for (const eff of doc._effectsDocs || []) await db.put(eff.key, eff.doc);
      saveToSourcePacks(destino.packName, doc, []);
    }
  } finally {
    await db.close();
  }
}

/**
 * Documento do item, pela forma que a fonte sustenta: arma (dano), armadura/escudo (defesa) ou
 * mercadoria (só nome, categoria, preço e espaços — nunca defesa inventada).
 */
function construirDocumento(alvo, deProsa) {
  // A FORMA manda, não a origem: item com `dano` é arma mesmo vindo de prosa (a ficha em linha de
  // revista imprime dano, crítico e tipo), e mercadoria sem dano vai por `buildItem`.
  if (alvo.arma) return buildWeaponItem({ ...alvo.args, id: generateId() });
  if (deProsa || alvo.mercadoria) return buildItem({ ...alvo.args, id: generateId() });
  return buildArmorItem({ ...alvo.args, id: generateId() });
}

async function main() {
  const argv = process.argv.slice(2);
  const arg = (nome) => (argv.indexOf(nome) > -1 ? argv[argv.indexOf(nome) + 1] : null);
  const aplicar = argv.includes('--apply');
  const materialId = arg('--material');
  const geometriaPath = arg('--geometria');
  const itensPath = arg('--itens');
  if (!materialId || (!geometriaPath && !itensPath)) {
    console.error('uso: node scripts/autorar-itens.js --material <ID> (--geometria <arquivo.json> | --itens <arquivo.json>) [--apply]');
    process.exit(1);
  }

  const catalogo = JSON.parse(fs.readFileSync(CATALOGO_PATH, 'utf8'));
  const material = catalogo.materiais[materialId];
  if (!material) throw new Error(`material ${materialId} não está no catálogo`);

  // Duas fontes de item, nenhuma inventada: a geometria da tabela (arma/armadura com coluna) e o
  // relatório de prosa de loja (`extrair-itens-prosa.js`), que já traz nome, categoria e preço
  // verbatim da fonte. Item de prosa é mercadoria: vai por `buildItem`, não por arma/armadura.
  let itens;
  let deProsa = false;
  if (itensPath) {
    const dados = JSON.parse(fs.readFileSync(path.resolve(itensPath), 'utf8'));
    const doMaterial = (dados.materiais || []).find((m) => m.material_id === materialId);
    itens = (doMaterial?.itens || []).map((i) => ({ ...i, descricao: i.descricao_verbatim }));
    deProsa = true;
  } else {
    const geometria = JSON.parse(fs.readFileSync(path.resolve(geometriaPath), 'utf8'));
    itens = itensDoArquivo(geometria).itens;
  }
  if (!itens.length) {
    console.log(`${materialId}: nenhum item com prova na fonte informada`);
    return;
  }

  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  let modMudou = false;
  const porTipo = { armas: [], equipamentos: [] };
  for (const item of itens) {
    // Item de prosa pode ser mercadoria (catalisador, serviço) ou arma com ficha em linha:
    // quem imprime `Dano` vai pela via de arma, e o resto por `buildItem`.
    const alvo = (deProsa || item.tipo === 'mercadoria') && !item.dano
      ? { arma: false, mercadoria: true, args: argumentosDeMercadoria(item, material) }
      : argumentosDeItem(item, material);
    porTipo[alvo.arma ? 'armas' : 'equipamentos'].push({ item, alvo });
  }

  let gravados = 0;
  for (const [tipo, lista] of Object.entries(porTipo)) {
    if (!lista.length) continue;
    const destino = destinoDoPack(material, mod, tipo);
    const abs = path.join(ROOT, destino.packPath);
    const existentes = await nomesNoPack(abs);
    const novos = lista.filter(({ alvo }) => !existentes.has(alvo.args.name));
    const pulados = lista.length - novos.length;

    console.log(
      `${materialId} · ${tipo}: ${lista.length} extraído(s), ${novos.length} novo(s), ${pulados} já no pack (${destino.packName})`
    );
    if (!aplicar) {
      novos.slice(0, 5).forEach(({ alvo }) => {
        const ficha = alvo.arma
          ? alvo.args.dano
          : alvo.args.system
            ? `${alvo.args.system.tipo} · T$ ${alvo.args.system.preco}`
            : `Defesa +${alvo.args.defesa}`;
        console.log(`  · ${alvo.args.name} — ${ficha}`);
      });
      continue;
    }
    if (!novos.length) continue;

    const docs = novos.map(({ alvo }) => construirDocumento(alvo, deProsa));
    await gravarItens(destino, docs);
    gravados += docs.length;
    modMudou = registrarPack(mod, destino) || modMudou;
  }

  if (aplicar && modMudou) {
    fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n');
  }
  console.log(aplicar ? `itens gravados: ${gravados}` : 'dry-run: nada gravado (use --apply)');
}

if (require.main === module) main();

module.exports = { argumentosDeItem, argumentosDeMercadoria, tipoDeMercadoria, construirDocumento, lerCritico, numeroEspacos, descricaoComFonte, destinoDoPack };
