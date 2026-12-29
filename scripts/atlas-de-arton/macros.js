#!/usr/bin/env node
/**
 * 5 Macros utilitárias Foundry VTT v13-safe para PUB-ATLAS-DE-ARTON.
 * Todas usam `async/try/catch`, `DialogV2` com fallback para `Dialog` v1,
 * `new Roll().evaluate()` sem `{ async: true }` e ícones `.webp` verificados.
 */

const { ICONS, safeIcon } = require('./helpers');

const SHARED = `
  const esc = (v) => (foundry?.utils?.escapeHTML ? foundry.utils.escapeHTML(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const openDialog = async ({ title, content, okLabel = "Rolar", cancelLabel = "Cancelar" }) => {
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
  const card = (title, body) => '<div style="border-left:4px solid #b08436;background:rgba(42,74,112,0.10);padding:8px 10px;border-radius:0 5px 5px 0;"><h3 style="margin:0 0 4px;">' + esc(title) + '</h3>' + body + '</div>';
`;

function buildMacros() {
  return [
    {
      name: 'Gerador de Origem Regional (Atlas de Arton)',
      type: 'script',
      img: safeIcon(ICONS.origem),
      command: `(async () => {
  try {
    ${SHARED}
    const pack = game.packs.get("compendios-para-t20.pub-atlas-art-tabelas");
    if (!pack) return ui.notifications.warn("Pack pub-atlas-art-tabelas não encontrado.");
    const idx = [...(await pack.getIndex())];
    const hit = idx.find((e) => e.name === "Origens Regionais de Arton (Aleatória)");
    if (!hit) return ui.notifications.warn("Tabela de Origens Regionais não encontrada.");
    const table = await pack.getDocument(hit._id);
    const draw = await table.draw({ displayChat: false });
    const txt = draw.results?.[0]?.text || draw.results?.[0]?.description || "(Sem resultado)";
    await ChatMessage.create({ content: card("Origem Regional Sorteada", "<p><strong>" + esc(txt) + "</strong></p><p style='font-size:11px;opacity:.75;'>Atlas de Arton (JdA), pp. 470–479</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro ao sortear Origem Regional: " + err.message);
  }
})();`
    },
    {
      name: 'Mercado de Vectora — Busca de Itens (CD Investigação)',
      type: 'script',
      img: safeIcon(ICONS.gema),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Mercado de Vectora — Buscar Item",
      content: '<label>Raridade:<select name="cd"><option value="20">Armas de fogo e munições (CD 20)</option><option value="25">Superiores 1–2 melhorias (CD 25)</option><option value="30">Superiores 3–4 ou mágicos menores (CD 30)</option><option value="35">Mágicos médios (CD 35)</option><option value="40">Mágicos maiores / específicos (CD 40)</option><option value="50">Artefatos (CD 50)</option></select></label>'
    });
    if (!sel) return;
    const cd = Number(sel.cd || 20);
    const actor = canvas?.tokens?.controlled?.[0]?.actor || game.user?.character;
    const bonus = Number(actor?.system?.pericias?.inve?.value ?? 0);
    const r = await new Roll("1d20+" + bonus).evaluate();
    const h = await new Roll("1d4+1").evaluate();
    const ok = r.total >= cd;
    await ChatMessage.create({ content: card("Mercado de Vectora (CD " + cd + ")", "<p><strong>Investigação:</strong> " + r.total + " (bônus " + bonus + ") — " + (ok ? "<span style='color:#2d8a4e;'><strong>Item encontrado!</strong></span>" : "<span style='color:#a84e24;'><strong>Indisponível nesta aventura.</strong></span>") + "</p><p><strong>Tempo gasto:</strong> " + h.total + " horas.</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro em Mercado de Vectora: " + err.message);
  }
})();`
    },
    {
      name: 'Área de Caos Arcano (Teste + Tabela 1d8)',
      type: 'script',
      img: safeIcon(ICONS.magia),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Área de Caos Arcano (Wynlla)",
      content: '<label>Custo total em PM da magia:<input type="number" name="pm" value="1" min="0" max="50" /></label>'
    });
    if (!sel) return;
    const cd = 25 + Number(sel.pm || 0);
    const actor = canvas?.tokens?.controlled?.[0]?.actor || game.user?.character;
    const bonus = Number(actor?.system?.pericias?.mist?.value ?? 0);
    const r = await new Roll("1d20+" + bonus).evaluate();
    let extra = "";
    if (r.total < cd) {
      const pack = game.packs.get("compendios-para-t20.pub-atlas-art-tabelas");
      const hit = pack ? [...(await pack.getIndex())].find((e) => e.name.includes("Área de Caos Arcano")) : null;
      if (hit) {
        const t = await pack.getDocument(hit._id);
        const draw = await t.draw({ displayChat: false });
        extra = "<p><strong>Efeito Colateral:</strong> " + esc(draw.results?.[0]?.text || draw.results?.[0]?.description || "") + "</p>";
      }
    }
    await ChatMessage.create({ content: card("Área de Caos Arcano (CD " + cd + ")", "<p><strong>Misticismo:</strong> " + r.total + " — " + (r.total >= cd ? "<span style='color:#2d8a4e;'><strong>Conjuração estável!</strong></span>" : "<span style='color:#a84e24;'><strong>Falha! Efeito colateral disparado.</strong></span>") + "</p>" + extra) });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro em Área de Caos Arcano: " + err.message);
  }
})();`
    },
    {
      name: 'Extração de Madeira Tollon (Teste Estendido CD 30)',
      type: 'script',
      img: safeIcon(ICONS.ferramenta),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Extração de Madeira Tollon (CD 30, 5 sucessos)",
      content: '<label>Perícia:<select name="sk"><option value="sobr">Sobrevivência</option><option value="arte">Ofício (Artesão)</option></select></label>'
    });
    if (!sel) return;
    const actor = canvas?.tokens?.controlled?.[0]?.actor || game.user?.character;
    const sk = sel.sk || "sobr";
    const bonus = Number(actor?.system?.pericias?.[sk]?.value ?? 0);
    const r = await new Roll("1d20+" + bonus).evaluate();
    await ChatMessage.create({ content: card("Extração de Madeira Tollon (CD 30)", "<p><strong>Teste (" + esc(sk) + "):</strong> " + r.total + " — " + (r.total >= 30 ? "<strong>+1 sucesso</strong> (meta: 5 sucessos para 1 fardo, T$ 1.500)" : "<strong>Falha</strong> (falha total danifica o instrumento de mitral/adamante).") + "</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro em Madeira Tollon: " + err.message);
  }
})();`
    },
    {
      name: 'Calendário Artoniano (Gerador de Data & Estação)',
      type: 'script',
      img: safeIcon(ICONS.livro),
      command: `(async () => {
  try {
    ${SHARED}
    const dias = ["Valk", "Khalm", "Marah", "Allih", "Teneb", "Azgh", "Nimb"];
    const meses = ["Caravana", "Pomo", "Keenvia", "Sirravia", "Vigília", "Prussvia", "Ceifa", "Contenda", "Clausura", "Pharstyth", "Véu", "Pyra"];
    const estacoes = ["Primavera", "Primavera", "Primavera", "Verão", "Verão", "Verão", "Outono", "Outono", "Outono", "Inverno", "Inverno", "Inverno"];
    const d = (await new Roll("1d30").evaluate()).total;
    const mIdx = (await new Roll("1d12").evaluate()).total - 1;
    const ds = dias[(await new Roll("1d7").evaluate()).total - 1];
    const nimb = (await new Roll("1d73").evaluate()).total === 1;
    const txt = nimb ? "Dia de Nimb de 1420 (evento caótico!)" : ds + " " + d + " sob " + meses[mIdx] + ", 1420 (" + estacoes[mIdx] + ")";
    await ChatMessage.create({ content: card("Calendário Artoniano", "<p><strong>" + esc(txt) + "</strong></p><p style='font-size:11px;opacity:.75;'>Atlas de Arton (JdA), pp. 30–31</p>") });
  } catch (err) {
    console.error(err);
    ui.notifications?.error("Erro no Calendário Artoniano: " + err.message);
  }
})();`
    }
  ];
}

module.exports = buildMacros;
