#!/usr/bin/env node
/**
 * Macros utilitárias v3.4.x — PUB-AMEACAS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Ameaças de Arton)
 *
 * Exporta `buildMacros()` retornando exatamente 8 especificações de macro Foundry VTT v13-safe
 * (`{ name, type: 'script', img, command }`).
 *
 * Garantias de compatibilidade e qualidade:
 *   - Todas são `(async () => { try { ... } catch (err) { ... } })();`
 *   - Guardas de ambiente (`game?.ready`, `ui?.notifications`)
 *   - Suporte nativo a `foundry.applications.api.DialogV2` com fallback para `Dialog` v1
 *   - `new Roll(...).evaluate()` sem `{ async: true }` (Foundry v12/v13)
 *   - Sanitização via `foundry.utils.escapeHTML`
 *   - Resolução dinâmica dos compêndios `compendios-para-t20.pub-ameacas-art-*`
 *   - Apenas ícones `.webp` verificados via `helpers.js` (ZERO `icons/svg/*`)
 */

const { ICONS, safeIcon } = require('./helpers');

const SHARED_HELPER = `
    const esc = (v) => (foundry?.utils?.escapeHTML ? foundry.utils.escapeHTML(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
    const normStr = (s) => String(s ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .trim();
    const findPack = (suffix, docName) => (
      game.packs.get("compendios-para-t20.pub-ameacas-art-" + suffix)
      || game.packs.get("compendios-para-t20.pub-ameacas-de-arton-" + suffix)
      || game.packs.find((p) => (!docName || p.documentName === docName) && new RegExp("ameacas[-_]?(?:de[-_]?)?art.*" + suffix + "$", "i").test(p.collection))
    );
    const findTablesPack = () => findPack("tabelas", "RollTable");
    const findPowersPack = () => findPack("poderes", "Item");
    const findActorsPack = () => findPack("ameacas", "Actor");
    const findAllAmeacasPacks = () => game.packs.filter((p) => /pub-ameacas-(?:de-)?art/i.test(p.collection));
    const loadTableByName = async (pack, targetName) => {
      if (!pack) return null;
      const idx = await pack.getIndex();
      let entry = idx.find((e) => e.name === targetName);
      if (!entry) {
        const tn = normStr(targetName);
        entry = idx.find((e) => normStr(e.name) === tn)
          || idx.find((e) => normStr(e.name).includes(tn));
      }
      return entry ? pack.getDocument(entry._id) : null;
    };
    const resultText = (r) => r?.text || r?.description || r?.name || "(Sem resultado)";
    const pickTargetActors = () => {
      const fromTokens = (canvas?.tokens?.controlled || []).map((t) => t.actor).filter(Boolean);
      const unique = [];
      for (const a of fromTokens) {
        if (!unique.some((u) => u.id === a.id)) unique.push(a);
      }
      if (unique.length) return unique;
      if (game.user?.character) return [game.user.character];
      return [];
    };
    const getChatTargets = (whisperGm) => {
      if (!whisperGm) return undefined;
      return ChatMessage?.getWhisperRecipients ? ChatMessage.getWhisperRecipients("GM") : [];
    };
    const openFormDialog = async ({ title, content, okLabel = "Confirmar", cancelLabel = "Cancelar", width = 460 }) => {
      const DialogV2 = foundry?.applications?.api?.DialogV2;
      if (DialogV2?.prompt || DialogV2?.wait) {
        const formHtml = content.includes("<form") ? content : '<form class="t20-ameacas-dialog" style="display:flex;flex-direction:column;gap:8px;padding:4px 0;">' + content + '</form>';
        const extract = (el) => {
          const form = el?.querySelector?.("form") || el;
          const out = {};
          if (!form?.elements) return out;
          for (const field of Array.from(form.elements)) {
            if (!field.name) continue;
            if (field.type === "checkbox") out[field.name] = Boolean(field.checked);
            else if (field.type === "radio") { if (field.checked) out[field.name] = field.value; }
            else out[field.name] = field.value;
          }
          return out;
        };
        if (typeof DialogV2.wait === "function") {
          return await DialogV2.wait({
            window: { title },
            position: { width },
            content: formHtml,
            buttons: [
              { action: "ok", label: okLabel, default: true, callback: (_ev, btn, dlg) => extract(btn?.form || dlg?.element) },
              { action: "cancel", label: cancelLabel, callback: () => null }
            ],
            rejectClose: false
          });
        }
      }
      const DialogV1 = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
      if (!DialogV1) throw new Error("Nenhuma API de Dialog disponível neste ambiente Foundry.");
      const formHtml = content.includes("<form") ? content : '<form class="t20-ameacas-dialog" style="display:flex;flex-direction:column;gap:8px;padding:4px 0;">' + content + '</form>';
      return await new Promise((resolve) => {
        let settled = false;
        const finish = (v) => { if (!settled) { settled = true; resolve(v); } };
        new DialogV1({
          title,
          content: formHtml,
          buttons: {
            ok: {
              label: okLabel,
              callback: (html) => {
                const root = html?.[0] || html;
                const form = root?.querySelector?.("form") || root;
                const out = {};
                if (form?.elements) {
                  for (const field of Array.from(form.elements)) {
                    if (!field.name) continue;
                    if (field.type === "checkbox") out[field.name] = Boolean(field.checked);
                    else if (field.type === "radio") { if (field.checked) out[field.name] = field.value; }
                    else out[field.name] = field.value;
                  }
                }
                finish(out);
              }
            },
            cancel: { label: cancelLabel, callback: () => finish(null) }
          },
          default: "ok",
          close: () => finish(null)
        }, { width }).render(true);
      });
    };
    const cardStyle = "border-left:3px solid #9c2b2b;background:rgba(156,43,43,0.09);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const warnCardStyle = "border-left:3px solid #c27d1c;background:rgba(194,125,28,0.12);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const hStyle = "margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(156,43,43,0.38);font-size:14px;";
    const metaStyle = "opacity:0.78;font-size:11px;margin-top:5px;";
`;

// Dados canônicos das 18 tabelas de encontro do Apêndice D
const ENCOUNTER_TABLE_NAMES = [
  'Terreno: Aquático',
  'Terreno: Ártico',
  'Terreno: Área de Tormenta',
  'Terreno: Colina',
  'Terreno: Deserto',
  'Terreno: Floresta',
  'Terreno: Montanha',
  'Terreno: Pântano',
  'Terreno: Planície',
  'Terreno: Subterrâneo',
  'Terreno: Urbano',
  'Região: Aslothia',
  'Região: Estradas do Reinado',
  'Região: Galrasia',
  'Região: Império de Tauron',
  'Região: Sanguinárias',
  'Região: Supremacia Purista',
  'Região: Ruínas de Tyrondir/Lamnor'
];

// Tabelas 2-3 A/B/C: Parâmetros de Criaturas (pp. 382–384)
// Formato: [patamar, nd, ataque, danoMedio, defesa, resForte, resMedia, resFraca, pv, cd]
const STATS_SOLO = [
  ['Iniciante', '1/4', 6, 8, 11, 3, 0, -2, 7, 12],
  ['Iniciante', '1/2', 7, 10, 14, 6, 3, -1, 15, 13],
  ['Iniciante', '1', 9, 15, 16, 11, 5, 0, 35, 14],
  ['Iniciante', '2', 12, 18, 19, 13, 7, 2, 70, 16],
  ['Iniciante', '3', 14, 21, 21, 15, 9, 3, 105, 17],
  ['Iniciante', '4', 16, 24, 23, 16, 10, 4, 140, 18],
  ['Veterano', '5', 17, 40, 24, 17, 11, 5, 200, 20],
  ['Veterano', '6', 20, 56, 27, 18, 12, 6, 240, 22],
  ['Veterano', '7', 24, 62, 31, 20, 14, 7, 280, 24],
  ['Veterano', '8', 26, 68, 33, 21, 15, 8, 320, 26],
  ['Veterano', '9', 27, 74, 34, 21, 15, 9, 360, 28],
  ['Veterano', '10', 29, 80, 36, 22, 16, 10, 400, 30],
  ['Campeão', '11', 34, 130, 41, 24, 18, 11, 550, 31],
  ['Campeão', '12', 36, 144, 43, 26, 20, 12, 600, 33],
  ['Campeão', '13', 37, 158, 44, 26, 20, 13, 650, 35],
  ['Campeão', '14', 39, 172, 46, 28, 22, 14, 700, 38],
  ['Campeão', '15', 43, 186, 50, 28, 22, 15, 750, 40],
  ['Campeão', '16', 46, 200, 53, 30, 24, 16, 800, 42],
  ['Lenda', '17', 47, 270, 54, 30, 24, 17, 1020, 44],
  ['Lenda', '18', 49, 288, 56, 32, 26, 18, 1080, 47],
  ['Lenda', '19', 52, 306, 59, 32, 26, 19, 1140, 47],
  ['Lenda', '20', 54, 324, 61, 34, 28, 20, 1200, 49],
  ['L+', 'S', 58, 360, 65, 36, 30, 22, 2500, 51],
  ['L+', 'S+', 65, 500, 70, 38, 33, 25, 4000, 55]
];

const STATS_LACAIO = [
  ['Iniciante', '1/4', 7, 9, 10, 2, 0, -1, 4, 12],
  ['Iniciante', '1/2', 9, 11, 13, 5, 3, 0, 6, 13],
  ['Iniciante', '1', 11, 17, 15, 10, 5, 1, 9, 14],
  ['Iniciante', '2', 14, 21, 18, 12, 7, 3, 14, 16],
  ['Iniciante', '3', 16, 24, 20, 14, 9, 4, 21, 17],
  ['Iniciante', '4', 17, 32, 22, 15, 10, 5, 28, 18],
  ['Veterano', '5', 20, 56, 23, 16, 11, 6, 40, 20],
  ['Veterano', '6', 24, 62, 26, 17, 12, 7, 48, 22],
  ['Veterano', '7', 26, 68, 30, 19, 14, 8, 56, 24],
  ['Veterano', '8', 27, 74, 32, 20, 15, 9, 64, 26],
  ['Veterano', '9', 29, 80, 33, 20, 15, 10, 72, 28],
  ['Veterano', '10', 34, 105, 35, 21, 16, 11, 80, 30],
  ['Campeão', '11', 36, 144, 40, 23, 18, 12, 110, 31],
  ['Campeão', '12', 37, 158, 42, 25, 20, 13, 120, 33],
  ['Campeão', '13', 39, 172, 43, 25, 20, 14, 130, 35],
  ['Campeão', '14', 43, 186, 45, 27, 22, 15, 140, 38],
  ['Campeão', '15', 46, 200, 49, 27, 22, 16, 150, 40],
  ['Campeão', '16', 47, 235, 52, 29, 24, 17, 160, 42],
  ['Lenda', '17', 49, 288, 53, 29, 24, 18, 204, 44],
  ['Lenda', '18', 52, 306, 55, 31, 26, 19, 216, 47],
  ['Lenda', '19', 54, 324, 58, 31, 26, 20, 228, 47],
  ['Lenda', '20', 56, 344, 60, 33, 28, 21, 240, 49],
  ['L+', 'S', 60, 385, 64, 35, 30, 23, 500, 51],
  ['L+', 'S+', 67, 540, 69, 37, 33, 26, 800, 55]
];

const STATS_ESPECIAL = [
  ['Iniciante', '1/4', 4, 8, 11, 3, 0, -2, 5, 14],
  ['Iniciante', '1/2', 5, 10, 12, 6, 3, -1, 11, 15],
  ['Iniciante', '1', 7, 15, 14, 11, 5, 0, 25, 16],
  ['Iniciante', '2', 10, 18, 17, 13, 7, 2, 49, 18],
  ['Iniciante', '3', 12, 21, 19, 15, 9, 3, 74, 19],
  ['Iniciante', '4', 14, 24, 21, 16, 10, 4, 98, 20],
  ['Veterano', '5', 15, 40, 22, 17, 11, 5, 140, 22],
  ['Veterano', '6', 18, 56, 25, 18, 12, 6, 168, 24],
  ['Veterano', '7', 22, 62, 29, 20, 14, 7, 196, 26],
  ['Veterano', '8', 24, 68, 31, 21, 15, 8, 224, 28],
  ['Veterano', '9', 25, 74, 32, 21, 15, 9, 252, 30],
  ['Veterano', '10', 27, 80, 34, 22, 16, 10, 280, 32],
  ['Campeão', '11', 32, 130, 39, 24, 18, 11, 385, 33],
  ['Campeão', '12', 34, 144, 41, 26, 20, 12, 420, 35],
  ['Campeão', '13', 35, 158, 42, 26, 20, 13, 455, 37],
  ['Campeão', '14', 37, 172, 44, 28, 22, 14, 490, 40],
  ['Campeão', '15', 41, 186, 48, 28, 22, 15, 525, 42],
  ['Campeão', '16', 44, 200, 51, 30, 24, 16, 560, 44],
  ['Lenda', '17', 45, 270, 52, 30, 24, 17, 714, 46],
  ['Lenda', '18', 47, 288, 54, 32, 26, 18, 756, 49],
  ['Lenda', '19', 50, 306, 57, 32, 26, 19, 798, 49],
  ['Lenda', '20', 52, 324, 59, 34, 28, 20, 840, 51],
  ['L+', 'S', 55, 360, 63, 36, 30, 22, 1750, 55],
  ['L+', 'S+', 60, 500, 67, 38, 33, 25, 2800, 60]
];

const ARENAS_DATA = [
  { name: 'Anfiteatro', text: 'Chefe recebe +1/+2/+5/+10 em perícias. 1×/rodada, PJ gasta ação padrão (Atuação ou Diplomacia) para tomar o bônus por 1 rodada.' },
  { name: 'Cemitério', text: 'Sob efeito de Profanar. Mortos-vivos/devotos de energia negativa ganham +0/+1/+2/+5 em Defesa e perícias. Consagrar anula por 1d6 rodadas.' },
  { name: 'Embarcação Instável', text: 'Terreno difícil. Fim da rodada: Acrobacia ou Reflexos ou fica caído (falha por 5+ fica enjoado por 1 rodada).' },
  { name: 'Lodaçal Contaminado', text: 'Terreno difícil, camuflagem leve além de 6m. Início do turno: perde 1d6/2d6/4d6/8d6 PV e enjoado (Fort metade e evita condição).' },
  { name: 'Ringue Brutal', text: 'Ataques com arma do chefe causam +2 dados. Errar por 5+ ou falhar em movimento: 2d8/4d8/6d8/8d8 corte (Ref evita; falha 10+ dobra).' },
  { name: 'Salão Assombrado', text: '–5 vs. medo; luz custa +1 PM. Fim do turno: Reflexos ou agarrado/imóvel (1d8/2d8/3d8/5d8 frio/turno; soltar: ação padrão + Atletismo).' },
  { name: 'Santuário Verdejante', text: 'Camuflagem leve além de 6m, sem penalidade em Furtividade por movimento. Terreno difícil; mover causa 1d6/2d6/3d6/5d6 perfuração (Ref evita).' },
  { name: 'Templo', text: 'Sob efeito de Consagrar. Devotos da divindade recebem +1/+2/+5/+10 em Defesa e perícias. Profanar anula por 1d6 rodadas.' },
  { name: 'Vórtice Místico', text: 'Início do turno do chefe: 1+patamar criaturas perdem 1d4/2d4/3d4/5d4 PM (Von metade); cada 4 cura 5 PV do chefe.' },
  { name: 'Vulcão', text: 'Fim das rodadas pares: 1d6/rodada (máx. 2d6/patamar) de fogo em todos. Fim da 10ª rodada: imersão total em lava.' }
];

const RECURSOS_DATA = [
  { name: 'Armadilha Oculta', text: 'Ação de mov.: 1 alvo médio sofre 1d6/2d6/4d6/8d6 perfuração e fica imóvel (Ref evita; soltar: padrão + Atletismo/Ladinagem).' },
  { name: 'Arsenal Escondido', text: '1 item mágico menor/patamar (2=médio, 3=maior); saca como mov. PJ: padrão + Investigação/Percepção acha 1 item.' },
  { name: 'Campeão Secreto', text: 'Lacaio de mesmo ND oculto; +2 ataque/dano por rodada prévia; PJs desprevenidos no 1º turno dele.' },
  { name: 'Coração de Gigante', text: 'Chefe ganha +2 For e +1d/+2d/+3d/+5d dano. PJ pode devorar (completa + Fort) ou perder 1d6/2d6/3d6/5d6 PV e enjoado 1d4 rod.' },
  { name: 'Fonte Curativa', text: 'Cura acelerada 5/10/20/50. PJ: 2 ações completas + Religião gera pulso curativo no grupo e desativa.' },
  { name: 'Lacaios', text: '2–4 lacaios (ND somado ≤ ND do chefe –2); chefe pode transferir dano sofrido para eles.' },
  { name: 'Linhas de Mana', text: 'Chefe ganha +1/+2/+3/+5 na CD e +1/+2/+3/+5 PM/turno. PJ: padrão + Misticismo toma por 1 rodada (1×/cena).' },
  { name: 'Orbe Elemental', text: 'Ignora 25/50/75/100% de um elemento. Imóvel; Defesa/PV de lacaio de mesmo ND; vulnerável a outro elemento.' },
  { name: 'Passagens Secretas', text: '3 passagens; mov. adjacente teleporta (ataque na mesma rodada deixa desprevenido). Desativar: completa + Ladinagem.' },
  { name: 'Selo Místico', text: 'Magia de 1º/2º/3º/4º círculo sem PM (mov.). Desativar: completa + Misticismo.' },
  { name: 'Sorvedouro de Magia', text: 'Fim da rodada: alvos perdem 1/1d4/1d6/2d4 PM (Von evita). Desativar: completa + Misticismo.' },
  { name: 'Torreta', text: 'Ação de mov.: ataque à distância médio com stats de um ataque do chefe. Desativar: completa + Ladinagem.' }
];

// ---------------------------------------------------------------------------
// 1. Gerador de Encontro Aleatório (Ameaças de Arton)
// ---------------------------------------------------------------------------
function buildGeradorEncontroCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const tablesPack = findTablesPack();
    if (!tablesPack) {
      ui?.notifications?.error?.("Compêndio de tabelas (pub-ameacas-art-tabelas) não encontrado.");
      return;
    }
    const tableOptions = ${JSON.stringify(ENCOUNTER_TABLE_NAMES)}
      .map((n) => '<option value="' + esc(n) + '">' + esc(n) + '</option>')
      .join("");
    const data = await openFormDialog({
      title: "Gerador de Encontro Aleatório — Ameaças de Arton",
      okLabel: "Rolar Encontro",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Terreno ou Região (Apêndice D)</strong>
          <select name="tabela">\${tableOptions}</select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Patamar do Grupo</strong>
          <select name="patamar">
            <option value="0">Iniciante (+0 → 1–100)</option>
            <option value="30">Veterano (+30 → 31–130)</option>
            <option value="70">Campeão (+70 → 71–170)</option>
            <option value="110">Lenda (+110 → 111–210)</option>
          </select>
        </label>
        <label style="display:flex;align-items:center;gap:6px;margin-top:2px;">
          <input type="checkbox" name="whisper" checked />
          <span>Sussurrar apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const mod = Number(data.patamar || 0);
    const patLabel = { 0: "Iniciante (+0)", 30: "Veterano (+30)", 70: "Campeão (+70)", 110: "Lenda (+110)" }[mod] || "Iniciante (+0)";
    const tbl = await loadTableByName(tablesPack, data.tabela);
    if (!tbl) throw new Error("Tabela não encontrada: " + data.tabela);

    const dPctRoll = await (new Roll("1d100")).evaluate();
    const rawPct = Number(dPctRoll.total);
    const adjusted = Math.min(210, rawPct + mod);

    let rhandommHtml = "";
    let rhandommTriggered = false;
    if (rawPct === 100) {
      const rRoll = await (new Roll("1d4")).evaluate();
      if (Number(rRoll.total) === 1) {
        rhandommTriggered = true;
        rhandommHtml = '<div style="' + warnCardStyle + 'margin-top:8px;"><strong>⚠️ O Rhandomm!</strong> Você rolou <b>100 natural</b> no d% e <b>1</b> no d4! Substitua o encontro abaixo por <b>O Rhandomm</b> (Ameaças de Arton, pp. 112 e 422).</div>';
      } else {
        rhandommHtml = '<div style="' + metaStyle + '">100 natural detectado! Rolagem de O Rhandomm (1d4): <b>' + rRoll.total + '</b> (encontro normal mantido).</div>';
      }
    }

    const matches = (tbl.results?.contents || Array.from(tbl.results || [])).filter((r) => {
      const [lo, hi] = r.range || [0, 0];
      return adjusted >= lo && adjusted <= hi;
    });
    const resStr = matches.length ? matches.map((r) => resultText(r)).join(" / ") : "(Nenhum resultado para faixa " + adjusted + ")";

    const content = \`
      <div style="\${cardStyle}">
        <h3 style="\${hStyle}">\${esc(tbl.name)}</h3>
        <p style="margin:0 0 6px;"><b>Patamar:</b> \${esc(patLabel)} &nbsp;|&nbsp; <b>1d%</b> = \${rawPct} &nbsp;→&nbsp; <b>Total:</b> \${adjusted}\${rawPct + mod > 210 ? " (201+)" : ""}</p>
        <p style="margin:0;\${rhandommTriggered ? "text-decoration:line-through;opacity:0.65;" : ""}"><b>Encontro:</b> \${resStr}</p>
        \${rhandommHtml}
        <p style="\${metaStyle}">Tormenta 20 — Ameaças de Arton (JdA), Apêndice D (pp. 422–431)</p>
      </div>
    \`;
    await ChatMessage.create({
      speaker: { alias: "Encontros — Ameaças de Arton" },
      content,
      whisper: getChatTargets(data.whisper)
    });
  } catch (err) {
    ui?.notifications?.error?.("Erro no Gerador de Encontro: " + (err?.message || err));
    console.error("[Ameaças de Arton] Gerador de Encontro:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 2. Calculadora de Parâmetros de Ameaça (Tabelas 2-3 A/B/C)
// ---------------------------------------------------------------------------
function buildCalculadoraParametrosCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const TABLES = {
      solo: ${JSON.stringify(STATS_SOLO)},
      lacaio: ${JSON.stringify(STATS_LACAIO)},
      especial: ${JSON.stringify(STATS_ESPECIAL)}
    };
    const ndOptions = TABLES.solo
      .map((r) => '<option value="' + esc(r[1]) + '">ND ' + esc(r[1]) + ' (' + esc(r[0]) + ')</option>')
      .join("");
    const data = await openFormDialog({
      title: "Calculadora de Parâmetros — Tabelas 2-3 A/B/C",
      okLabel: "Postar Parâmetros",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Papel da Ameaça</strong>
          <select name="papel">
            <option value="solo">Solo (Tabela 2-3 A)</option>
            <option value="lacaio">Lacaio (Tabela 2-3 B)</option>
            <option value="especial">Especial (Tabela 2-3 C)</option>
          </select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Nível de Desafio (ND)</strong>
          <select name="nd">\${ndOptions}</select>
        </label>
        <label style="display:flex;align-items:center;gap:6px;margin-top:2px;">
          <input type="checkbox" name="chefe" />
          <span>Aplicar ajustes de Chefe Final (p. 368: PV ×2, +2 PM/ND, RD)</span>
        </label>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="whisper" checked />
          <span>Sussurrar apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const rows = TABLES[data.papel] || TABLES.solo;
    const row = rows.find((r) => r[1] === data.nd) || rows[0];
    const [patamar, nd, atk, dmg, def, rF, rM, rW, pvBase, cd] = row;
    const papelLabel = { solo: "Solo (2-3 A)", lacaio: "Lacaio (2-3 B)", especial: "Especial (2-3 C)" }[data.papel] || "Solo";
    const tierIdx = { Iniciante: 1, Veterano: 2, Campeão: 3, Lenda: 4, "L+": 4 }[patamar] || 1;
    const habRange = data.papel === "especial" ? (tierIdx * 2) + "–" + (tierIdx * 3) : tierIdx + "–" + (tierIdx * 2);

    const pvFinal = data.chefe ? pvBase * 2 : pvBase;
    const rdByTier = { Iniciante: 0, Veterano: 5, Campeão: 10, Lenda: 20, "L+": 20 }[patamar] || 0;
    const ndNum = nd === "1/4" ? 0.25 : nd === "1/2" ? 0.5 : nd === "S" ? 21 : nd === "S+" ? 22 : Number(nd);
    const pmBonus = data.chefe ? Math.max(0, Math.round(ndNum * 2)) : 0;
    const chefeNote = data.chefe
      ? '<p style="margin:6px 0 0;font-size:12px;"><b>Ajustes de Chefe Final:</b> PV ×2 (' + pvFinal + '), PM +' + pmBonus + ', <em>Maior que a Morte</em>' + (rdByTier ? ', RD ' + rdByTier : '') + ', ND +' + (ndNum < 1 ? '→ 2' : '2') + ' (para XP/tesouro).</p>'
      : '';

    const content = \`
      <div style="\${cardStyle}">
        <h3 style="\${hStyle}">Parâmetros — ND \${esc(nd)} • \${esc(papelLabel)} (\${esc(patamar)})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:center;">
          <tr style="background:rgba(156,43,43,0.14);">
            <th style="padding:3px;">Ataque</th>
            <th style="padding:3px;">Dano Médio</th>
            <th style="padding:3px;">Defesa</th>
            <th style="padding:3px;">PV</th>
            <th style="padding:3px;">CD</th>
          </tr>
          <tr>
            <td style="padding:4px;"><b>+\${atk}</b></td>
            <td style="padding:4px;"><b>\${dmg}</b></td>
            <td style="padding:4px;"><b>\${def}</b></td>
            <td style="padding:4px;"><b>\${pvFinal}</b></td>
            <td style="padding:4px;"><b>\${cd}</b></td>
          </tr>
          <tr style="background:rgba(156,43,43,0.08);">
            <th colspan="2" style="padding:3px;">Res. Forte (80%)</th>
            <th style="padding:3px;">Res. Média (50%)</th>
            <th colspan="2" style="padding:3px;">Res. Fraca (20%)</th>
          </tr>
          <tr>
            <td colspan="2" style="padding:4px;">+\${rF}</td>
            <td style="padding:4px;">+\${rM}</td>
            <td colspan="2" style="padding:4px;">\${rW >= 0 ? "+" + rW : rW}</td>
          </tr>
        </table>
        <p style="margin:6px 0 0;font-size:12px;"><b>Habilidades sugeridas:</b> \${habRange} (equilibre passivas e ativadas).</p>
        \${chefeNote}
        <p style="\${metaStyle}">Tormenta 20 — Ameaças de Arton (JdA), Tabelas 2-3 A/B/C (pp. 382–384)</p>
      </div>
    \`;
    await ChatMessage.create({
      speaker: { alias: "Criação de Ameaças" },
      content,
      whisper: getChatTargets(data.whisper)
    });
  } catch (err) {
    ui?.notifications?.error?.("Erro na Calculadora de Parâmetros: " + (err?.message || err));
    console.error("[Ameaças de Arton] Calculadora de Parâmetros:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 3. Extração de Recursos Naturais (CD 15 + ND)
// ---------------------------------------------------------------------------
function buildExtracaoRecursosCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const data = await openFormDialog({
      title: "Extração de Recursos Naturais — Tabela 3-5",
      okLabel: "Rolar Extração",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Tipo de Criatura</strong>
          <select name="tipo">
            <option value="Animal">Animal</option>
            <option value="Construto">Construto</option>
            <option value="Espírito">Espírito (ou incorpórea)</option>
            <option value="Humanoide">Humanoide</option>
            <option value="Monstro" selected>Monstro</option>
            <option value="Morto-vivo">Morto-vivo</option>
          </select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Tamanho</strong>
          <select name="tamanho">
            <option value="0">Minúscula (0 unidades)</option>
            <option value="1">Pequena (1 unidade)</option>
            <option value="1" selected>Média (1 unidade)</option>
            <option value="2">Grande (2 unidades)</option>
            <option value="2">Enorme (2 unidades)</option>
            <option value="5">Colossal (5 unidades)</option>
          </select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>ND da Criatura</strong>
          <input type="text" name="nd" value="4" placeholder="Ex.: 1/2, 4, 12, S, S+" />
        </label>
      \`
    });
    if (!data) return;
    const qtd = Number(data.tamanho || 0);
    const rawNd = String(data.nd || "1").trim().toUpperCase();
    const ndNum = rawNd === "1/4" ? 0.25 : rawNd === "1/2" ? 0.5 : rawNd === "S" ? 21 : rawNd === "S+" ? 22 : Number(rawNd.replace(",", "."));
    if (Number.isNaN(ndNum) || ndNum < 0) {
      ui?.notifications?.warn?.("ND inválido. Use 1/4, 1/2, 1..20, S ou S+.");
      return;
    }
    const cd = Math.floor(15 + ndNum);
    let patamar = "Iniciante";
    let valor = "T$ 20 para itens normais";
    if (ndNum >= 17) { patamar = "Lenda"; valor = "T$ 2.500 para itens mágicos"; }
    else if (ndNum >= 11) { patamar = "Campeão"; valor = "T$ 500 para itens mágicos"; }
    else if (ndNum >= 5) { patamar = "Veterano"; valor = "T$ 100 para itens superiores"; }

    if (qtd === 0) {
      await ChatMessage.create({
        speaker: { alias: "Recursos Naturais" },
        content: '<div style="' + warnCardStyle + '"><h3 style="' + hStyle + '">Extração Impossível</h3><p style="margin:0;">Criaturas <b>Minúsculas</b> são muito pequenas para produzir recursos naturais (p. 401).</p></div>'
      });
      return;
    }

    const tablesPack = findTablesPack();
    const tableName = "Recursos Naturais — " + data.tipo;
    const tbl = await loadTableByName(tablesPack, tableName);
    let rolledText = "(Tabela " + esc(tableName) + " não encontrada no compêndio)";
    let rollTotal = "—";
    if (tbl) {
      const roll = await (new Roll(tbl.formula || "1d6")).evaluate();
      rollTotal = roll.total;
      const draw = await tbl.draw({ roll, displayChat: false });
      rolledText = (draw?.results || []).map((r) => resultText(r)).join(" / ") || "(Sem resultado)";
    }

    const content = \`
      <div style="\${cardStyle}">
        <h3 style="\${hStyle}">Extração de Recursos — \${esc(data.tipo)} (ND \${esc(rawNd)})</h3>
        <p style="margin:0 0 4px;"><b>Teste:</b> Sobrevivência ou Ofício relacionado — <b>CD \${cd}</b> (1 hora de trabalho; falha estraga os recursos).</p>
        <p style="margin:0 0 4px;"><b>Quantidade:</b> \${qtd} unidade(s) &nbsp;|&nbsp; <b>Patamar:</b> \${patamar}</p>
        <p style="margin:0 0 6px;"><b>Valor/Qualidade (Tabela 3-6):</b> \${valor}</p>
        <p style="margin:0;"><b>Rolagem (1d6 = \${rollTotal}):</b> \${rolledText}</p>
        <p style="\${metaStyle}">Tormenta 20 — Ameaças de Arton (JdA), Tabelas 3-5 e 3-6 (pp. 401–402)</p>
      </div>
    \`;
    await ChatMessage.create({ speaker: { alias: "Recursos Naturais" }, content });
  } catch (err) {
    ui?.notifications?.error?.("Erro na Extração de Recursos: " + (err?.message || err));
    console.error("[Ameaças de Arton] Extração de Recursos:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 4. Aplicador de Doenças, Maldições & Fenômenos Rubros
// ---------------------------------------------------------------------------
function buildAplicadorPerigosCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const powersPack = findPowersPack();
    const actorsPack = findActorsPack();
    const rePerigo = /(doenca|febre|gripe|podridao|pulmao|rinite|infeccao|praga|tremedeira|nausea|alergia|maldicao|furia de allihanna|conhecimento proibido|mortuaria|toque de tibar|fenomeno rubro|caos de sangue|chuva acida|labaredas infernais|neblina venenosa|pesadelos reais|temperaturas implacaveis|tempestade eletrica)/i;

    const entries = [];
    if (powersPack) {
      const idx = await powersPack.getIndex({ fields: ["type", "img"] });
      for (const e of idx) {
        if (rePerigo.test(normStr(e.name))) {
          entries.push({ kind: "Item", pack: powersPack.collection, id: e._id, name: e.name, label: "[Poder] " + e.name });
        }
      }
    }
    if (actorsPack) {
      const idx = await actorsPack.getIndex({ fields: ["type", "img"] });
      for (const e of idx) {
        if (e.type === "hazard" && rePerigo.test(normStr(e.name))) {
          entries.push({ kind: "Actor", pack: actorsPack.collection, id: e._id, name: e.name, label: "[Perigo] " + e.name });
        }
      }
    }
    entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (!entries.length) {
      ui?.notifications?.warn?.("Nenhuma doença, maldição ou fenômeno rubro encontrado nos compêndios de Ameaças de Arton.");
      return;
    }

    const actors = pickTargetActors();
    const opts = entries.map((e, i) => '<option value="' + i + '">' + esc(e.label) + '</option>').join("");
    const data = await openFormDialog({
      title: "Aplicar Doença, Maldição ou Fenômeno Rubro",
      okLabel: "Aplicar / Postar",
      content: \`
        <p style="margin:0;font-size:12px;"><b>Alvos selecionados:</b> \${actors.length ? esc(actors.map((a) => a.name).join(", ")) : "<em>Nenhum (apenas posta o card no chat)</em>"}</p>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Efeito</strong>
          <select name="idx">\${opts}</select>
        </label>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="whisper" />
          <span>Sussurrar apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const chosen = entries[Number(data.idx)];
    if (!chosen) return;
    const pack = game.packs.get(chosen.pack);
    const doc = await pack.getDocument(chosen.id);
    if (!doc) throw new Error("Documento não encontrado: " + chosen.name);

    const applied = [];
    if (chosen.kind === "Item" && actors.length) {
      for (const actor of actors) {
        const obj = doc.toObject();
        delete obj._id;
        await actor.createEmbeddedDocuments("Item", [obj]);
        applied.push(actor.name);
      }
    }

    const desc = chosen.kind === "Item"
      ? (doc.system?.description?.value || "")
      : (doc.system?.details?.biography?.value || doc.system?.detalhes || "");
    const statusLine = applied.length
      ? '<p style="margin:0 0 6px;"><b>Aplicado em:</b> ' + esc(applied.join(", ")) + '</p>'
      : (chosen.kind === "Actor" ? '<p style="margin:0 0 6px;"><em>Perigo de cena — arraste @UUID[Compendium.' + esc(chosen.pack) + '.Actor.' + esc(chosen.id) + ']{' + esc(doc.name) + '} para o encontro.</em></p>' : '');

    await ChatMessage.create({
      speaker: { alias: "Perigos — Ameaças de Arton" },
      content: '<div style="' + warnCardStyle + '"><h3 style="' + hStyle + '">' + esc(doc.name) + '</h3>' + statusLine + '<div style="font-size:12px;">' + (desc || "Consulte o compêndio para detalhes completos.") + '</div></div>',
      whisper: getChatTargets(data.whisper)
    });
    if (applied.length) ui?.notifications?.info?.("'" + doc.name + "' aplicado em " + applied.join(", ") + ".");
  } catch (err) {
    ui?.notifications?.error?.("Erro ao aplicar perigo: " + (err?.message || err));
    console.error("[Ameaças de Arton] Aplicador de Perigos:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 5. Aplicador de Parceiro, Montaria ou Familiar
// ---------------------------------------------------------------------------
function buildAplicadorParceiroCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const powersPack = findPowersPack();
    if (!powersPack) {
      ui?.notifications?.error?.("Compêndio pub-ameacas-art-poderes não encontrado.");
      return;
    }
    const idx = await powersPack.getIndex({ fields: ["type", "system.tags", "system.subtipo"] });
    const reParceiro = /(parceiro|montaria|familiar|mascote|bogum|escudeiro|fofo|gamba|homunculo|kill.?bone|tentacute|verilemur|malafex|baleote|capivara|cavalo|dromedario|elefante|gorlogg|leao|pantera|tigre|rinoceronte|tatu|trobo|tumarkhan|urso|warg|unicornio)/i;
    const candidates = idx
      .filter((e) => {
        const tags = (e.system?.tags || []).map((t) => normStr(t));
        return tags.some((t) => /parceiro|montaria|familiar|mascote/.test(t)) || reParceiro.test(normStr(e.name));
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (!candidates.length) {
      ui?.notifications?.warn?.("Nenhum parceiro, montaria ou familiar encontrado em pub-ameacas-art-poderes.");
      return;
    }

    const actors = pickTargetActors();
    if (!actors.length) {
      ui?.notifications?.warn?.("Selecione pelo menos um token (ou defina um personagem) para receber o parceiro.");
      return;
    }
    const opts = candidates.map((e) => '<option value="' + esc(e._id) + '">' + esc(e.name) + '</option>').join("");
    const data = await openFormDialog({
      title: "Aplicar Parceiro, Montaria ou Familiar",
      okLabel: "Adicionar ao Alvo",
      content: \`
        <p style="margin:0;font-size:12px;"><b>Alvo(s):</b> \${esc(actors.map((a) => a.name).join(", "))}</p>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Parceiro / Montaria / Familiar</strong>
          <select name="id">\${opts}</select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Patamar do Parceiro</strong>
          <select name="tier">
            <option value="Iniciante">Iniciante</option>
            <option value="Veterano">Veterano</option>
            <option value="Mestre">Mestre</option>
          </select>
        </label>
      \`
    });
    if (!data) return;
    const doc = await powersPack.getDocument(data.id);
    if (!doc) throw new Error("Parceiro não encontrado.");
    const tier = String(data.tier || "Iniciante");

    for (const actor of actors) {
      const obj = doc.toObject();
      delete obj._id;
      obj.name = doc.name.replace(/\\s*\\((Iniciante|Veterano|Mestre)\\)\\s*$/i, "") + " (" + tier + ")";
      obj.flags = obj.flags || {};
      obj.flags["compendios-para-t20"] = { ...(obj.flags["compendios-para-t20"] || {}), parceiroTier: tier };
      await actor.createEmbeddedDocuments("Item", [obj]);
    }

    await ChatMessage.create({
      speaker: { alias: "Parceiros — Ameaças de Arton" },
      content: '<div style="' + cardStyle + '"><h3 style="' + hStyle + '">' + esc(doc.name) + ' (' + esc(tier) + ')</h3><p style="margin:0 0 6px;"><b>Adicionado a:</b> ' + esc(actors.map((a) => a.name).join(", ")) + '</p><p style="margin:0;font-size:12px;"><em>Ative ou alterne o efeito correspondente ao patamar <b>' + esc(tier) + '</b> na aba de Efeitos da ficha, se aplicável.</em></p></div>'
    });
    ui?.notifications?.info?.(doc.name + " (" + tier + ") adicionado em " + actors.map((a) => a.name).join(", ") + ".");
  } catch (err) {
    ui?.notifications?.error?.("Erro ao aplicar parceiro: " + (err?.message || err));
    console.error("[Ameaças de Arton] Aplicador de Parceiro:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 6. Rolador de Dádivas de Aharadak
// ---------------------------------------------------------------------------
function buildDadivasAharadakCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const tablesPack = findTablesPack();
    if (!tablesPack) {
      ui?.notifications?.error?.("Compêndio pub-ameacas-art-tabelas não encontrado.");
      return;
    }
    const data = await openFormDialog({
      title: "Rolador de Dádivas de Aharadak (Simbiontes)",
      okLabel: "Rolar Simbionte",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Outros poderes da Tormenta do hospedeiro</strong>
          <input type="number" name="outros" min="0" max="20" value="0" />
        </label>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="whisper" checked />
          <span>Sussurrar apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const outros = Math.max(0, Number(data.outros || 0));
    const cd = 10 + outros;
    const tbl = await loadTableByName(tablesPack, "Dádivas de Aharadak");
    if (!tbl) throw new Error("Tabela 'Dádivas de Aharadak' não encontrada.");
    const roll = await (new Roll(tbl.formula || "1d5")).evaluate();
    const draw = await tbl.draw({ roll, displayChat: false });
    const txt = (draw?.results || []).map((r) => resultText(r)).join(" / ") || "(Sem resultado)";

    await ChatMessage.create({
      speaker: { alias: "Templo de Aharadak" },
      content: \`
        <div style="\${warnCardStyle}">
          <h3 style="\${hStyle}">Dádiva de Aharadak — 1d5 = \${roll.total}</h3>
          <p style="margin:0 0 6px;">\${txt}</p>
          <p style="margin:0;font-size:12px;"><b>Teste de Implantação:</b> Constituição <b>CD \${cd}</b> (10 + \${outros} outro(s) poder(es) da Tormenta). Falha: simbionte ocupa 1 espaço vestido sem funcionar e causa <b>–1 Carisma</b> permanente.</p>
          <p style="\${metaStyle}">Tormenta 20 — Ameaças de Arton (JdA), pp. 60–61</p>
        </div>
      \`,
      whisper: getChatTargets(data.whisper)
    });
  } catch (err) {
    ui?.notifications?.error?.("Erro ao rolar Dádiva de Aharadak: " + (err?.message || err));
    console.error("[Ameaças de Arton] Dádivas de Aharadak:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 7. Buscador Rápido — Ameaças de Arton
// ---------------------------------------------------------------------------
function buildBuscadorRapidoCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const data = await openFormDialog({
      title: "Buscador Rápido — Ameaças de Arton",
      okLabel: "Buscar",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Termo de busca (mín. 2 caracteres)</strong>
          <input type="text" name="query" placeholder="Ex.: dragão, rhandomm, simbionte, kraken…" />
        </label>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="whisper" checked />
          <span>Exibir apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const q = normStr(data.query);
    if (q.length < 2) {
      ui?.notifications?.warn?.("Digite ao menos 2 caracteres para buscar.");
      return;
    }
    const packs = findAllAmeacasPacks();
    if (!packs.length) {
      ui?.notifications?.error?.("Nenhum compêndio pub-ameacas-art-* encontrado.");
      return;
    }
    const hits = [];
    for (const p of packs) {
      const idx = await p.getIndex();
      for (const e of idx) {
        if (normStr(e.name).includes(q)) {
          hits.push({
            packTitle: p.metadata?.label || p.collection,
            collection: p.collection,
            docName: p.documentName,
            id: e._id,
            name: e.name
          });
        }
      }
    }
    hits.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    const shown = hits.slice(0, 40);
    const body = shown.length
      ? '<ul style="margin:4px 0 0;padding-left:18px;font-size:12px;">' + shown.map((h) =>
          '<li>@UUID[Compendium.' + esc(h.collection) + '.' + esc(h.docName) + '.' + esc(h.id) + ']{' + esc(h.name) + '} <span style="opacity:0.7;">(' + esc(h.docName) + ')</span></li>'
        ).join("") + '</ul>'
      : '<p style="margin:0;">Nenhum resultado encontrado para <b>' + esc(data.query) + '</b>.</p>';
    const extra = hits.length > shown.length ? '<p style="' + metaStyle + '">Mostrando ' + shown.length + ' de ' + hits.length + ' resultados.</p>' : '';
    await ChatMessage.create({
      speaker: { alias: "Buscador — Ameaças de Arton" },
      content: '<div style="' + cardStyle + '"><h3 style="' + hStyle + '">Busca: "' + esc(data.query) + '" (' + hits.length + ')</h3>' + body + extra + '</div>',
      whisper: getChatTargets(data.whisper)
    });
  } catch (err) {
    ui?.notifications?.error?.("Erro no Buscador Rápido: " + (err?.message || err));
    console.error("[Ameaças de Arton] Buscador Rápido:", err);
  }
})();`;
}

// ---------------------------------------------------------------------------
// 8. Gerador de Encontro — Chefe Final / Arena
// ---------------------------------------------------------------------------
function buildChefeFinalCommand() {
  return `(async () => {
  try {
    if (!game?.ready) return;
${SHARED_HELPER}
    const ARENAS = ${JSON.stringify(ARENAS_DATA)};
    const RECURSOS = ${JSON.stringify(RECURSOS_DATA)};
    const arenaOpts = '<option value="random">🎲 Aleatória (1d10)</option>' + ARENAS.map((a, i) => '<option value="' + i + '">' + esc(a.name) + '</option>').join("");
    const data = await openFormDialog({
      title: "Gerador de Chefe Final — Rei da Arena (pp. 368–371)",
      okLabel: "Gerar Encontro Épico",
      content: \`
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Nome do Chefe Final</strong>
          <input type="text" name="nome" value="Senhor da Arena" />
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Patamar do Chefe</strong>
          <select name="patamar">
            <option value="0">Iniciante (2 recursos, RD —)</option>
            <option value="1" selected>Veterano (4 recursos, RD 5)</option>
            <option value="2">Campeão (6 recursos, RD 10)</option>
            <option value="3">Lenda (8 recursos, RD 20)</option>
          </select>
        </label>
        <label style="display:flex;flex-direction:column;gap:3px;">
          <strong>Arena</strong>
          <select name="arena">\${arenaOpts}</select>
        </label>
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="whisper" checked />
          <span>Sussurrar apenas para o Mestre (GM)</span>
        </label>
      \`
    });
    if (!data) return;
    const tierIdx = Number(data.patamar || 0);
    const tierNames = ["Iniciante", "Veterano", "Campeão", "Lenda"];
    const rdValues = ["—", "5", "10", "20"];
    const recCount = (tierIdx + 1) * 2;

    let arena;
    if (data.arena === "random") {
      const rA = await (new Roll("1d" + ARENAS.length)).evaluate();
      arena = ARENAS[rA.total - 1];
    } else {
      arena = ARENAS[Number(data.arena)] || ARENAS[0];
    }

    const pool = [...RECURSOS];
    const picked = [];
    for (let i = 0; i < recCount && pool.length; i++) {
      const r = await (new Roll("1d" + pool.length)).evaluate();
      picked.push(pool.splice(r.total - 1, 1)[0]);
    }

    const recList = picked
      .map((r, i) => '<li><b>' + (i + 1) + '. ' + esc(r.name) + ':</b> ' + esc(r.text) + '</li>')
      .join("");

    const content = \`
      <div style="\${warnCardStyle}">
        <h3 style="\${hStyle}">👑 Chefe Final: \${esc(data.nome || "Rei da Arena")} (\${tierNames[tierIdx]})</h3>
        <p style="margin:0 0 6px;font-size:12px;">
          <b>Ajustes (p. 368):</b> PV ×2 • PM +2/ND • <em>Maior que a Morte</em> • RD <b>\${rdValues[tierIdx]}</b> • ND +2 (XP/tesouro).
        </p>
        <p style="margin:0 0 6px;font-size:12px;">
          <b>Arena — \${esc(arena.name)}:</b> \${esc(arena.text)}
        </p>
        <p style="margin:0 0 4px;font-size:12px;"><b>Recursos da Arena (\${picked.length})</b> — <em>1 ação de movimento no fim do turno de cada PJ (1×/rodada por recurso):</em></p>
        <ul style="margin:0;padding-left:18px;font-size:12px;">\${recList}</ul>
        <p style="margin:6px 0 0;font-size:11px;opacity:0.8;">Identificar recurso: CD 15 + ND do chefe (perícia relacionada). Valores com barra: Iniciante/Veterano/Campeão/Lenda.</p>
        <p style="\${metaStyle}">Tormenta 20 — Ameaças de Arton (JdA), Chefe Final / Rei da Arena (pp. 368–371)</p>
      </div>
    \`;
    await ChatMessage.create({
      speaker: { alias: "Chefe Final — Ameaças de Arton" },
      content,
      whisper: getChatTargets(data.whisper)
    });
  } catch (err) {
    ui?.notifications?.error?.("Erro no Gerador de Chefe Final: " + (err?.message || err));
    console.error("[Ameaças de Arton] Chefe Final:", err);
  }
})();`;
}

module.exports = function buildMacros() {
  return [
    {
      name: 'Gerador de Encontro Aleatório (Ameaças de Arton)',
      type: 'script',
      img: safeIcon(ICONS.monstros),
      command: buildGeradorEncontroCommand()
    },
    {
      name: 'Calculadora de Parâmetros de Ameaça (Tabelas 2-3 A/B/C)',
      type: 'script',
      img: safeIcon(ICONS.combate),
      command: buildCalculadoraParametrosCommand()
    },
    {
      name: 'Extração de Recursos Naturais (CD 15 + ND)',
      type: 'script',
      img: safeIcon(ICONS.ferramenta),
      command: buildExtracaoRecursosCommand()
    },
    {
      name: 'Aplicador de Doenças, Maldições & Fenômenos Rubros',
      type: 'script',
      img: safeIcon(ICONS.veneno),
      command: buildAplicadorPerigosCommand()
    },
    {
      name: 'Aplicador de Parceiro, Montaria ou Familiar',
      type: 'script',
      img: safeIcon(ICONS.natureza),
      command: buildAplicadorParceiroCommand()
    },
    {
      name: 'Rolador de Dádivas de Aharadak',
      type: 'script',
      img: safeIcon(ICONS.carapacaDemoniaca),
      command: buildDadivasAharadakCommand()
    },
    {
      name: 'Buscador Rápido — Ameaças de Arton',
      type: 'script',
      img: safeIcon(ICONS.livro),
      command: buildBuscadorRapidoCommand()
    },
    {
      name: 'Gerador de Encontro — Chefe Final / Arena',
      type: 'script',
      img: safeIcon(ICONS.coroa),
      command: buildChefeFinalCommand()
    }
  ];
};
