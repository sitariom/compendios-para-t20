#!/usr/bin/env node
/**
 * Gera e registra os packs `*-macros` faltantes:
 *  - `rt20-025-macros`: completa 13/13 de Fúlgor dos Deuses (RT20-021..033)
 *  - `db-0211-macros` & `pub-herois-art-macros`: Painel de Base, Cômodos & Mobílias
 *  - 23 `pub-*-macros` restantes: Painel & Buscador de Compêndios da publicação
 *
 * Todos os scripts seguem `openspec/specs/macros-specification/spec.md`
 * (`type: 'script'`, bloco async com try/catch, guarda defensiva de alvo/pack e ícones verificados).
 *
 * Uso:
 *   node scripts/criar-macros-publicacoes.js --dry-run
 *   node scripts/criar-macros-publicacoes.js --apply
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');
const { buildMacro } = require('./create-entry');
const { registrarPack } = require('./lib/packs');
const { T20_VALIDO_CATALOG } = require('./catalogo-init');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');

const BASE_ICON = 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp';
const BOOK_ICON = 'systems/tormenta20/icons/itens/gerais/colecao-de-livros.webp';

function deterministicId(seed) {
  const digest = crypto.createHash('sha256').update(seed).digest();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < 16; i++) {
    out += alphabet[digest[i] % alphabet.length];
  }
  return out;
}

function escapeJsStr(str) {
  return JSON.stringify(String(str ?? ''));
}

function buildRt20025MacroCommand() {
  return `/**
 * Campeões e Condenados — Rastreador & Testes (Fúlgor dos Deuses, Edição 25)
 * Auxilia o Mestre nos perigos e negociações de RT20-025 (pp. 7–24):
 *  - Rajadas de Vento (Atletismo CD 20 / Acrobacia CD 22, falha 2d6 impacto)
 *  - Encontro com os Rivais (Enganação CD 22 / Guerra CD 20 / Iniciativa CD 25)
 *  - Fuga de Mynath (Iniciativa CD 30)
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const FLAG_KEY = "fullgor25Campeoes";
    const state = foundry.utils.mergeObject(
      { rajadasFalhas: 0, rivaisSucessos: 0, rivaisFalhas: 0, mynathFuga: "Pendente" },
      game.user.getFlag("world", FLAG_KEY) || {}
    );

    const salvar = async (next, msg) => {
      await game.user.setFlag("world", FLAG_KEY, next);
      if (msg) await ChatMessage.create({ content: msg });
    };

    const tablePack = game.packs.get("compendios-para-t20.rt20-025-tabelas");
    const tablesIdx = tablePack ? await tablePack.getIndex() : [];
    const journalPack = game.packs.get("compendios-para-t20.rt20-025-diarios");

    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
    const content = \`
      <form style="display:flex;flex-direction:column;gap:8px;">
        <p><strong>Fúlgor dos Deuses #25 — Campeões e Condenados</strong></p>
        <div><strong>Rajadas de Vento (p. 8):</strong> Atletismo CD 20 ou Acrobacia CD 22 (falha: 2d6 impacto). Falhas: <b>\${state.rajadasFalhas}</b></div>
        <div><strong>Negociação com Rivais (pp. 16–21):</strong> Enganação CD 22 / Guerra CD 20 / Iniciativa CD 25. Sucessos: <b>\${state.rivaisSucessos}</b> | Falhas: <b>\${state.rivaisFalhas}</b></div>
        <div><strong>Fuga de Mynath (p. 24):</strong> Iniciativa CD 30 — Status: <b>\${esc(state.mynathFuga)}</b></div>
      </form>\`;

    new Dialog({
      title: "Fúlgor #25 — Campeões e Condenados",
      content,
      buttons: {
        falhaVento: {
          label: "Falha Vento (+2d6)",
          callback: async () => {
            const roll = await (new Roll("2d6")).evaluate();
            await roll.toMessage({ flavor: "Rajadas de Vento (Tharun-Kel) — Dano de Impacto" });
            state.rajadasFalhas += 1;
            await salvar(state);
          }
        },
        rivalOk: {
          label: "Rival +1 Sucesso",
          callback: () => salvar({ ...state, rivaisSucessos: state.rivaisSucessos + 1 }, "<p><strong>RT20-025:</strong> Argumento bem-sucedido no encontro com os rivais.</p>")
        },
        rivalErr: {
          label: "Rival +1 Falha",
          callback: () => salvar({ ...state, rivaisFalhas: state.rivaisFalhas + 1 }, "<p><strong>RT20-025:</strong> Falha na negociação — Arsenal se impacienta.</p>")
        },
        rolarTabela: {
          label: "Rolar Tabela RT20-25",
          callback: async () => {
            if (!tablesIdx.size) return ui.notifications.warn("Nenhuma tabela encontrada em rt20-025-tabelas.");
            const entry = tablesIdx.contents[0];
            const tbl = await tablePack.getDocument(entry._id);
            await tbl?.draw({ displayChat: true });
          }
        },
        diario: {
          label: "Abrir Diário",
          callback: async () => {
            if (!journalPack) return ui.notifications.warn("Pack rt20-025-diarios não encontrado.");
            const idx = await journalPack.getIndex();
            const first = idx.contents[0];
            const doc = first ? await journalPack.getDocument(first._id) : null;
            doc?.sheet?.render(true);
          }
        },
        reset: {
          label: "Zerar",
          callback: () => salvar({ rajadasFalhas: 0, rivaisSucessos: 0, rivaisFalhas: 0, mynathFuga: "Pendente" })
        }
      },
      default: "rivalOk"
    }).render(true);
  } catch (err) {
    console.error("[compendios-para-t20] Erro na macro RT20-025:", err);
    ui.notifications?.error(\`Erro ao executar macro RT20-025: \${err?.message || err}\`);
  }
})();
`;
}

function buildBasePanelMacroCommand({ titulo, ameacasPack, basesPack }) {
  return `/**
 * Painel de Base, Cômodos & Mobílias — ${titulo}
 * Inspeciona a Base selecionada (token no canvas ou ator do mundo) e abre cômodos/mobílias de ${basesPack}.
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const controlledActor = canvas?.tokens?.controlled?.[0]?.actor;
    const baseActor = controlledActor?.type === "bases"
      ? controlledActor
      : game.actors.find((a) => a.type === "bases") || null;

    if (!baseActor) {
      ui.notifications.warn("Nenhum ator do tipo 'bases' selecionado no canvas ou presente no mundo; exibindo catálogo do compêndio.");
    }

    const basesComp = game.packs.get(${escapeJsStr(`compendios-para-t20.${basesPack}`)});
    const ameacasComp = game.packs.get(${escapeJsStr(`compendios-para-t20.${ameacasPack}`)});
    const basesIdx = basesComp ? await basesComp.getIndex({ fields: ["type", "system.preco"] }) : [];
    const amIdx = ameacasComp ? await ameacasComp.getIndex({ fields: ["type"] }) : [];

    const baseTemplates = amIdx.filter((e) => e.type === "bases");
    const comodos = basesIdx.filter((e) => e.type === "comodo");
    const mobilias = basesIdx.filter((e) => e.type === "mobilia");

    let resumoAtiva = "<p><em>Nenhuma Base ativa no mundo selecionada.</em></p>";
    if (baseActor) {
      const items = baseActor.items?.contents || [];
      const props = items.filter((i) => i.type === "comodo" || i.type === "mobilia");
      const custoTotal = props.reduce((s, i) => s + (Number(i.system?.preco) || 0), 0);
      resumoAtiva = \`<p><b>Base Ativa:</b> \${foundry.utils.escapeHTML(baseActor.name)} | <b>Porte:</b> \${foundry.utils.escapeHTML(baseActor.system?.porte || "-")} | <b>Segurança:</b> \${baseActor.system?.seguranca?.total ?? baseActor.system?.seguranca?.value ?? 0} | <b>Cômodos/Mobílias:</b> \${props.length} (T$ \${custoTotal})</p>\`;
    }

    const allOptions = [
      ...baseTemplates.map((e) => ({ uuid: e.uuid, label: \`[Base] \${e.name}\` })),
      ...comodos.map((e) => ({ uuid: e.uuid, label: \`[Cômodo] \${e.name}\` })),
      ...mobilias.map((e) => ({ uuid: e.uuid, label: \`[Mobília] \${e.name}\` }))
    ].sort((a, b) => a.label.localeCompare(b.label, "pt"));

    if (!allOptions.length) {
      return ui.notifications.warn(${escapeJsStr(`Nenhum documento de base encontrado em ${basesPack} ou ${ameacasPack}.`)});
    }

    const optionsHtml = allOptions
      .map((o) => \`<option value="\${foundry.utils.escapeHTML(o.uuid)}">\${foundry.utils.escapeHTML(o.label)}</option>\`)
      .join("");

    new Dialog({
      title: ${escapeJsStr(`Painel de Base — ${titulo}`)},
      content: \`<form style="display:flex;flex-direction:column;gap:8px;">
        \${resumoAtiva}
        <p>Total no compêndio: <b>\${baseTemplates.length}</b> base(s), <b>\${comodos.length}</b> cômodo(s), <b>\${mobilias.length}</b> mobília(s).</p>
        <label>Selecionar documento para abrir:<br/><select name="uuid" style="width:100%;">\${optionsHtml}</select></label>
      </form>\`,
      buttons: {
        abrir: {
          label: "Abrir Ficha",
          callback: async (html) => {
            const uuid = html.find('[name="uuid"]').val();
            const doc = uuid ? await fromUuid(uuid) : null;
            doc?.sheet?.render(true);
          }
        },
        ...(baseActor ? {
          abrirAtiva: {
            label: "Abrir Base Selecionada",
            callback: () => baseActor.sheet?.render(true)
          }
        } : {})
      },
      default: "abrir"
    }).render(true);
  } catch (err) {
    console.error("[compendios-para-t20] Erro no Painel de Base:", err);
    ui.notifications?.error(\`Erro no Painel de Base: \${err?.message || err}\`);
  }
})();
`;
}

function buildPublicationExplorerMacroCommand({ id, titulo, prefix }) {
  return `/**
 * Buscador & Painel da Publicação — ${titulo} (${id})
 * Lista os compêndios de ${titulo}, permite abrir fichas e rolar tabelas diretamente.
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const prefixFull = ${escapeJsStr(`compendios-para-t20.${prefix}-`)};
    const packs = game.packs.filter((p) => p.collection.startsWith(prefixFull));
    if (!packs.length) {
      return ui.notifications.warn(${escapeJsStr(`Nenhum compêndio ativo encontrado para ${titulo} (${prefix}-*).`)});
    }

    const entries = [];
    for (const p of packs) {
      const idx = await p.getIndex();
      for (const e of idx) {
        entries.push({
          uuid: e.uuid,
          docType: p.metadata.type,
          packLabel: p.metadata.label || p.metadata.name,
          name: e.name
        });
      }
    }
    if (!entries.length) {
      return ui.notifications.warn(${escapeJsStr(`Os compêndios de ${titulo} estão vazios.`)});
    }

    entries.sort((a, b) => a.name.localeCompare(b.name, "pt"));
    const packSummary = packs.map((p) => \`\${p.metadata.label || p.metadata.name} (\${p.index?.size ?? 0})\`).join(" • ");
    const optsHtml = entries
      .slice(0, 500)
      .map((e) => \`<option value="\${foundry.utils.escapeHTML(e.uuid)}" data-type="\${e.docType}">[\${foundry.utils.escapeHTML(e.docType)}] \${foundry.utils.escapeHTML(e.name)} — \${foundry.utils.escapeHTML(e.packLabel)}</option>\`)
      .join("");

    new Dialog({
      title: ${escapeJsStr(`Buscador: ${titulo}`)},
      content: \`<form style="display:flex;flex-direction:column;gap:8px;">
        <p style="font-size:12px;">\${foundry.utils.escapeHTML(packSummary)}</p>
        <p>Total indexado: <b>\${entries.length}</b> registro(s)\${entries.length > 500 ? " (exibindo os primeiros 500 em ordem alfabética)" : ""}.</p>
        <label>Documento:<br/><select name="uuid" style="width:100%;">\${optsHtml}</select></label>
      </form>\`,
      buttons: {
        abrir: {
          label: "Abrir / Rolar",
          callback: async (html) => {
            const uuid = html.find('[name="uuid"]').val();
            const doc = uuid ? await fromUuid(uuid) : null;
            if (!doc) return ui.notifications.warn("Documento não encontrado.");
            if (doc.documentName === "RollTable") await doc.draw({ displayChat: true });
            else doc.sheet?.render(true);
          }
        }
      },
      default: "abrir"
    }).render(true);
  } catch (err) {
    console.error("[compendios-para-t20] Erro no buscador da publicação:", err);
    ui.notifications?.error(\`Erro no buscador de ${titulo}: \${err?.message || err}\`);
  }
})();
`;
}

function findFolderContainingPrefix(folders, prefix, trail = []) {
  for (const f of folders || []) {
    const curTrail = [...trail, f.name];
    if ((f.packs || []).some((p) => p.startsWith(`${prefix}-`))) {
      return { folderObj: f, trail: curTrail };
    }
    const sub = findFolderContainingPrefix(f.folders, prefix, curTrail);
    if (sub) return sub;
  }
  return null;
}

function buildMacroSpecs(mod) {
  const existingPackNames = new Set((mod.packs || []).map((p) => p.name));
  const specs = [];

  // 1) RT20-025
  if (!existingPackNames.has('rt20-025-macros')) {
    specs.push({
      id: 'RT20-025',
      prefix: 'rt20-025',
      packName: 'rt20-025-macros',
      label: 'Macros (RT20-025)',
      packPath: 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-25/rt20-025-macros',
      macroName: 'Campeões e Condenados — Rastreador & Testes (Edição 25)',
      img: BASE_ICON,
      command: buildRt20025MacroCommand(),
      fallbackFolder: { folderRaiz: 'Revista Tormenta 20', folderCampanha: 'Fúlgor dos Deuses', folderNome: 'Edição 25' }
    });
  }

  // 2) DB-0211 Base Panel
  if (!existingPackNames.has('db-0211-macros')) {
    specs.push({
      id: 'DB-0211',
      prefix: 'db-0211',
      packName: 'db-0211-macros',
      label: 'Macros (DB-0211)',
      packPath: 'packs/revistas/dragao-brasil/edicao-211/db-0211-macros',
      macroName: 'Painel de Base: Torre dos Libertadores & Cômodos (DB #211)',
      img: BASE_ICON,
      command: buildBasePanelMacroCommand({
        titulo: 'Dragão Brasil #211',
        ameacasPack: 'db-0211-ameacas',
        basesPack: 'db-0211-bases'
      }),
      fallbackFolder: { folderRaiz: 'Dragão Brasil', folderNome: 'Edição 211' }
    });
  }

  // 3) All missing PUB-* macros (including Herois de Arton Base panel + 23 explorers)
  for (const pub of T20_VALIDO_CATALOG) {
    const packName = `${pub.packPrefix}-macros`;
    if (existingPackNames.has(packName)) continue;

    // Infer parent directory from an existing pack of the same pubPrefix
    const sibling = (mod.packs || []).find((p) => p.name.startsWith(`${pub.packPrefix}-`));
    const baseDir = sibling ? path.posix.dirname(sibling.path) : `packs/publicacoes/${pub.scriptSlug}`;

    const isHerois = pub.id === 'PUB-HEROIS-DE-ARTON';
    specs.push({
      id: pub.id,
      prefix: pub.packPrefix,
      packName,
      label: `Macros (${pub.titulo})`,
      packPath: `${baseDir}/${packName}`,
      macroName: isHerois
        ? 'Painel de Base, Cômodos & Mobílias (Heróis de Arton)'
        : `Buscador & Painel: ${pub.titulo}`,
      img: isHerois ? BASE_ICON : BOOK_ICON,
      command: isHerois
        ? buildBasePanelMacroCommand({
            titulo: pub.titulo,
            ameacasPack: 'pub-herois-art-ameacas',
            basesPack: 'pub-herois-art-bases'
          })
        : buildPublicationExplorerMacroCommand({
            id: pub.id,
            titulo: pub.titulo,
            prefix: pub.packPrefix
          }),
      fallbackFolder: { folderRaiz: pub.serie, folderNome: pub.titulo }
    });
  }

  return specs;
}

async function createAllMissingMacros({ apply = false } = {}) {
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const specs = buildMacroSpecs(mod);

  if (!apply) {
    return {
      apply: false,
      plannedPacks: specs.map((s) => ({ id: s.id, packName: s.packName, packPath: s.packPath, macroName: s.macroName }))
    };
  }

  const created = [];
  for (const spec of specs) {
    const fullPackDir = path.join(ROOT, spec.packPath);
    fs.mkdirSync(fullPackDir, { recursive: true });
    const db = new ClassicLevel(fullPackDir, { keyEncoding: 'utf8', valueEncoding: 'utf8' });
    await db.open();
    try {
      const macroDoc = buildMacro({
        name: spec.macroName,
        type: 'script',
        command: spec.command,
        img: spec.img,
        scope: 'global',
        folder: null
      });
      macroDoc._id = deterministicId(`compendios-para-t20:${spec.packName}:${spec.macroName}`);
      macroDoc.flags = {
        tormenta20: { source: spec.id },
        compendios: { gerado_por: 'criar-macros-publicacoes', material_id: spec.id }
      };
      await db.put(`!macros!${macroDoc._id}`, JSON.stringify(macroDoc));
    } finally {
      await db.close();
    }

    // Add to module.json.packs sorted
    if (!mod.packs.some((p) => p.name === spec.packName)) {
      mod.packs.push({
        name: spec.packName,
        label: spec.label,
        path: spec.packPath,
        type: 'Macro',
        system: 'tormenta20'
      });
      mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    }

    // Attach to exact sibling folder in module.json.packFolders (fallback to registrarPack)
    const found = findFolderContainingPrefix(mod.packFolders, spec.prefix);
    if (found) {
      if (!found.folderObj.packs.includes(spec.packName)) {
        found.folderObj.packs.push(spec.packName);
      }
    } else {
      registrarPack(mod, {
        packName: spec.packName,
        label: spec.label,
        packPath: spec.packPath,
        type: 'Macro',
        ...spec.fallbackFolder
      });
    }

    created.push({ id: spec.id, packName: spec.packName, macroName: spec.macroName });
  }

  fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n');
  return { apply: true, totalCreated: created.length, created };
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  createAllMissingMacros({ apply })
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error('❌ Erro em criar-macros-publicacoes:', err);
      process.exit(1);
    });
}

module.exports = {
  deterministicId,
  buildRt20025MacroCommand,
  buildBasePanelMacroCommand,
  buildPublicationExplorerMacroCommand,
  buildMacroSpecs,
  createAllMissingMacros
};
