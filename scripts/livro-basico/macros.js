#!/usr/bin/env node
/**
 * Macros utilitárias v3.1.1 — PUB-LIVRO-BASICO
 * (Tormenta 20 — Jogo do Ano — Livro Básico)
 *
 * Exporta função retornando 4 especificações de macro Foundry v13-safe
 * (`{ name, type: 'script', img, command }`).
 */

const { ICONS } = require('./helpers');

function buildBuscadorCommand() {
  return `/**
 * Buscador Rápido — Livro Básico (JdA)
 * Varre dinamicamente todos os compêndios compendios-para-t20.pub-livro-base-*
 * com busca sem acentos, filtro por tipo/compêndio, abertura direta e envio ao chat.
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const PREFIX = "compendios-para-t20.pub-livro-base-";
    const DialogCls = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
    if (!DialogCls) {
      ui.notifications.error("Classe Dialog não disponível neste ambiente Foundry.");
      return;
    }

    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
    const norm = (s) => String(s ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .trim();

    const packs = game.packs.filter((p) => p.collection.startsWith(PREFIX));
    if (!packs.length) {
      ui.notifications.warn("Nenhum compêndio PUB-LIVRO-BASICO encontrado (prefixo " + PREFIX + "*).");
      return;
    }

    ui.notifications.info("Indexando " + packs.length + " compêndios do Livro Básico (JdA)...");
    const entries = [];
    const packOptions = [];

    for (const pack of packs) {
      const slug = pack.collection.slice(PREFIX.length);
      const label = pack.metadata?.label || slug;
      packOptions.push({ collection: pack.collection, label, docName: pack.documentName });
      const idx = await pack.getIndex({ fields: ["type", "img"] });
      for (const item of idx) {
        const uuid = "Compendium." + pack.collection + "." + pack.documentName + "." + item._id;
        entries.push({
          id: item._id,
          name: item.name || "(Sem nome)",
          normName: norm(item.name || ""),
          type: item.type || pack.documentName,
          img: item.img || "icons/svg/book.svg",
          packCollection: pack.collection,
          packLabel: label,
          docName: pack.documentName,
          uuid
        });
      }
    }

    entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    packOptions.sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));

    const selectOpts = [
      '<option value="">Todos os compêndios (' + entries.length + ')</option>',
      ...packOptions.map((po) => {
        const count = entries.filter((e) => e.packCollection === po.collection).length;
        return '<option value="' + esc(po.collection) + '">' + esc(po.label) + ' (' + count + ')</option>';
      })
    ].join("");

    const content = \`
      <div class="t20-lb-buscador" style="display:flex;flex-direction:column;gap:8px;min-width:520px;max-height:68vh;">
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="text" id="t20-lb-q" placeholder="Buscar por nome (ex.: Bola de Fogo, Espada, Goblin, Elfo)..."
            style="flex:2;padding:6px 8px;" />
          <select id="t20-lb-pack" style="flex:1;padding:5px 6px;">\${selectOpts}</select>
        </div>
        <div id="t20-lb-count" style="font-size:12px;opacity:0.8;"></div>
        <div id="t20-lb-results" style="overflow-y:auto;max-height:46vh;border:1px solid rgba(128,0,0,0.35);border-radius:4px;padding:6px;display:flex;flex-direction:column;gap:4px;"></div>
      </div>
    \`;

    const MAX_RENDER = 60;

    new DialogCls({
      title: "Buscador Rápido — Livro Básico (JdA)",
      content,
      buttons: {
        close: { label: "Fechar" }
      },
      default: "close",
      render: (html) => {
        const root = html[0] || html;
        const qInput = root.querySelector("#t20-lb-q");
        const packSel = root.querySelector("#t20-lb-pack");
        const countEl = root.querySelector("#t20-lb-count");
        const listEl = root.querySelector("#t20-lb-results");

        const renderList = () => {
          const q = norm(qInput.value);
          const pk = packSel.value;
          const matches = entries.filter((e) => {
            if (pk && e.packCollection !== pk) return false;
            if (q && !e.normName.includes(q)) return false;
            return true;
          });

          const shown = matches.slice(0, MAX_RENDER);
          countEl.textContent = matches.length === 0
            ? "Nenhum resultado encontrado."
            : "Exibindo " + shown.length + " de " + matches.length + " entradas indexadas.";

          listEl.innerHTML = shown.map((e, i) => \`
            <div data-idx="\${i}" style="display:flex;align-items:center;gap:8px;padding:4px 6px;border-bottom:1px solid rgba(128,128,128,0.2);">
              <img src="\${esc(e.img)}" width="28" height="28" style="border:1px solid rgba(128,0,0,0.3);border-radius:3px;flex-shrink:0;" />
              <div style="flex:1;min-width:0;">
                <div style="font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${esc(e.name)}</div>
                <div style="font-size:11px;opacity:0.75;">\${esc(e.packLabel)} • \${esc(e.type)}</div>
              </div>
              <button type="button" class="t20-lb-open" data-uuid="\${esc(e.uuid)}" style="width:auto;padding:2px 8px;" title="Abrir ficha">Abrir</button>
              <button type="button" class="t20-lb-chat" data-uuid="\${esc(e.uuid)}" data-name="\${esc(e.name)}" style="width:auto;padding:2px 8px;" title="Enviar @UUID ao chat">Chat</button>
              <button type="button" class="t20-lb-copy" data-uuid="\${esc(e.uuid)}" data-name="\${esc(e.name)}" style="width:auto;padding:2px 8px;" title="Copiar @UUID">@UUID</button>
            </div>
          \`).join("");

          listEl.querySelectorAll(".t20-lb-open").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const doc = await fromUuid(btn.dataset.uuid);
              if (!doc) {
                ui.notifications.warn("Documento não encontrado: " + btn.dataset.uuid);
                return;
              }
              doc.sheet?.render(true);
            });
          });

          listEl.querySelectorAll(".t20-lb-chat").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const link = "@UUID[" + btn.dataset.uuid + "]{" + btn.dataset.name + "}";
              await ChatMessage.create({
                content: "<div style='border-left:3px solid #800000;padding-left:8px;'><strong>Livro Básico (JdA):</strong> " + link + "</div>",
                speaker: ChatMessage.getSpeaker()
              });
            });
          });

          listEl.querySelectorAll(".t20-lb-copy").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const link = "@UUID[" + btn.dataset.uuid + "]{" + btn.dataset.name + "}";
              try {
                await navigator.clipboard.writeText(link);
                ui.notifications.info("Copiado: " + link);
              } catch {
                ui.notifications.info(link);
              }
            });
          });
        };

        qInput.addEventListener("input", renderList);
        packSel.addEventListener("change", renderList);
        renderList();
        qInput.focus();
      }
    }, { width: 580, resizable: true }).render(true);
  } catch (err) {
    console.error("[PUB-LIVRO-BASICO][Buscador]", err);
    ui.notifications?.error("Erro no Buscador Rápido: " + (err?.message || err));
  }
})();`;
}

function buildTesouroCommand() {
  return `/**
 * Gerador de Tesouro por ND — Tabela 8-1 (Livro Básico JdA, pp. 327–329)
 * Rola dinheiro e sorteia itens diretamente de compendios-para-t20.pub-livro-base-tabelas (8-2 a 8-15).
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const TABLE_PACK_ID = "compendios-para-t20.pub-livro-base-tabelas";
    const DialogCls = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
    if (!DialogCls) {
      ui.notifications.error("Classe Dialog não disponível neste ambiente Foundry.");
      return;
    }

    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

    // Tabela 8-1: Tesouro por Nível de Desafio (JdA, pp. 328–329 / PDF pp. 334–335)
    const TABELA_8_1 = {
      "1/4": {
        money: [[1,30,"—"],[31,70,"1d6x10 TC"],[71,95,"1d4x100 TC"],[96,100,"1d6x10 T$"]],
        items: [[1,50,"—"],[51,75,"Diverso"],[76,100,"Equipamento"]]
      },
      "1/2": {
        money: [[1,25,"—"],[26,70,"2d6x10 TC"],[71,95,"2d8x10 T$"],[96,100,"1d4x100 T$"]],
        items: [[1,45,"—"],[46,70,"Diverso"],[71,100,"Equipamento"]]
      },
      "1": {
        money: [[1,20,"—"],[21,70,"3d8x10 T$"],[71,95,"4d12x10 T$"],[96,100,"1 riqueza menor"]],
        items: [[1,40,"—"],[41,65,"Diverso"],[66,90,"Equipamento"],[91,100,"1 poção"]]
      },
      "2": {
        money: [[1,15,"—"],[16,55,"3d10x10 T$"],[56,85,"2d4x100 T$"],[86,95,"2d6+1x100 T$"],[96,100,"1 riqueza menor"]],
        items: [[1,30,"—"],[31,40,"Diverso"],[41,70,"Equipamento"],[71,90,"1 poção"],[91,100,"Superior (1 melhoria)"]]
      },
      "3": {
        money: [[1,10,"—"],[11,20,"4d12x10 T$"],[21,60,"1d4x100 T$"],[61,90,"1d8x10 TO"],[91,100,"1d3 riquezas menores"]],
        items: [[1,25,"—"],[26,35,"Diverso"],[36,60,"Equipamento"],[61,85,"1 poção"],[86,100,"Superior (1 melhoria)"]]
      },
      "4": {
        money: [[1,10,"—"],[11,50,"1d6x100 T$"],[51,80,"1d12x100 T$"],[81,90,"1 riqueza menor+%"],[91,100,"1d3 riquezas menores+%"]],
        items: [[1,20,"—"],[21,30,"Diverso"],[31,55,"Equipamento2D"],[56,80,"1 poção+%"],[81,100,"Superior (1 melhoria)2D"]]
      },
      "5": {
        money: [[1,15,"—"],[16,65,"1d8x100 T$"],[66,95,"3d4x10 TO"],[96,100,"1 riqueza média"]],
        items: [[1,20,"—"],[21,70,"1 poção"],[71,90,"Superior (1 melhoria)"],[91,100,"Superior (2 melhorias)"]]
      },
      "6": {
        money: [[1,15,"—"],[16,60,"2d6x100 T$"],[61,90,"2d10x100 T$"],[91,100,"1d3+1 riquezas menores"]],
        items: [[1,20,"—"],[21,65,"1 poção+%"],[66,95,"Superior (1 melhoria)"],[96,100,"Superior (2 melhorias)2D"]]
      },
      "7": {
        money: [[1,10,"—"],[11,60,"2d8x100 T$"],[61,90,"2d12x10 TO"],[91,100,"1d4+1 riquezas menores"]],
        items: [[1,20,"—"],[21,60,"1d3 poções"],[61,90,"Superior (2 melhorias)"],[91,100,"Superior (3 melhorias)"]]
      },
      "8": {
        money: [[1,10,"—"],[11,55,"2d10x100 T$"],[56,95,"1d4+1 riquezas menores"],[96,100,"1 riqueza média+%"]],
        items: [[1,20,"—"],[21,75,"1d3 poções"],[76,95,"Superior (2 melhorias)"],[96,100,"Superior (3 melhorias)2D"]]
      },
      "9": {
        money: [[1,10,"—"],[11,35,"1 riqueza média"],[36,85,"4d6x100 T$"],[86,100,"1d3 riquezas médias"]],
        items: [[1,20,"—"],[21,70,"1 poção+%"],[71,95,"Superior (3 melhorias)"],[96,100,"Mágico (menor)"]]
      },
      "10": {
        money: [[1,10,"—"],[11,30,"4d6x100 T$"],[31,85,"4d10x10 TO"],[86,100,"1d3+1 riquezas médias"]],
        items: [[1,50,"—"],[51,75,"1d3+1 poções"],[76,90,"Superior (3 melhorias)"],[91,100,"Mágico (menor)"]]
      },
      "11": {
        money: [[1,10,"—"],[11,45,"2d4x1.000 T$"],[46,85,"1d3 riquezas médias"],[86,100,"2d6x100 TO"]],
        items: [[1,45,"—"],[46,70,"1d4+1 poções"],[71,90,"Superior (3 melhorias)"],[91,100,"Mágico (menor)2D"]]
      },
      "12": {
        money: [[1,10,"—"],[11,45,"1 riqueza média+%"],[46,80,"2d6x1.000 T$"],[81,100,"1d4+1 riquezas médias"]],
        items: [[1,45,"—"],[46,70,"1d3+1 poções+%"],[71,85,"Superior (4 melhorias)"],[86,100,"Mágico (menor)"]]
      },
      "13": {
        money: [[1,10,"—"],[11,45,"4d4x1.000 T$"],[46,80,"1d3+1 riquezas médias"],[81,100,"4d6x100 TO"]],
        items: [[1,40,"—"],[41,65,"1d4+1 poções+%"],[66,95,"Superior (4 melhorias)"],[96,100,"Mágico (médio)"]]
      },
      "14": {
        money: [[1,10,"—"],[11,45,"1d3+1 riquezas médias"],[46,80,"3d6x1.000 T$"],[81,100,"1 riqueza maior"]],
        items: [[1,40,"—"],[41,65,"1d4+1 poções+%"],[66,90,"Superior (4 melhorias)"],[91,100,"Mágico (médio)"]]
      },
      "15": {
        money: [[1,10,"—"],[11,45,"1 riqueza média+%"],[46,80,"2d10x1.000 T$"],[81,100,"1d4x1.000 TO"]],
        items: [[1,35,"—"],[36,45,"1d6+1 poções"],[46,85,"Superior (4 melhorias)2D"],[86,100,"Mágico (médio)"]]
      },
      "16": {
        money: [[1,10,"—"],[11,40,"3d6x1.000 T$"],[41,75,"3d10x100 TO"],[76,100,"1d3 riquezas maiores"]],
        items: [[1,35,"—"],[36,45,"1d6+1 poções+%"],[46,80,"Superior (4 melhorias)2D"],[81,100,"Mágico (médio)"]]
      },
      "17": {
        money: [[1,5,"—"],[6,40,"4d6x1.000 T$"],[41,75,"1d3 riquezas médias+%"],[76,100,"2d4x1.000 TO"]],
        items: [[1,20,"—"],[21,40,"Mágico (menor)"],[41,80,"Mágico (médio)"],[81,100,"Mágico (maior)"]]
      },
      "18": {
        money: [[1,5,"—"],[6,40,"4d10x1.000 T$"],[41,75,"1 riqueza maior"],[76,100,"1d3+1 riquezas maiores"]],
        items: [[1,15,"—"],[16,40,"Mágico (menor)2D"],[41,70,"Mágico (médio)"],[71,100,"Mágico (maior)"]]
      },
      "19": {
        money: [[1,5,"—"],[6,40,"4d12x1.000 T$"],[41,75,"1 riqueza maior+%"],[76,100,"1d12x1.000 TO"]],
        items: [[1,10,"—"],[11,40,"Mágico (menor)2D"],[41,60,"Mágico (médio)2D"],[61,100,"Mágico (maior)"]]
      },
      "20": {
        money: [[1,5,"—"],[6,40,"2d4x1.000 TO"],[41,75,"1d3 riquezas maiores"],[76,100,"1d3+1 riquezas maiores+%"]],
        items: [[1,5,"—"],[6,40,"Mágico (menor)2D"],[41,50,"Mágico (médio)2D"],[51,100,"Mágico (maior)2D"]]
      }
    };

    const ND_LIST = ["1/4","1/2","1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20","S","S+"];

    const lookupRange = (rows, val) => {
      const hit = rows.find((r) => val >= r[0] && val <= r[1]);
      return hit ? hit[2] : "—";
    };

    const rollFormula = async (formula) => {
      const r = await (new Roll(formula)).evaluate();
      return r;
    };

    const loadTablePack = async () => {
      const pack = game.packs.get(TABLE_PACK_ID);
      if (!pack) return { pack: null, idx: [] };
      const idx = await pack.getIndex();
      return { pack, idx: Array.from(idx) };
    };

    const findTable = async (packInfo, codeNum, fallbackRegex) => {
      if (!packInfo.pack) return null;
      const byCode = packInfo.idx.find((t) => new RegExp("\\\\b" + codeNum + "\\\\b").test(t.name));
      const hit = byCode || (fallbackRegex ? packInfo.idx.find((t) => fallbackRegex.test(t.name)) : null);
      return hit ? await packInfo.pack.getDocument(hit._id) : null;
    };

    const tableUuidLink = (tbl, label) => {
      if (!tbl) return esc(label);
      return "@UUID[Compendium." + TABLE_PACK_ID + ".RollTable." + tbl._id + "]{" + esc(label || tbl.name) + "}";
    };

    const drawFromTable = async (tbl, { bonusPct = 0, forceD6 = false } = {}) => {
      if (!tbl) return null;
      const die = forceD6 ? "1d6" : (tbl.formula || "1d100");
      const r = await rollFormula(die);
      const raw = r.total;
      const finalVal = bonusPct ? Math.min(100, raw + bonusPct) : raw;
      const results = tbl.getResultsForRoll(finalVal) || [];
      const text = results.map((res) => res.text || res.name || "(sem texto)").join(" / ");
      return { die, raw, finalVal, bonusPct, text: text || "(nenhuma faixa para " + finalVal + ")", table: tbl };
    };

    const resolveMoney = async (entry, mult, packInfo) => {
      if (entry === "—") return "<strong>—</strong> (sem moedas)";
      const hasBonus = entry.includes("+%");
      const clean = entry.replace("+%", "").trim();

      // Riquezas (Tabela 8-2)
      const riqMatch = clean.match(/^([\\dd+]+)\\s+riquezas?\\s+(menor|m[eé]dia|maior)(?:es|s)?$/i);
      if (riqMatch) {
        const qtyExpr = riqMatch[1];
        const tier = riqMatch[2].toLowerCase().replace("é", "e");
        const qtyRoll = /^\\d+$/.test(qtyExpr) ? { total: Number(qtyExpr), formula: qtyExpr } : await rollFormula(qtyExpr);
        const qty = qtyRoll.total;
        const tbl = await findTable(packInfo, "8-2", /riquezas?/i);
        const lines = [];
        for (let i = 0; i < qty; i++) {
          const d = await drawFromTable(tbl, { bonusPct: hasBonus ? 20 : 0 });
          if (d) {
            const note = hasBonus ? " (d% " + d.raw + "+20=" + d.finalVal + "%)" : " (d% " + d.raw + ")";
            lines.push("<li>" + tableUuidLink(tbl, "Tabela 8-2") + note + ": " + esc(d.text) + "</li>");
          } else {
            const rPct = await rollFormula("1d100");
            const fin = hasBonus ? Math.min(100, rPct.total + 20) : rPct.total;
            lines.push("<li>Riqueza " + esc(tier) + " (d% " + fin + (hasBonus ? " c/ +20%" : "") + ") — consulte Tabela 8-2</li>");
          }
        }
        return "<div><strong>" + qty + " riqueza(s) " + esc(tier) + (hasBonus ? " (+20%)" : "") + "</strong>" + (qtyExpr !== String(qty) ? " <em>[" + esc(qtyExpr) + "=" + qty + "]</em>" : "") + "<ul>" + lines.join("") + "</ul></div>";
      }

      // Moedas (TC, T$, TO)
      const coinMatch = clean.match(/^(.+?)x([\\d.]+)\\s+(TC|T\\$|TO)$/i);
      if (coinMatch) {
        const dicePart = coinMatch[1].trim();
        const factor = Number(coinMatch[2].replace(/\\./g, ""));
        const unit = coinMatch[3].toUpperCase();
        const formula = "(" + dicePart + ")*" + factor;
        const r = await rollFormula(formula);
        const total = mult === "metade" ? Math.floor(r.total / 2) : r.total;
        const halfNote = mult === "metade" ? " (÷2 de " + r.total + ")" : "";
        return "<strong>" + total.toLocaleString("pt-BR") + " " + unit + "</strong> <em>(" + esc(formula) + " = " + r.total + halfNote + ")</em>";
      }

      return "<strong>" + esc(entry) + "</strong>";
    };

    const resolveItem = async (entry, packInfo) => {
      if (entry === "—") return "<strong>—</strong> (sem itens)";
      const hasBonus = entry.includes("+%");
      const has2D = entry.includes("2D");
      const clean = entry.replace("+%", "").replace("2D", "").trim();
      const flags = [
        hasBonus ? "+20% d% (máx. 100)" : "",
        has2D ? "2D: role 2d6 e escolha o tipo" : ""
      ].filter(Boolean).join(" • ");
      const flagHtml = flags ? " <span style='font-size:11px;opacity:0.85;'>[" + esc(flags) + "]</span>" : "";

      // Diverso (Tabela 8-3)
      if (/^Diverso$/i.test(clean)) {
        const tbl = await findTable(packInfo, "8-3", /diversos?/i);
        const d = await drawFromTable(tbl);
        return d
          ? "<div><strong>Diverso</strong> — " + tableUuidLink(tbl, "Tabela 8-3") + " (d% " + d.raw + "): " + esc(d.text) + "</div>"
          : "<strong>Diverso</strong> — consulte Tabela 8-3 (p. 331)";
      }

      // Equipamento (Tabela 8-4)
      if (/^Equipamento$/i.test(clean)) {
        const tbl = await findTable(packInfo, "8-4", /equipamento/i);
        if (tbl && has2D) {
          const d1 = await drawFromTable(tbl, { forceD6: true });
          const d2 = await drawFromTable(tbl, { forceD6: true });
          return "<div><strong>Equipamento (2D)</strong>" + flagHtml + "<ul><li>Opção A (d6 " + d1.raw + "): " + esc(d1.text) + "</li><li>Opção B (d6 " + d2.raw + "): " + esc(d2.text) + "</li></ul></div>";
        }
        const d = await drawFromTable(tbl);
        return d
          ? "<div><strong>Equipamento</strong>" + flagHtml + " — " + tableUuidLink(tbl, "Tabela 8-4") + " (" + d.raw + "): " + esc(d.text) + "</div>"
          : "<strong>Equipamento</strong>" + flagHtml + " — consulte Tabela 8-4 (p. 331)";
      }

      // Poção / Poções (Tabela 8-12)
      const pocMatch = clean.match(/^([\\dd+]+)\\s+po[cç](?:[aã]o|[oõ]es)$/i);
      if (pocMatch) {
        const qtyExpr = pocMatch[1];
        const qtyRoll = /^\\d+$/.test(qtyExpr) ? { total: Number(qtyExpr) } : await rollFormula(qtyExpr);
        const qty = qtyRoll.total;
        const tbl = await findTable(packInfo, "8-12", /po[cç][oõ]es/i);
        const lines = [];
        for (let i = 0; i < qty; i++) {
          const d = await drawFromTable(tbl, { bonusPct: hasBonus ? 20 : 0 });
          if (d) {
            const note = hasBonus ? " (d% " + d.raw + "+20=" + d.finalVal + "%)" : " (d% " + d.raw + ")";
            lines.push("<li>" + tableUuidLink(tbl, "Tabela 8-12") + note + ": " + esc(d.text) + "</li>");
          } else {
            const rPct = await rollFormula("1d100");
            const fin = hasBonus ? Math.min(100, rPct.total + 20) : rPct.total;
            lines.push("<li>Poção #" + (i + 1) + " (d% " + fin + ") — consulte Tabela 8-12 (p. 341)</li>");
          }
        }
        return "<div><strong>" + qty + " poção(ões)</strong>" + flagHtml + "<ul>" + lines.join("") + "</ul></div>";
      }

      // Superior (Tabela 8-4 + 8-5)
      const supMatch = clean.match(/^Superior\\s*\\((\\d+)\\s*melhoria/i);
      if (supMatch) {
        const qtdMel = Number(supMatch[1]);
        const tblEq = await findTable(packInfo, "8-4", /equipamento/i);
        const tblSup = await findTable(packInfo, "8-5", /superiores?/i);
        const eqText = tblEq
          ? (has2D
              ? "Opções: " + (await drawFromTable(tblEq, { forceD6: true })).text + " | " + (await drawFromTable(tblEq, { forceD6: true })).text
              : (await drawFromTable(tblEq)).text)
          : "consulte Tabela 8-4";
        const mels = [];
        for (let i = 0; i < qtdMel; i++) {
          const dm = await drawFromTable(tblSup);
          mels.push(dm ? esc(dm.text) + " (" + dm.raw + ")" : "Melhoria #" + (i + 1) + " (Tabela 8-5)");
        }
        return "<div><strong>Item Superior (" + qtdMel + " melhoria" + (qtdMel > 1 ? "s" : "") + ")</strong>" + flagHtml +
          "<br/><em>Base (" + tableUuidLink(tblEq, "8-4") + "):</em> " + esc(eqText) +
          "<br/><em>Melhorias (" + tableUuidLink(tblSup, "8-5") + "):</em> " + mels.join("; ") + "</div>";
      }

      // Mágico (menor / médio / maior) — sorteia tipo + Tabela 8-8..8-15
      const magMatch = clean.match(/^M[aá]gico\\s*\\((menor|m[eé]dio|maior)\\)$/i);
      if (magMatch) {
        const tierRaw = magMatch[1].toLowerCase().replace("é", "e");
        const rTipo = await rollFormula("1d6");
        let subDesc = "";
        if (rTipo.total <= 2) {
          const tblArm = await findTable(packInfo, "8-8", /armas?\\s+m[aá]gicas?/i);
          const tblEsp = await findTable(packInfo, "8-9", /armas?\\s+espec[ií]ficas?/i);
          const dArm = await drawFromTable(tblArm);
          subDesc = "Arma mágica (" + tableUuidLink(tblArm, "8-8") + "): " + (dArm ? esc(dArm.text) : "role Tabela 8-8") +
            " — Específica: " + tableUuidLink(tblEsp, "8-9");
        } else if (rTipo.total === 3) {
          const tblArmd = await findTable(packInfo, "8-10", /armaduras?\\s+m[aá]gicas?/i);
          const tblArmdEsp = await findTable(packInfo, "8-11", /armaduras?\\s+espec[ií]ficas?/i);
          const dA = await drawFromTable(tblArmd);
          subDesc = "Armadura/Escudo mágico (" + tableUuidLink(tblArmd, "8-10") + "): " + (dA ? esc(dA.text) : "role Tabela 8-10") +
            " — Específica: " + tableUuidLink(tblArmdEsp, "8-11");
        } else {
          const accCode = tierRaw === "menor" ? "8-13" : (tierRaw === "medio" ? "8-14" : "8-15");
          const tblAcc = await findTable(packInfo, accCode, new RegExp("acess[oó]rios?\\\\s+" + tierRaw, "i"));
          const dAcc = await drawFromTable(tblAcc);
          subDesc = "Acessório " + tierRaw + " (" + tableUuidLink(tblAcc, accCode) + "): " + (dAcc ? esc(dAcc.text) : "role Tabela " + accCode);
        }
        return "<div><strong>Item Mágico (" + esc(tierRaw) + ")</strong>" + flagHtml + " <em>[tipo d6=" + rTipo.total + "]</em><br/>" + subDesc + "</div>";
      }

      return "<strong>" + esc(entry) + "</strong>" + flagHtml;
    };

    const generateTreasure = async (nd, mult, whisperGm) => {
      if (mult === "nenhum") {
        const msg = "<div style='border:1px solid #800000;border-radius:6px;padding:8px;'><strong>Tesouro (ND " + esc(nd) + ")</strong> — Multiplicador <em>Nenhum</em>. A criatura não possui tesouro.</div>";
        await ChatMessage.create({
          content: msg,
          speaker: ChatMessage.getSpeaker(),
          whisper: whisperGm ? ChatMessage.getWhisperRecipients("GM") : []
        });
        return;
      }

      const isS = nd === "S";
      const isSPlus = nd === "S+";
      const tableKey = (isS || isSPlus) ? "20" : nd;
      const row = TABELA_8_1[tableKey];
      const effectiveMult = isSPlus && mult === "padrao" ? "dobro" : mult;
      const rollsCount = effectiveMult === "dobro" ? 2 : 1;
      const packInfo = await loadTablePack();

      const noteExtra = isS
        ? "<div style='font-size:11px;color:#663300;margin-top:2px;'><em>Nota: A Tabela 8-1 do Livro Básico (JdA) vai até ND 20; usando linha de ND 20 como base.</em></div>"
        : (isSPlus ? "<div style='font-size:11px;color:#663300;margin-top:2px;'><em>Nota: A Tabela 8-1 do Livro Básico (JdA) vai até ND 20; usando linha de ND 20 com rolagem dobrada (2×) como base.</em></div>" : "");

      const moneyHtml = [];
      const itemHtml = [];

      for (let i = 0; i < rollsCount; i++) {
        const rm = await rollFormula("1d100");
        const mEntry = lookupRange(row.money, rm.total);
        const mRes = await resolveMoney(mEntry, effectiveMult, packInfo);
        moneyHtml.push("<div style='margin:3px 0;'><span style='display:inline-block;min-width:56px;font-weight:bold;color:#800000;'>d% " + rm.total + "</span> " + mRes + "</div>");

        const ri = await rollFormula("1d100");
        const iEntry = lookupRange(row.items, ri.total);
        const iRes = await resolveItem(iEntry, packInfo);
        itemHtml.push("<div style='margin:3px 0;'><span style='display:inline-block;min-width:56px;font-weight:bold;color:#004466;'>d% " + ri.total + "</span> " + iRes + "</div>");
      }

      const multLabels = { padrao: "Padrão", metade: "Metade (dinheiro ÷2)", dobro: "Dobro (2× cada coluna)" };
      const packWarn = !packInfo.pack
        ? "<div style='font-size:11px;color:#800000;margin-top:4px;'><em>Compêndio " + TABLE_PACK_ID + " não encontrado — resultados de sub-tabelas exibidos como referência.</em></div>"
        : "";

      const html = \`
        <div style="border:2px solid #800000;border-radius:6px;overflow:hidden;font-family:Signika,sans-serif;">
          <div style="background:#800000;color:#f5e6c8;padding:6px 10px;font-weight:bold;font-size:14px;">
            Tesouro — ND \${esc(nd)} <span style="font-weight:normal;font-size:12px;">(\${esc(multLabels[effectiveMult] || effectiveMult)})</span>
          </div>
          <div style="padding:8px 10px;background:rgba(245,230,200,0.22);">
            \${noteExtra}
            <div style="margin-top:4px;"><strong>Dinheiro:</strong>\${moneyHtml.join("")}</div>
            <hr style="border-color:rgba(128,0,0,0.25);margin:6px 0;" />
            <div><strong>Itens:</strong>\${itemHtml.join("")}</div>
            \${packWarn}
            <div style="font-size:10px;opacity:0.75;margin-top:6px;">Fonte: Tormenta 20 — Livro Básico (JdA), Tabela 8-1 (pp. 327–329).</div>
          </div>
        </div>
      \`;

      await ChatMessage.create({
        content: html,
        speaker: ChatMessage.getSpeaker(),
        whisper: whisperGm ? ChatMessage.getWhisperRecipients("GM") : []
      });
    };

    const ndOpts = ND_LIST.map((n) => '<option value="' + esc(n) + '"' + (n === "1" ? " selected" : "") + '>ND ' + esc(n) + '</option>').join("");
    const content = \`
      <form style="display:flex;flex-direction:column;gap:10px;">
        <p style="margin:0;font-size:12px;opacity:0.85;">Tabela 8-1 do Livro Básico (JdA) com sorteio automático nas tabelas 8-2 a 8-15 quando carregadas.</p>
        <div style="display:flex;gap:10px;">
          <label style="flex:1;"><strong>Nível de Desafio:</strong>
            <select id="t20-nd" style="width:100%;margin-top:3px;">\${ndOpts}</select>
          </label>
          <label style="flex:1;"><strong>Tesouro da Criatura:</strong>
            <select id="t20-mult" style="width:100%;margin-top:3px;">
              <option value="padrao" selected>Padrão</option>
              <option value="metade">Metade (dinheiro ÷2)</option>
              <option value="dobro">Dobro (2× colunas)</option>
              <option value="nenhum">Nenhum</option>
            </select>
          </label>
        </div>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" id="t20-whisper" checked />
          <span>Sussurrar resultado apenas ao Mestre (GM)</span>
        </label>
      </form>
    \`;

    new DialogCls({
      title: "Gerador de Tesouro por ND (Tabela 8-1)",
      content,
      buttons: {
        roll: {
          label: "Sortear Tesouro",
          callback: async (html) => {
            const root = html[0] || html;
            const nd = root.querySelector("#t20-nd").value;
            const mult = root.querySelector("#t20-mult").value;
            const whisperGm = root.querySelector("#t20-whisper").checked;
            await generateTreasure(nd, mult, whisperGm);
          }
        },
        close: { label: "Fechar" }
      },
      default: "roll"
    }, { width: 420 }).render(true);
  } catch (err) {
    console.error("[PUB-LIVRO-BASICO][Tesouro]", err);
    ui.notifications?.error("Erro no Gerador de Tesouro: " + (err?.message || err));
  }
})();`;
}

function buildAventurasCommand() {
  return `/**
 * Gerador de Aventuras & Perigos — Tabelas 6-2 a 6-6 (Livro Básico JdA, pp. 263–279)
 * Sorteia diretamente de compendios-para-t20.pub-livro-base-tabelas com fallback completo do JdA.
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const TABLE_PACK_ID = "compendios-para-t20.pub-livro-base-tabelas";
    const DialogCls = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
    if (!DialogCls) {
      ui.notifications.error("Classe Dialog não disponível neste ambiente Foundry.");
      return;
    }

    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

    // Fallbacks fiéis ao Livro Básico (JdA) caso alguma RollTable não esteja disponível
    const MASMORRAS = [
      "Complexo de cavernas subterrâneas", "Mina abandonada", "Templo de um deus maligno",
      "Esgotos da cidade", "Castelo de um déspota", "Torre de um mago louco",
      "Moinho da vila", "Armazém no porto", "Ruínas de uma civilização perdida",
      "Fortaleza anã abandonada", "Mansão assombrada", "Prisão da cidade",
      "Caverna submersa", "Gruta usada como covil por um monstro", "Biblioteca mágica",
      "Galeão encalhado", "Labirinto feito para proteger um tesouro", "Manicômio repleto de vilões insanos",
      "Vulcão inativo", "Castelo nas nuvens"
    ];

    const PORTAS = [
      { tipo: "Madeira", rd: 5, pv: 20, cd: 15 },
      { tipo: "Madeira reforçada", rd: 5, pv: 30, cd: 20 },
      { tipo: "Pedra", rd: 8, pv: 100, cd: 25 },
      { tipo: "Ferro", rd: 10, pv: 100, cd: 25 },
      { tipo: "Grade", rd: 10, pv: 60, cd: 20 }
    ];

    const VIAGENS = [
      { disl: "4,5m", hora: "2,25 km", dia: "18 km" },
      { disl: "6m", hora: "3 km", dia: "24 km" },
      { disl: "7,5m", hora: "3,75 km", dia: "30 km" },
      { disl: "9m", hora: "4,5 km", dia: "36 km" },
      { disl: "12m", hora: "6 km", dia: "48 km" }
    ];

    const PERSEGUICOES = [
      { min: 1, max: 6, ev: "Nenhum", teste: "—", ex: "—" },
      { min: 7, max: 8, ev: "Obstáculo", teste: "Força CD 15", ex: "Pilha de caixotes bloqueia o caminho." },
      { min: 9, max: 10, ev: "Obstáculo", teste: "Acrobacia CD 20", ex: "Frutas caídas deixam o piso escorregadio." },
      { min: 11, max: 12, ev: "Obstáculo", teste: "Reflexos CD 20", ex: "Barris rolam pela rua." },
      { min: 13, max: 14, ev: "Obstáculo", teste: "Intimidação CD 20", ex: "Multidão impede a passagem." },
      { min: 15, max: 16, ev: "Atalho", teste: "Adestramento CD 20", ex: "Carroça na qual se pode tentar subir." },
      { min: 17, max: 18, ev: "Atalho", teste: "Força CD 15", ex: "Caminho mais curto, mas bloqueado." },
      { min: 19, max: 20, ev: "Atalho", teste: "Percepção CD 20", ex: "Ruelas labirínticas, nas quais se pode cortar caminho ou se perder." }
    ];

    const BUSCAS = [
      null, null,
      ["Misticismo", "Decifrar uma runa"],
      ["Adestramento", "Acalmar uma fera"],
      ["Conhecimento", "Traduzir um texto antigo"],
      ["Enganação", "Participar de uma intriga"],
      ["Cura", "Tratar um veneno"],
      ["Iniciativa", "Perseguir um bandido"],
      ["Intimidação", "Negociar com um criminoso"],
      ["Investigação", "Descobrir uma localização"],
      ["Reflexos", "Evitar um desmoronamento"],
      ["Atletismo", "Escalar um penhasco"],
      ["Percepção", "Evitar uma emboscada"],
      ["Sobrevivência", "Atravessar os ermos"],
      ["Fortitude", "Tolerar clima ruim"],
      ["Diplomacia", "Negociar com um mercador"],
      ["Furtividade", "Infiltrar-se num lugar"],
      ["Acrobacia", "Atravessar uma ravina"],
      ["Intuição", "Elucidar um enigma"],
      ["Vontade", "Resistir a uma maldição"],
      ["Luta", "Defender-se de um monstro"],
      ["Jogatina", "Apostar com as fadas"],
      ["Nobreza", "Participar de um baile"],
      ["Religião", "Entender um presságio"],
      ["Guerra", "Atravessar um campo de batalha"]
    ];

    const findTable = async (codeNum, fallbackRegex) => {
      const pack = game.packs.get(TABLE_PACK_ID);
      if (!pack) return null;
      const idx = await pack.getIndex();
      const arr = Array.from(idx);
      const hit = arr.find((t) => new RegExp("\\\\b" + codeNum + "\\\\b").test(t.name)) ||
        (fallbackRegex ? arr.find((t) => fallbackRegex.test(t.name)) : null);
      return hit ? await pack.getDocument(hit._id) : null;
    };

    const drawOrFallback = async (codeNum, regex, fallbackFn) => {
      const tbl = await findTable(codeNum, regex);
      if (tbl) {
        const res = await tbl.roll();
        const txt = (res.results || []).map((r) => r.text || r.name).join(" / ");
        const link = "@UUID[Compendium." + TABLE_PACK_ID + ".RollTable." + tbl._id + "]{" + esc(tbl.name) + "}";
        return { header: link, body: esc(txt) + " <em>(rolagem: " + res.roll.total + ")</em>" };
      }
      return fallbackFn();
    };

    const postCard = async (title, innerHtml, whisperGm) => {
      const html = \`
        <div style="border:2px solid #800000;border-radius:6px;overflow:hidden;font-family:Signika,sans-serif;">
          <div style="background:#800000;color:#f5e6c8;padding:5px 10px;font-weight:bold;">\${esc(title)}</div>
          <div style="padding:8px 10px;background:rgba(245,230,200,0.2);">\${innerHtml}</div>
        </div>
      \`;
      await ChatMessage.create({
        content: html,
        speaker: ChatMessage.getSpeaker(),
        whisper: whisperGm ? ChatMessage.getWhisperRecipients("GM") : []
      });
    };

    const rollMasmorra = async () => drawOrFallback("6-2", /ideias?\\s+de\\s+masmorras?/i, async () => {
      const r = await (new Roll("1d20")).evaluate();
      const tamR = await (new Roll("1d3")).evaluate();
      const tams = ["Pequena (3–6 salas)", "Média (7–20 salas, até 1 obj. secundário)", "Grande (21–50 salas, até 3 obj. secundários)"];
      return {
        header: "Tabela 6-2: Ideias de Masmorras (p. 263)",
        body: "<strong>1d20 = " + r.total + ":</strong> " + esc(MASMORRAS[r.total - 1]) + "<br/><em>Sugestão de tamanho:</em> " + tams[tamR.total - 1]
      };
    });

    const rollPorta = async () => drawOrFallback("6-3", /portas?/i, async () => {
      const r = await (new Roll("1d" + PORTAS.length)).evaluate();
      const p = PORTAS[r.total - 1];
      return {
        header: "Tabela 6-3: Portas (p. 265)",
        body: "<strong>" + esc(p.tipo) + "</strong> — RD " + p.rd + " | PV " + p.pv + " | CD Força " + p.cd + " (falha por 5+: 1d6 impacto)"
      };
    });

    const rollViagem = async (speedIdx) => {
      const v = VIAGENS[speedIdx] || VIAGENS[3];
      const tbl = await findTable("6-4", /viagens?/i);
      const tblLine = tbl
        ? "<br/><em>Compêndio:</em> @UUID[Compendium." + TABLE_PACK_ID + ".RollTable." + tbl._id + "]{" + esc(tbl.name) + "}"
        : "";
      return {
        header: "Tabela 6-4: Viagens (p. 270)",
        body: "<strong>Deslocamento " + v.disl + ":</strong> " + v.hora + " / hora | <strong>" + v.dia + " / dia</strong> (8h de marcha)" + tblLine
      };
    };

    const rollPerseguicao = async () => drawOrFallback("6-5", /persegui[cç][oõ]es/i, async () => {
      const r = await (new Roll("1d20")).evaluate();
      const hit = PERSEGUICOES.find((x) => r.total >= x.min && r.total <= x.max) || PERSEGUICOES[0];
      return {
        header: "Tabela 6-5: Eventos de Perseguições (p. 274)",
        body: "<strong>1d20 = " + r.total + " — " + esc(hit.ev) + "</strong> (" + esc(hit.teste) + ")<br/>" + esc(hit.ex)
      };
    });

    const rollBusca = async () => drawOrFallback("6-6", /desafios?\\s+de\\s+buscas?/i, async () => {
      const r = await (new Roll("2d12")).evaluate();
      const hit = BUSCAS[r.total] || BUSCAS[2];
      return {
        header: "Tabela 6-6: Desafios de Buscas (p. 279)",
        body: "<strong>2d12 = " + r.total + " — " + esc(hit[0]) + ":</strong> " + esc(hit[1])
      };
    });

    const viagemOpts = VIAGENS.map((v, i) => '<option value="' + i + '"' + (i === 3 ? " selected" : "") + '>' + v.disl + ' (' + v.hora + '/h • ' + v.dia + '/dia)</option>').join("");

    const content = \`
      <div style="display:flex;flex-direction:column;gap:8px;min-width:440px;">
        <p style="margin:0;font-size:12px;opacity:0.85;">Sorteia nas tabelas <strong>6-2 a 6-6</strong> do compêndio (ou usa dados exatos do Livro Básico JdA como fallback).</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" data-act="masmorra">Ideia de Masmorra (6-2)</button>
          <button type="button" data-act="porta">Tipo de Porta (6-3)</button>
          <button type="button" data-act="perseguicao">Evento Perseguição (6-5)</button>
          <button type="button" data-act="busca">Desafio de Busca (6-6)</button>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <select id="t20-viagem-spd" style="flex:1;">\${viagemOpts}</select>
          <button type="button" data-act="viagem" style="width:auto;padding:4px 10px;">Viagem (6-4)</button>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-act="tudo" style="flex:1;font-weight:bold;">Gerar Cena Completa (6-2 + 6-3 + 6-5 + 6-6)</button>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-act="portas-ref" style="flex:1;font-size:11px;">Postar Tabela Completa de Portas</button>
          <button type="button" data-act="viagem-ref" style="flex:1;font-size:11px;">Postar Tabela Completa de Viagens</button>
        </div>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;">
          <input type="checkbox" id="t20-av-whisper" checked />
          <span>Sussurrar resultado apenas ao Mestre (GM)</span>
        </label>
        <div id="t20-av-preview" style="font-size:12px;padding:6px 8px;border:1px dashed rgba(128,0,0,0.4);border-radius:4px;min-height:36px;opacity:0.9;">
          Clique em um botão acima para sortear.
        </div>
      </div>
    \`;

    new DialogCls({
      title: "Gerador de Aventuras & Perigos (Tabelas 6-2 a 6-6)",
      content,
      buttons: {
        close: { label: "Fechar" }
      },
      default: "close",
      render: (html) => {
        const root = html[0] || html;
        const preview = root.querySelector("#t20-av-preview");
        const whisperChk = root.querySelector("#t20-av-whisper");
        const speedSel = root.querySelector("#t20-viagem-spd");

        const handle = async (act) => {
          const w = whisperChk.checked;
          if (act === "masmorra") {
            const res = await rollMasmorra();
            preview.innerHTML = "<strong>" + res.header + "</strong><br/>" + res.body;
            await postCard("Ideia de Masmorra (6-2)", "<div><strong>" + res.header + "</strong><br/>" + res.body + "</div>", w);
          } else if (act === "porta") {
            const res = await rollPorta();
            preview.innerHTML = "<strong>" + res.header + "</strong><br/>" + res.body;
            await postCard("Porta (6-3)", "<div><strong>" + res.header + "</strong><br/>" + res.body + "</div>", w);
          } else if (act === "viagem") {
            const res = await rollViagem(Number(speedSel.value));
            preview.innerHTML = "<strong>" + res.header + "</strong><br/>" + res.body;
            await postCard("Taxa de Viagem (6-4)", "<div><strong>" + res.header + "</strong><br/>" + res.body + "</div>", w);
          } else if (act === "perseguicao") {
            const res = await rollPerseguicao();
            preview.innerHTML = "<strong>" + res.header + "</strong><br/>" + res.body;
            await postCard("Evento de Perseguição (6-5)", "<div><strong>" + res.header + "</strong><br/>" + res.body + "</div>", w);
          } else if (act === "busca") {
            const res = await rollBusca();
            preview.innerHTML = "<strong>" + res.header + "</strong><br/>" + res.body;
            await postCard("Desafio de Busca (6-6)", "<div><strong>" + res.header + "</strong><br/>" + res.body + "</div>", w);
          } else if (act === "tudo") {
            const [m, p, pe, b] = await Promise.all([rollMasmorra(), rollPorta(), rollPerseguicao(), rollBusca()]);
            const inner = [m, p, pe, b].map((x) => "<p style='margin:4px 0;'><strong>" + x.header + "</strong><br/>" + x.body + "</p>").join("<hr style='border-color:rgba(128,0,0,0.2);'/>");
            preview.innerHTML = inner;
            await postCard("Cena de Aventura Completa (6-2 a 6-6)", inner, w);
          } else if (act === "portas-ref") {
            const rows = PORTAS.map((p) => "<tr><td>" + esc(p.tipo) + "</td><td style='text-align:center;'>" + p.rd + "</td><td style='text-align:center;'>" + p.pv + "</td><td style='text-align:center;'>" + p.cd + "</td></tr>").join("");
            const tbl = "<table style='width:100%;font-size:12px;'><thead><tr><th style='text-align:left;'>Tipo</th><th>RD</th><th>PV</th><th>CD</th></tr></thead><tbody>" + rows + "</tbody></table>";
            preview.innerHTML = tbl;
            await postCard("Tabela 6-3: Portas (p. 265)", tbl, w);
          } else if (act === "viagem-ref") {
            const rows = VIAGENS.map((v) => "<tr><td>" + v.disl + "</td><td style='text-align:center;'>" + v.hora + "</td><td style='text-align:center;'>" + v.dia + "</td></tr>").join("");
            const tbl = "<table style='width:100%;font-size:12px;'><thead><tr><th style='text-align:left;'>Deslocamento</th><th>Por hora</th><th>Por dia</th></tr></thead><tbody>" + rows + "</tbody></table>";
            preview.innerHTML = tbl;
            await postCard("Tabela 6-4: Viagens (p. 270)", tbl, w);
          }
        };

        root.querySelectorAll("button[data-act]").forEach((btn) => {
          btn.addEventListener("click", () => handle(btn.dataset.act));
        });
      }
    }, { width: 490, resizable: true }).render(true);
  } catch (err) {
    console.error("[PUB-LIVRO-BASICO][Aventuras]", err);
    ui.notifications?.error("Erro no Gerador de Aventuras: " + (err?.message || err));
  }
})();`;
}

function buildCondicoesCommand() {
  return `/**
 * Guia Rápido de Condições & Dificuldades (Tormenta 20 — Livro Básico JdA)
 * Condições literais do Apêndice (pp. 394–395 / PDF pp. 400–401) + Tabela 5-1: Dificuldades (p. 220 / PDF p. 226).
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const DialogCls = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
    if (!DialogCls) {
      ui.notifications.error("Classe Dialog não disponível neste ambiente Foundry.");
      return;
    }

    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
    const norm = (s) => String(s ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .trim();

    // 35 condições literais de apendice-condicoes.txt (PDF pp. 400–401 / JdA pp. 394–395)
    const CONDICOES = [
      { nome: "Abalado", tipo: "Medo", texto: "O personagem sofre –2 em testes de perícia. Se ficar abalado novamente, em vez disso fica apavorado." },
      { nome: "Agarrado", tipo: "Movimento", texto: "O personagem fica desprevenido e imóvel, sofre –2 em testes de ataque e só pode atacar com armas leves. Ataques à distância contra um alvo envolvido em uma manobra agarrar têm 50% de chance de acertar o alvo errado." },
      { nome: "Alquebrado", tipo: "Mental", texto: "O custo em pontos de mana das habilidades do personagem aumenta em +1." },
      { nome: "Apavorado", tipo: "Medo", texto: "O personagem sofre –5 em testes de perícia e não pode se aproximar voluntariamente da fonte do medo." },
      { nome: "Atordoado", tipo: "Mental", texto: "O personagem fica desprevenido e não pode fazer ações." },
      { nome: "Caído", tipo: "", texto: "O personagem sofre –5 na Defesa contra ataques corpo a corpo e recebe +5 na Defesa contra ataques à distância (cumulativos com outras condições). Além disso, sofre –5 em ataques corpo a corpo e seu deslocamento é reduzido a 1,5m." },
      { nome: "Cego", tipo: "Sentidos", texto: "O personagem fica desprevenido e lento, não pode fazer testes de Percepção para observar e sofre –5 em testes de perícias baseadas em Força ou Destreza. Todos os alvos de seus ataques recebem camuflagem total. Você é considerado cego enquanto estiver em uma área de escuridão total, a menos que algo lhe permita perceber no escuro." },
      { nome: "Confuso", tipo: "Mental", texto: "O personagem comporta-se de modo aleatório. Role 1d6 no início de seus turnos: 1) Movimenta-se em uma direção escolhida por uma rolagem de 1d8; 2-3) Não pode fazer ações, e fica balbuciando incoerentemente; 4-5) Usa a arma que estiver empunhando para atacar a criatura mais próxima, ou a si mesmo se estiver sozinho (nesse caso, apenas role o dano); 6) A condição termina e pode agir normalmente." },
      { nome: "Debilitado", tipo: "", texto: "O personagem sofre –5 em testes de Força, Destreza e Constituição e de perícias baseadas nesses atributos. Se o personagem ficar debilitado novamente, em vez disso fica inconsciente." },
      { nome: "Desprevenido", tipo: "", texto: "O personagem sofre –5 na Defesa e em Reflexos. Você fica desprevenido contra inimigos que não possa perceber." },
      { nome: "Doente", tipo: "Metabolismo", texto: "Sob efeito de uma doença." },
      { nome: "Em Chamas", tipo: "", texto: "O personagem está pegando fogo. No início de seus turnos, sofre 1d6 pontos de dano de fogo. O personagem pode gastar uma ação padrão para apagar o fogo com as mãos. Imersão em água também apaga as chamas." },
      { nome: "Enfeitiçado", tipo: "Mental", texto: "O personagem se torna prestativo em relação à fonte da condição. Ele não fica sob controle da fonte, mas percebe suas palavras e ações da maneira mais favorável possível. A fonte da condição recebe +10 em testes de Diplomacia com o personagem." },
      { nome: "Enjoado", tipo: "Metabolismo", texto: "O personagem só pode realizar uma ação padrão ou de movimento (não ambas) por rodada. Ele pode gastar uma ação padrão para fazer uma investida, mas pode avançar no máximo seu deslocamento (e não o dobro)." },
      { nome: "Enredado", tipo: "Movimento", texto: "O personagem fica lento, vulnerável e sofre –2 em testes de ataque." },
      { nome: "Envenenado", tipo: "Veneno", texto: "O efeito desta condição varia de acordo com o veneno. Pode ser perda de vida recorrente ou outra condição (como fraco ou enjoado). Perda de vida recorrente por venenos é cumulativa." },
      { nome: "Esmorecido", tipo: "Mental", texto: "O personagem sofre –5 em testes de Inteligência, Sabedoria e Carisma e de perícias baseadas nesses atributos." },
      { nome: "Exausto", tipo: "Cansaço", texto: "O personagem fica debilitado, lento e vulnerável. Se ficar exausto novamente, em vez disso fica inconsciente." },
      { nome: "Fascinado", tipo: "Mental", texto: "Com a atenção presa em alguma coisa. O personagem sofre –5 em Percepção e não pode fazer ações, exceto observar aquilo que o fascinou. Esta condição é anulada por ações hostis contra o personagem ou se o que o fascinou não estiver mais visível. Balançar uma criatura fascinada para tirá-la desse estado gasta uma ação padrão." },
      { nome: "Fatigado", tipo: "Cansaço", texto: "O personagem fica fraco e vulnerável. Se ficar fatigado novamente, em vez disso fica exausto." },
      { nome: "Fraco", tipo: "", texto: "O personagem sofre –2 em testes de Força, Destreza e Constituição e de perícias baseadas nesses atributos. Se ficar fraco novamente, em vez disso fica debilitado." },
      { nome: "Frustrado", tipo: "Mental", texto: "O personagem sofre –2 em testes de Inteligência, Sabedoria e Carisma e de perícias baseadas nesses atributos. Se ficar frustrado novamente, em vez disso fica esmorecido." },
      { nome: "Imóvel", tipo: "Movimento", texto: "Todas as formas de deslocamento do personagem são reduzidas a 0m." },
      { nome: "Inconsciente", tipo: "", texto: "O personagem fica indefeso e não pode fazer ações, incluindo reações (mas ainda pode fazer testes que sejam naturalmente feitos quando se está inconsciente, como testes de Constituição para estabilizar sangramento). Balançar uma criatura para acordá-la gasta uma ação padrão." },
      { nome: "Indefeso", tipo: "", texto: "O personagem fica desprevenido, mas sofre –10 na Defesa, falha automaticamente em testes de Reflexos e pode sofrer golpes de misericórdia." },
      { nome: "Lento", tipo: "Movimento", texto: "Todas as formas de deslocamento do personagem são reduzidas à metade (arredonde para baixo para o primeiro incremento de 1,5m) e ele não pode correr ou fazer investidas." },
      { nome: "Ofuscado", tipo: "Sentidos", texto: "O personagem sofre –2 em testes de ataque e de Percepção." },
      { nome: "Paralisado", tipo: "Movimento", texto: "Fica imóvel e indefeso e só pode realizar ações puramente mentais." },
      { nome: "Pasmo", tipo: "Mental", texto: "Não pode fazer ações." },
      { nome: "Petrificado", tipo: "Metamorfose", texto: "O personagem fica inconsciente e recebe redução de dano 8." },
      { nome: "Sangrando", tipo: "Metabolismo", texto: "No início de seu turno, o personagem deve fazer um teste de Constituição (CD 15). Se falhar, perde 1d6 pontos de vida e continua sangrando. Se passar, remove essa condição." },
      { nome: "Sobrecarregado", tipo: "Movimento", texto: "O personagem sofre penalidade de armadura –5 e seu deslocamento é reduzido em –3m." },
      { nome: "Surdo", tipo: "Sentidos", texto: "O personagem não pode fazer testes de Percepção para ouvir e sofre –5 em testes de Iniciativa. Além disso, é considerado em condição ruim para lançar magias." },
      { nome: "Surpreendido", tipo: "", texto: "O personagem fica desprevenido e não pode fazer ações." },
      { nome: "Vulnerável", tipo: "", texto: "O personagem sofre –2 na Defesa." }
    ];

    // Tabela 5-1: Dificuldades (JdA p. 220 / PDF p. 226)
    const DIFICULDADES = [
      { tarefa: "Fácil*", cd: 5, exemplo: "Subir uma encosta íngreme (Atletismo)" },
      { tarefa: "Média", cd: 10, exemplo: "Ouvir um guarda se aproximando (Percepção)" },
      { tarefa: "Difícil", cd: 15, exemplo: "Estancar um sangramento (Cura)" },
      { tarefa: "Desafiadora", cd: 20, exemplo: "Nadar contra uma correnteza (Atletismo)" },
      { tarefa: "Formidável", cd: 25, exemplo: "Sabotar uma armadilha complexa (Ladinagem)" },
      { tarefa: "Heroica", cd: 30, exemplo: "Decifrar um pergaminho antigo em um idioma morto (Conhecimento)" },
      { tarefa: "Quase Impossível", cd: 40, exemplo: "Fabricar uma “obra-prima”, ou seja, um item com quatro melhorias (Ofício)" }
    ];

    const TIPOS = [...new Set(CONDICOES.map((c) => c.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const tipoOpts = [
      '<option value="">Todos os tipos (' + CONDICOES.length + ')</option>',
      ...TIPOS.map((t) => '<option value="' + esc(t) + '">' + esc(t) + '</option>'),
      '<option value="__sem__">Sem tipo específico</option>'
    ].join("");

    const diffRowsHtml = DIFICULDADES.map((d) =>
      "<tr><td style='padding:3px 6px;font-weight:bold;'>" + esc(d.tarefa) +
      "</td><td style='padding:3px 6px;text-align:center;font-weight:bold;color:#800000;'>" + d.cd +
      "</td><td style='padding:3px 6px;'>" + esc(d.exemplo) + "</td></tr>"
    ).join("");

    const sendCondChat = async (cond, whisperOnly) => {
      const tipoBadge = cond.tipo ? " <em style='font-weight:normal;font-size:11px;'>(" + esc(cond.tipo) + ")</em>" : "";
      const html = \`
        <div style="border-left:4px solid #800000;padding:6px 10px;background:rgba(245,230,200,0.22);border-radius:0 4px 4px 0;">
          <div style="font-weight:bold;color:#800000;font-size:13px;">\${esc(cond.nome)}\${tipoBadge}</div>
          <div style="font-size:12px;margin-top:2px;">\${esc(cond.texto)}</div>
          <div style="font-size:10px;opacity:0.7;margin-top:4px;">Fonte: Tormenta 20 — Livro Básico (JdA), pp. 394–395.</div>
        </div>
      \`;
      await ChatMessage.create({
        content: html,
        speaker: ChatMessage.getSpeaker(),
        whisper: whisperOnly ? ChatMessage.getWhisperRecipients("GM") : []
      });
    };

    const sendDiffChat = async (whisperOnly) => {
      const html = \`
        <div style="border:2px solid #800000;border-radius:6px;overflow:hidden;font-family:Signika,sans-serif;">
          <div style="background:#800000;color:#f5e6c8;padding:5px 10px;font-weight:bold;">Tabela 5-1: Dificuldades (JdA, p. 220)</div>
          <div style="padding:6px 8px;background:rgba(245,230,200,0.2);">
            <table style="width:100%;font-size:11px;border-collapse:collapse;">
              <thead><tr><th style="text-align:left;padding:2px 6px;">Tarefa</th><th style="padding:2px 6px;">CD</th><th style="text-align:left;padding:2px 6px;">Exemplo</th></tr></thead>
              <tbody>\${diffRowsHtml}</tbody>
            </table>
            <div style="font-size:10px;opacity:0.8;margin-top:4px;">*Testes fáceis aparecem para fornecer senso de escala; o mestre pode conceder sucesso automático para acelerar o jogo.</div>
          </div>
        </div>
      \`;
      await ChatMessage.create({
        content: html,
        speaker: ChatMessage.getSpeaker(),
        whisper: whisperOnly ? ChatMessage.getWhisperRecipients("GM") : []
      });
    };

    const content = \`
      <div style="display:flex;flex-direction:column;gap:8px;min-width:520px;max-height:70vh;">
        <p style="margin:0;font-size:11px;opacity:0.85;">
          <em>Condições com os mesmos efeitos não se acumulam; aplique apenas os mais severos. A menos que especificado o contrário, condições terminam no fim da cena.</em>
        </p>
        <div style="display:flex;gap:8px;align-items:center;">
          <input type="text" id="t20-cond-q" placeholder="Filtrar condição ou efeito (ex.: Defesa, medo, 1d6, deslocamento)..." style="flex:2;padding:5px 8px;" />
          <select id="t20-cond-tipo" style="flex:1;padding:5px 6px;">\${tipoOpts}</select>
        </div>
        <div id="t20-cond-list" style="overflow-y:auto;max-height:38vh;border:1px solid rgba(128,0,0,0.35);border-radius:4px;padding:6px;display:flex;flex-direction:column;gap:5px;"></div>
        <details open style="border:1px solid rgba(128,0,0,0.3);border-radius:4px;padding:6px;">
          <summary style="cursor:pointer;font-weight:bold;color:#800000;">Tabela 5-1: Dificuldades (p. 220)</summary>
          <table style="width:100%;font-size:11px;border-collapse:collapse;margin-top:4px;">
            <thead><tr><th style="text-align:left;padding:2px 6px;">Tarefa</th><th style="padding:2px 6px;">CD</th><th style="text-align:left;padding:2px 6px;">Exemplo</th></tr></thead>
            <tbody>\${diffRowsHtml}</tbody>
          </table>
          <div style="font-size:10px;opacity:0.75;margin-top:3px;">*Normalmente não exigidos — o mestre pode considerar sucesso automático para acelerar o jogo.</div>
          <div style="display:flex;gap:6px;margin-top:6px;">
            <button type="button" id="t20-diff-whisper" style="flex:1;">Sussurrar Tabela 5-1 ao GM</button>
            <button type="button" id="t20-diff-chat" style="flex:1;">Publicar Tabela 5-1 no Chat</button>
          </div>
        </details>
      </div>
    \`;

    new DialogCls({
      title: "Guia Rápido de Condições & Dificuldades (JdA)",
      content,
      buttons: {
        close: { label: "Fechar" }
      },
      default: "close",
      render: (html) => {
        const root = html[0] || html;
        const qEl = root.querySelector("#t20-cond-q");
        const tEl = root.querySelector("#t20-cond-tipo");
        const listEl = root.querySelector("#t20-cond-list");

        const renderConds = () => {
          const q = norm(qEl.value);
          const t = tEl.value;
          const matches = CONDICOES.filter((c) => {
            if (t === "__sem__" && c.tipo !== "") return false;
            if (t && t !== "__sem__" && c.tipo !== t) return false;
            if (q && !norm(c.nome + " " + c.tipo + " " + c.texto).includes(q)) return false;
            return true;
          });

          if (!matches.length) {
            listEl.innerHTML = "<div style='padding:6px;opacity:0.75;'>Nenhuma condição encontrada.</div>";
            return;
          }

          listEl.innerHTML = matches.map((c, idx) => \`
            <div style="padding:5px 7px;border-bottom:1px solid rgba(128,128,128,0.2);display:flex;gap:8px;align-items:flex-start;">
              <div style="flex:1;">
                <strong style="color:#800000;">\${esc(c.nome)}</strong>\${c.tipo ? ' <em style="font-size:11px;opacity:0.8;">(' + esc(c.tipo) + ')</em>' : ""}
                <div style="font-size:12px;margin-top:2px;">\${esc(c.texto)}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:3px;flex-shrink:0;">
                <button type="button" class="t20-cw" data-name="\${esc(c.nome)}" style="width:auto;padding:2px 7px;font-size:11px;" title="Sussurrar ao GM">GM</button>
                <button type="button" class="t20-cc" data-name="\${esc(c.nome)}" style="width:auto;padding:2px 7px;font-size:11px;" title="Publicar no Chat">Chat</button>
              </div>
            </div>
          \`).join("");

          listEl.querySelectorAll(".t20-cw").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const cond = CONDICOES.find((x) => x.nome === btn.dataset.name);
              if (cond) await sendCondChat(cond, true);
            });
          });
          listEl.querySelectorAll(".t20-cc").forEach((btn) => {
            btn.addEventListener("click", async () => {
              const cond = CONDICOES.find((x) => x.nome === btn.dataset.name);
              if (cond) await sendCondChat(cond, false);
            });
          });
        };

        qEl.addEventListener("input", renderConds);
        tEl.addEventListener("change", renderConds);
        root.querySelector("#t20-diff-whisper").addEventListener("click", () => sendDiffChat(true));
        root.querySelector("#t20-diff-chat").addEventListener("click", () => sendDiffChat(false));
        renderConds();
        qEl.focus();
      }
    }, { width: 590, resizable: true }).render(true);
  } catch (err) {
    console.error("[PUB-LIVRO-BASICO][Condicoes]", err);
    ui.notifications?.error("Erro no Guia de Condições: " + (err?.message || err));
  }
})();`;
}

function buildMacros() {
  return [
    {
      name: 'Buscador Rápido — Livro Básico (JdA)',
      type: 'script',
      img: ICONS.livro,
      command: buildBuscadorCommand()
    },
    {
      name: 'Gerador de Tesouro por ND (Tabela 8-1)',
      type: 'script',
      img: ICONS.gema,
      command: buildTesouroCommand()
    },
    {
      name: 'Gerador de Aventuras & Perigos (Tabelas 6-2 a 6-6)',
      type: 'script',
      img: ICONS.destino,
      command: buildAventurasCommand()
    },
    {
      name: 'Guia Rápido de Condições & Dificuldades (JdA)',
      type: 'script',
      img: ICONS.svgScroll,
      command: buildCondicoesCommand()
    }
  ];
}

module.exports = buildMacros;
