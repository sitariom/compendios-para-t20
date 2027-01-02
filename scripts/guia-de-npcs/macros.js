#!/usr/bin/env node
/**
 * 6 Macros Foundry VTT v13-safe para PUB-GUIA-DE-NPCS.
 * Usam `DialogV2` com fallback `Dialog` v1, `new Roll().evaluate()` e ícones `.webp` verificados.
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
        window: { title }, position: { width: 420 }, content: html,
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
    const pack = game.packs.get("compendios-para-t20.pub-guia-npcs-tabelas");
    if (!pack) throw new Error("Pack pub-guia-npcs-tabelas não encontrado.");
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
      name: 'Sortear Lenda de Arton (Guia de NPCs)',
      type: 'script',
      img: safeIcon(ICONS.concedido),
      command: `(async () => {
  try {
    ${SHARED}
    const res = await drawFrom("Encontro Aleatório — Lendas de Arton");
    await ChatMessage.create({ content: card("Lenda de Arton Sorteada", "<p><strong>" + esc(res) + "</strong></p>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    },
    {
      name: 'Sortear NPC do Povo de Arton',
      type: 'script',
      img: safeIcon(ICONS.destino),
      command: `(async () => {
  try {
    ${SHARED}
    const res = await drawFrom("Encontro Aleatório — Povo de Arton");
    await ChatMessage.create({ content: card("NPC do Povo de Arton", "<p><strong>" + esc(res) + "</strong></p>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    },
    {
      name: 'Gerador de Companhia Mercenária (c/ Truque)',
      type: 'script',
      img: safeIcon(ICONS.combate),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Companhia Mercenária",
      content: '<label>Nome da Companhia (opcional):<input name="nome" type="text" placeholder="Ex.: Lâminas de Svalas" /></label>'
    });
    if (!sel) return;
    const truque = await drawFrom("Truques Mercenários (Personalização de Companhia)");
    const nome = String(sel.nome || "Companhia Sem Nome").trim();
    await ChatMessage.create({ content: card(nome, "<p><strong>Truque Mercenário:</strong> " + esc(truque) + "</p><p style='font-size:11px;opacity:.75;'>Aplique este truque a todos os membros da companhia (p. 79).</p>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    },
    {
      name: 'Contratar Brucutu / Parceiro Mercenário',
      type: 'script',
      img: safeIcon(ICONS.combate),
      command: `(async () => {
  try {
    ${SHARED}
    const sel = await openDialog({
      title: "Contratar Brucutu (p. 73)",
      content: '<label>Nível:<select name="lvl"><option value="Iniciante|30|2|1d6">Iniciante (T$ 30/cena)</option><option value="Veterano|150|5|1d8">Veterano (T$ 150/cena)</option></select></label><label>Duração:<select name="dur"><option value="1|uma cena">Uma cena</option><option value="3|uma aventura inteira">Aventura inteira (3×)</option></select></label>'
    });
    if (!sel) return;
    const [lvl, base, esp, dano] = String(sel.lvl).split("|");
    const [mult, durLabel] = String(sel.dur).split("|");
    const custo = Number(base) * Number(mult);
    await ChatMessage.create({ content: card("Contrato: Brucutu " + lvl, "<p><strong>Custo:</strong> T$ " + custo + " (" + durLabel + ")</p><p><strong>Efeito:</strong> –2 em Diplomacia; carrega " + esp + " espaços e concede +" + dano + " em dano corpo a corpo (1×/rodada).</p>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    },
    {
      name: 'Mercador Desonesto — Verificar Item (1d6)',
      type: 'script',
      img: safeIcon(ICONS.material),
      command: `(async () => {
  try {
    ${SHARED}
    const res = await drawFrom("Mercador Desonesto: Condição do Item");
    await ChatMessage.create({ content: card("Condição do Item (Mercador Desonesto)", "<p><strong>" + esc(res) + "</strong></p><p style='font-size:11px;opacity:.75;'>Percepção ou Ofício apropriado CD 25 detecta problemas.</p>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    },
    {
      name: 'Rajada Prismática (Thantalla — 2× 1d8)',
      type: 'script',
      img: safeIcon(ICONS.magia),
      command: `(async () => {
  try {
    ${SHARED}
    const results = [];
    let pending = 2;
    let guard = 0;
    while (pending > 0 && guard < 12) {
      const r = await drawFrom("Rajada Prismática (Thantalla-Dhaedelin)");
      if (/dois efeitos/i.test(r)) { pending += 1; } else { results.push(r); pending--; }
      guard++;
    }
    await ChatMessage.create({ content: card("Rajada Prismática (CD 50)", "<ul>" + results.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>") });
  } catch (err) { console.error(err); ui.notifications?.error("Erro: " + err.message); }
})();`
    }
  ];
}

module.exports = buildMacros;
