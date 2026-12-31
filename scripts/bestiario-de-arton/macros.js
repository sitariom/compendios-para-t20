#!/usr/bin/env node
/**
 * 5 Macros Foundry VTT v13-safe para PUB-BESTIARIO-DE-ARTON.
 * Todas usam `async/try/catch`, `DialogV2` com fallback `Dialog` v1,
 * `new Roll().evaluate()` sem `{ async: true }` e ícones `.webp` verificados.
 */

const { ICONS, safeIcon } = require('./helpers');

const SHARED = `
  const esc = (v) => (foundry?.utils?.escapeHTML ? foundry.utils.escapeHTML(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const openDialog = async ({ title, content, okLabel = "Gerar", cancelLabel = "Cancelar" }) => {
    const DV2 = foundry?.applications?.api?.DialogV2;
    const html = '<form style="display:flex;flex-direction:column;gap:8px;">' + content + '</form>';
    const extract = (el) => {
      const form = el?.querySelector?.("form") || el;
      const out = {};
      if (!form?.elements) return out;
      for (const f of Array.from(form.elements)) {
        if (!f.name) continue;
        out[f.name] = f.type === "checkbox" ? Boolean(f.checked) : f.value;
      }
      return out;
    };
    if (DV2?.wait) {
      return await DV2.wait({
        window: { title },
        position: { width: 420 },
        content: html,
        buttons: [
          { action: "ok", label: okLabel, default: true, callback: (_e, b, d) => extract(b?.form || d?.element) },
          { action: "cancel", label: cancelLabel, callback: () => null }
        ],
        rejectClose: false
      });
    }
    const DV1 = globalThis.Dialog;
    if (!DV1) return null;
    return await new Promise((resolve) => {
      new DV1({
        title, content: html, default: "ok",
        buttons: {
          ok: { label: okLabel, callback: (jq) => resolve(extract(jq?.[0] || jq)) },
          cancel: { label: cancelLabel, callback: () => resolve(null) }
        },
        close: () => resolve(null)
      }).render(true);
    });
  };
  const card = (title, body) => '<div style="border-left:4px solid #800000;background:rgba(128,0,0,0.08);padding:8px 10px;border-radius:0 5px 5px 0;"><h3 style="margin:0 0 4px;">' + esc(title) + '</h3>' + body + '</div>';
  const drawFrom = async (tableName) => {
    const pack = game.packs.get("compendios-para-t20.pub-best-art-tabelas");
    if (!pack) throw new Error("Pack pub-best-art-tabelas não encontrado.");
    const idx = [...(await pack.getIndex())];
    const hit = idx.find((e) => e.name === tableName);
    if (!hit) throw new Error("Tabela não encontrada: " + tableName);
    const tbl = await pack.getDocument(hit._id);
    const draw = await tbl.draw({ displayChat: false });
    return draw.results?.[0]?.text || draw.results?.[0]?.description || "(Sem resultado)";
  };
`;

function buildMacros() {
  return [
    {
      name: 'Gerador de Mestre da Fonte (Bestiário de Arton)',
      type: 'script',
      img: safeIcon(ICONS.magia),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Gerador de Mestre da Fonte",
      content: '<label>Patamar do Chefe:<select name="pat"><option value="Iniciante|15|0">Iniciante (CD 15, sem RD extra)</option><option value="Veterano|25|5">Veterano (CD 25, RD 5)</option><option value="Campeão|30|10">Campeão (CD 30, RD 10)</option><option value="Lenda|35|20">Lenda (CD 35, RD 20)</option></select></label>'
    });
    if (!sel) return;
    const [pat, cd, rd] = String(sel.pat).split("|");
    const fonte = await drawFrom("Chefes Finais: Fontes de Poder (Mestre da Fonte)");
    const eman = await drawFrom("Chefes Finais: Emanações (Mestre da Fonte)");
    await ChatMessage.create({ content: card("Chefe Final — Mestre da Fonte (" + pat + ")", "<p><strong>Ajustes:</strong> 2× PV, +2 PM/ND, <em>Maior que a Morte</em>, RD " + rd + ", +2 ND (XP/tesouro), CD " + cd + ".</p><p><strong>Fonte:</strong> " + esc(fonte) + "</p><p><strong>Emanação:</strong> " + esc(eman) + "</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao gerar Mestre da Fonte: " + err.message);
  }
})();`
    },
    {
      name: 'Gerador de Vilão Modular (Bestiário de Arton)',
      type: 'script',
      img: safeIcon(ICONS.combate),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Gerador de Vilão Modular",
      content: '<label>Quantidade de Partes (3 a 5):<select name="qtd"><option value="3">3 partes (ND +0)</option><option value="4">4 partes (ND +1)</option><option value="5">5 partes (ND +2)</option></select></label>'
    });
    if (!sel) return;
    const qtd = Math.max(3, Math.min(5, Number(sel.qtd || 3)));
    const picked = [];
    for (let i = 0; i < qtd; i++) picked.push(await drawFrom("Chefes Finais: Partes do Vilão Modular"));
    await ChatMessage.create({ content: card("Chefe Final — Vilão Modular (" + qtd + " partes)", "<p>Não dobre PV; cada parte tem 40% dos PV do chefe e concede turno extra em iniciativa –5, –10…</p><ul>" + picked.map((p) => "<li>" + esc(p) + "</li>").join("") + "</ul>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao gerar Vilão Modular: " + err.message);
  }
})();`
    },
    {
      name: 'Sortear Encontro por ND (Bestiário de Arton)',
      type: 'script',
      img: safeIcon(ICONS.monstros),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Sortear Ameaça — Bestiário de Arton",
      content: '<label>ND desejado (ex.: 1/4, 1/2, 1 a 20, S — deixe vazio para qualquer):<input name="nd" type="text" placeholder="Qualquer" /></label>'
    });
    if (!sel) return;
    const targetNd = String(sel.nd || "").trim().toUpperCase();
    const pack = game.packs.get("compendios-para-t20.pub-best-art-ameacas");
    if (!pack) throw new Error("Pack pub-best-art-ameacas não encontrado.");
    const docs = await pack.getDocuments();
    const pool = docs.filter((a) => a.type === "npc" && (!targetNd || String(a.system?.attributes?.nd || "").toUpperCase() === targetNd));
    if (!pool.length) return ui.notifications.warn("Nenhuma criatura encontrada para ND " + targetNd);
    const r = await new Roll("1d" + pool.length).evaluate();
    const picked = pool[r.total - 1];
    await ChatMessage.create({ content: card("Encontro Sorteado", "<p><strong>" + esc(picked.name) + "</strong> (ND " + esc(picked.system?.attributes?.nd) + ")</p><p>@UUID[Compendium.compendios-para-t20.pub-best-art-ameacas.Actor." + picked.id + "]{" + esc(picked.name) + "}</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao sortear encontro: " + err.message);
  }
})();`
    },
    {
      name: 'Sortear Parceiro ou Familiar (Tabela A-2)',
      type: 'script',
      img: safeIcon(ICONS.natureza),
      command: `(async () => {
  try {
    ${SHARED}
    const res = await drawFrom("Tabela A-2: Parceiros e Familiares (Bestiário de Arton)");
    await ChatMessage.create({ content: card("Parceiro / Familiar Sorteado", "<p><strong>" + esc(res) + "</strong></p><p style='font-size:11px;opacity:.75;'>Tabela A-2 (p. 183, Errata p. 190)</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao sortear parceiro: " + err.message);
  }
})();`
    },
    {
      name: 'Calculadora de Dieta de Sangue (Vampiro)',
      type: 'script',
      img: safeIcon(ICONS.trevas),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Vampiro — Dieta & Fraquezas",
      content: '<label>Bênçãos Vampíricas possuídas (1 a 11):<input name="b" type="number" min="1" max="11" value="1" /></label><label>Tipo de sangue:<select name="tipo"><option value="Humanoide">Humanoide (sem efeito extra)</option><option value="Animal">Animal (fica fraco até beber outro sangue)</option><option value="Espírito">Espírito (+2 PM/patamar e +2 CD mágica por 24h)</option><option value="Monstro">Monstro (+1 For, –2 Car exceto Intimidação por 24h)</option></select></label>'
    });
    if (!sel) return;
    const b = Math.max(1, Math.min(11, Number(sel.b || 1)));
    const intervalo = Math.max(1, 7 - (b - 1));
    await ChatMessage.create({ content: card("Vampiro — " + b + " Bênção(s) Vampírica(s)", "<ul><li><strong>Sede de Sangue:</strong> 1 dose a cada <strong>" + intervalo + " dia(s)</strong>.</li><li><strong>Chamado das Trevas:</strong> –" + b + " em perícias se não dormir na terra.</li><li><strong>Sensibilidade ao Sol:</strong> ofuscado e <strong>" + b + "d6 PV/rodada</strong> ao sol direto.</li><li><strong>Último sangue consumido:</strong> " + esc(sel.tipo) + ".</li></ul>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro na calculadora vampírica: " + err.message);
  }
})();`
    },
    {
      name: 'Teste de Licantropia (Lua & Violência)',
      type: 'script',
      img: safeIcon(ICONS.monstros),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Licantropia — Resistência Noturna",
      okLabel: "Rolar Vontade",
      content: '<label>Testes anteriores desde a última transformação:<input name="prev" type="number" min="0" value="0" /></label><label>Bônus de Vontade do personagem:<input name="vont" type="number" value="5" /></label><label><input name="ativo" type="checkbox" /> Participou ativamente da violência (–5)</label><label><input name="ctrl" type="checkbox" /> Possui Controlar Licantropia (2d20, melhor)</label>'
    });
    if (!sel) return;
    const prev = Math.max(0, Number(sel.prev || 0));
    const vont = Number(sel.vont || 0);
    const cd = 25 + prev * 5;
    const pen = sel.ativo ? -5 : 0;
    const formula = (sel.ctrl ? "2d20kh" : "1d20") + (vont >= 0 ? "+" + vont : vont) + (pen ? String(pen) : "");
    const roll = await new Roll(formula).evaluate();
    const ok = roll.total >= cd;
    const status = ok
      ? "<span style='color:#006400;font-weight:bold;'>EVITOU a transformação!</span> (Próxima CD: " + (cd + 5) + ")"
      : "<span style='color:#800000;font-weight:bold;'>TRANSFORMOU-SE (Forma Híbrida)!</span> (CD reseta para 25)";
    await ChatMessage.create({ content: card("Teste de Licantropia (CD " + cd + ")", "<p><strong>Fórmula:</strong> " + esc(formula) + " = <strong>" + roll.total + "</strong></p><p>" + status + "</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro no teste de licantropia: " + err.message);
  }
})();`
    },
    {
      name: 'Gerador de Quimera Zumbi (3 Cabeças)',
      type: 'script',
      img: safeIcon(ICONS.trevas),
      command: `(async () => {
  try {
    ${SHARED}
    const picked = new Set();
    let guard = 0;
    while (picked.size < 3 && guard < 30) {
      picked.add(await drawFrom("Cabeças da Quimera Zumbi (Bestiário de Arton)"));
      guard++;
    }
    const list = Array.from(picked);
    await ChatMessage.create({ content: card("Quimera Zumbi — 3 Cabeças Sorteadas", "<ul>" + list.map((h) => "<li>" + esc(h) + "</li>").join("") + "</ul>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao sortear cabeças de Quimera Zumbi: " + err.message);
  }
})();`
    }
  ];
}

module.exports = buildMacros;
