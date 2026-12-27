#!/usr/bin/env node
/**
 * Macros utilitárias v3.2.1 — PUB-HEROIS-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Heróis de Arton)
 *
 * Exporta função retornando 7 especificações de macro Foundry v13-safe
 * (`{ name, type: 'script', img, command }`).
 *
 * Todas as macros:
 *   - São `async` com `try/catch` e guardas de ambiente (`game?.ready`, `ui?.notifications`)
 *   - Usam `globalThis.Dialog || foundry?.appv1?.api?.Dialog`
 *   - Usam `foundry.utils.escapeHTML` e `new Roll(...).evaluate()` (sem `{ async: true }`)
 *   - Resolvem dinamicamente o compêndio de tabelas (`pub-herois-art-tabelas` ou `pub-herois-de-arton-tabelas`)
 *   - Usam exclusivamente ícones verificados `systems/tormenta20/icons/...` via `helpers.js`
 */

const { ICONS } = require('./helpers');

const SHARED_TABLE_HELPER = `
    const findTablesPack = () => (
      game.packs.get("compendios-para-t20.pub-herois-art-tabelas")
      || game.packs.get("compendios-para-t20.pub-herois-de-arton-tabelas")
      || game.packs.find((p) => p.documentName === "RollTable" && /herois[-_]?(?:de[-_]?)?art.*tabelas/i.test(p.collection))
    );
    const loadTableByName = async (pack, exactName) => {
      const idx = await pack.getIndex();
      const entry = idx.find((e) => e.name === exactName);
      if (!entry) return null;
      return pack.getDocument(entry._id);
    };
    const resultText = (r) => r?.text || r?.description || r?.name || "(Sem resultado)";
    const rollTableDoc = async (pack, exactName) => {
      const tbl = await loadTableByName(pack, exactName);
      if (!tbl) throw new Error("Tabela não encontrada no compêndio: " + exactName);
      const draw = await tbl.roll();
      const first = draw?.results?.[0];
      return {
        name: exactName,
        total: draw?.roll?.total ?? "—",
        text: resultText(first)
      };
    };
    const cardStyle = "border-left:3px solid #8b2e2e;background:rgba(120,90,50,0.08);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const hStyle = "margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(120,90,50,0.35);font-size:14px;";
`;

function buildConceitoCommand() {
  return `/**
 * Gerar Conceito de Personagem (Heróis de Arton)
 * Rola Nome (Tabela 1-24), Aparência (1-25), Trejeito (1-26) e Objetivo (1-27)
 * diretamente do compêndio de tabelas de Heróis de Arton.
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
${SHARED_TABLE_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Heróis de Arton não encontrado.");
      return;
    }

    const RACAS = ["Humano", "Anão", "Dahllan", "Elfo", "Goblin", "Hynne", "Minotauro", "Qareen"];
    const racaOpts = [
      '<option value="">Aleatória</option>',
      ...RACAS.map((r) => '<option value="' + esc(r) + '">' + esc(r) + '</option>')
    ].join("");

    new DialogCls({
      title: "Gerar Conceito de Personagem — Heróis de Arton",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Raça (Tabela 1-24):</strong></label>
            <select id="ha-raca">\${racaOpts}</select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="ha-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        gerar: {
          icon: '<i class="fas fa-dice-d20"></i>',
          label: "Gerar Conceito",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              let raca = root.querySelector("#ha-raca")?.value || "";
              const whisper = !!root.querySelector("#ha-whisper")?.checked;
              if (!raca) {
                const rRoll = await (new Roll("1d" + RACAS.length)).evaluate();
                raca = RACAS[rRoll.total - 1];
              }

              const [nome, aparencia, trejeito, objetivo] = await Promise.all([
                rollTableDoc(pack, "Tabela 1-24: Nomes de Personagens — " + raca),
                rollTableDoc(pack, "Tabela 1-25: Aparência"),
                rollTableDoc(pack, "Tabela 1-26: Trejeitos"),
                rollTableDoc(pack, "Tabela 1-27: Objetivos")
              ]);

              const content = \`
                <div style="\${cardStyle}">
                  <h3 style="\${hStyle}">Conceito de Personagem (Heróis de Arton)</h3>
                  <p style="margin:3px 0;"><strong>Nome (\${esc(raca)}):</strong> \${esc(nome.text)} <span style="opacity:0.7;">(1d100: \${esc(nome.total)})</span></p>
                  <p style="margin:3px 0;"><strong>Aparência:</strong> \${esc(aparencia.text)} <span style="opacity:0.7;">(1d100: \${esc(aparencia.total)})</span></p>
                  <p style="margin:3px 0;"><strong>Trejeito:</strong> \${esc(trejeito.text)} <span style="opacity:0.7;">(1d100: \${esc(trejeito.total)})</span></p>
                  <p style="margin:3px 0;"><strong>Objetivo:</strong> \${esc(objetivo.text)} <span style="opacity:0.7;">(1d100: \${esc(objetivo.total)})</span></p>
                </div>
              \`;

              await ChatMessage.create({
                content,
                speaker: ChatMessage.getSpeaker(),
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][Conceito]", err);
              ui.notifications.error("Erro ao gerar conceito: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "gerar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][Conceito]", err);
    ui.notifications?.error("Erro ao abrir gerador de conceito: " + (err?.message || err));
  }
})();`;
}

function buildMontariaOuGuildaCommand() {
  return `/**
 * Gerar Nome de Montaria ou Guilda (Tabelas 1-28 e 1-29)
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
${SHARED_TABLE_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Heróis de Arton não encontrado.");
      return;
    }

    const rollChoice = async (kind) => {
      try {
        const lines = [];
        if (kind === "montaria" || kind === "ambos") {
          const m = await rollTableDoc(pack, "Tabela 1-28: Nomes para Montarias e Mascotes");
          lines.push('<p style="margin:3px 0;"><strong>Montaria / Mascote:</strong> ' + esc(m.text) + ' <span style="opacity:0.7;">(1d100: ' + esc(m.total) + ')</span></p>');
        }
        if (kind === "guilda" || kind === "ambos") {
          const g = await rollTableDoc(pack, "Tabela 1-29: Nomes para Guildas e Bandos");
          lines.push('<p style="margin:3px 0;"><strong>Guilda / Bando:</strong> ' + esc(g.text) + ' <span style="opacity:0.7;">(1d100: ' + esc(g.total) + ')</span></p>');
        }
        await ChatMessage.create({
          content: '<div style="' + cardStyle + '"><h3 style="' + hStyle + '">Nomes Aleatórios — Heróis de Arton</h3>' + lines.join("") + '</div>',
          speaker: ChatMessage.getSpeaker()
        });
      } catch (err) {
        console.error("[PUB-HEROIS-DE-ARTON][MontariaGuilda]", err);
        ui.notifications.error("Erro ao rolar nome: " + (err?.message || err));
      }
    };

    new DialogCls({
      title: "Gerar Nome de Montaria ou Guilda",
      content: "<p>Escolha qual tabela aleatória deseja rolar (Tabelas 1-28 e 1-29):</p>",
      buttons: {
        montaria: { label: "Montaria / Mascote", callback: () => rollChoice("montaria") },
        guilda: { label: "Guilda / Bando", callback: () => rollChoice("guilda") },
        ambos: { label: "Rolar Ambos", callback: () => rollChoice("ambos") }
      },
      default: "montaria"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][MontariaGuilda]", err);
    ui.notifications?.error("Erro ao abrir gerador: " + (err?.message || err));
  }
})();`;
}

function buildCombateAvancadoCommand() {
  return `/**
 * Combate Avançado: Acerto Crítico / Falha Crítica / Teste de Morte
 * (Tabelas 4-3, 4-4, 4-5 e 4-6 — Heróis de Arton, pp. 298–303)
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
${SHARED_TABLE_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Heróis de Arton não encontrado.");
      return;
    }

    const findCritText = async (dano, locGrupo, severidade) => {
      const clamped = Math.max(1, Math.min(14, Number(severidade) || 1));
      const tName = "Tabela 4-4: Acerto Crítico — " + dano + " (" + locGrupo + ")";
      const tbl = await loadTableByName(pack, tName);
      if (!tbl) throw new Error("Tabela não encontrada: " + tName);
      const hit = tbl.results.find((r) => clamped >= r.range[0] && clamped <= r.range[1]);
      return { tableName: tName, text: resultText(hit) };
    };

    const normalizeLocGroup = (raw) => {
      const s = String(raw || "").toLowerCase();
      if (s.includes("perna")) return "Perna";
      if (s.includes("bra")) return "Braço";
      if (s.includes("cabe")) return "Cabeça";
      return "Tronco";
    };

    new DialogCls({
      title: "Combate Avançado — Heróis de Arton",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;min-width:340px;">
          <div class="form-group">
            <label><strong>Modo:</strong></label>
            <select id="ha-modo">
              <option value="critico">Acerto Crítico (Tabelas 4-3 e 4-4)</option>
              <option value="falha">Falha Crítica (Tabela 4-6)</option>
              <option value="morte">Teste de Morte Alternativa (Tabela 4-5)</option>
            </select>
          </div>
          <fieldset id="ha-crit-opts" style="border:1px solid rgba(120,90,50,0.35);padding:6px 8px;border-radius:4px;">
            <legend><strong>Acerto Crítico</strong></legend>
            <div class="form-group">
              <label>Tipo de Dano:</label>
              <select id="ha-dano">
                <option value="Corte">Corte</option>
                <option value="Impacto">Impacto</option>
                <option value="Perfuração">Perfuração</option>
                <option value="Energia">Energia (ácido, fogo, frio, etc.)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Multiplicador:</label>
              <select id="ha-mult">
                <option value="0">×2 (+0)</option>
                <option value="2">×3 (+2)</option>
                <option value="3">×4 (+3)</option>
                <option value="4">×5 ou maior (+4)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Localização:</label>
              <select id="ha-loc">
                <option value="auto">Aleatória (1d10 — Tabela 4-3)</option>
                <option value="Perna">Mirada: Perna</option>
                <option value="Tronco">Mirada: Tronco</option>
                <option value="Braço">Mirada: Braço</option>
                <option value="Cabeça">Mirada: Cabeça</option>
              </select>
            </div>
          </fieldset>
          <fieldset id="ha-morte-opts" style="border:1px solid rgba(120,90,50,0.35);padding:6px 8px;border-radius:4px;display:none;">
            <legend><strong>Teste de Morte (Constituição)</strong></legend>
            <div class="form-group">
              <label>Bônus de Constituição:</label>
              <input type="number" id="ha-con" value="0" />
            </div>
            <div class="form-group">
              <label>Vezes moribundo na cena:</label>
              <input type="number" id="ha-vezes" value="1" min="1" />
            </div>
            <div class="form-group">
              <label>Testes já feitos na cena:</label>
              <input type="number" id="ha-feitos" value="0" min="0" />
            </div>
          </fieldset>
        </form>
      \`,
      render: (html) => {
        const root = html[0] || html;
        const modoEl = root.querySelector("#ha-modo");
        const critFs = root.querySelector("#ha-crit-opts");
        const morteFs = root.querySelector("#ha-morte-opts");
        const sync = () => {
          critFs.style.display = modoEl.value === "critico" ? "" : "none";
          morteFs.style.display = modoEl.value === "morte" ? "" : "none";
        };
        modoEl.addEventListener("change", sync);
        sync();
      },
      buttons: {
        rolar: {
          icon: '<i class="fas fa-skull-crossbones"></i>',
          label: "Rolar",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const modo = root.querySelector("#ha-modo")?.value || "critico";

              if (modo === "falha") {
                const f = await rollTableDoc(pack, "Tabela 4-6: Falhas Críticas");
                await ChatMessage.create({
                  content: \`
                    <div style="\${cardStyle}">
                      <h3 style="\${hStyle}">Falha Crítica (1d100: \${esc(f.total)})</h3>
                      <p style="margin:3px 0;">\${esc(f.text)}</p>
                    </div>
                  \`,
                  speaker: ChatMessage.getSpeaker()
                });
                return;
              }

              if (modo === "morte") {
                const con = Number(root.querySelector("#ha-con")?.value || 0);
                const vezes = Math.max(1, Number(root.querySelector("#ha-vezes")?.value || 1));
                const feitos = Math.max(0, Number(root.querySelector("#ha-feitos")?.value || 0));
                const cd = 10 + 2 * (vezes - 1) + 2 * feitos;
                const roll = await (new Roll("1d20 + @con", { con })).evaluate();
                const diff = roll.total - cd;
                let resultado = "";
                if (diff <= -10) resultado = "Falha por 10 ou mais — Morre.";
                else if (diff <= -5) resultado = "Falha por 5 ou mais — Sofre uma lesão (–2 cumulativo em perícias; ou Ferimento Permanente).";
                else if (diff < 0) resultado = "Falha — Continua moribundo.";
                else if (diff >= 5) resultado = "Passa por 5 ou mais — Perde a condição moribundo e acorda com 1 PV.";
                else resultado = "Passa — Perde a condição moribundo e acorda em 1d4 horas com 1 PV.";

                await ChatMessage.create({
                  content: \`
                    <div style="\${cardStyle}">
                      <h3 style="\${hStyle}">Teste de Morte (Tabela 4-5)</h3>
                      <p style="margin:3px 0;"><strong>Rolagem:</strong> \${esc(roll.total)} (\${esc(roll.result)}) vs <strong>CD \${cd}</strong></p>
                      <p style="margin:3px 0;"><strong>Resultado:</strong> \${esc(resultado)}</p>
                    </div>
                  \`,
                  speaker: ChatMessage.getSpeaker(),
                  rolls: [roll]
                });
                return;
              }

              const dano = root.querySelector("#ha-dano")?.value || "Corte";
              const multMod = Number(root.querySelector("#ha-mult")?.value || 0);
              const locSel = root.querySelector("#ha-loc")?.value || "auto";

              let locTexto = locSel;
              let locRollInfo = "Ataque Mirado";
              if (locSel === "auto") {
                const lRes = await rollTableDoc(pack, "Tabela 4-3: Localização (Ataques Mirados / Críticos)");
                locTexto = lRes.text;
                locRollInfo = "1d10: " + lRes.total;
              }
              const locGrupo = normalizeLocGroup(locTexto);
              const sevRoll = await (new Roll("1d10 + @mod", { mod: multMod })).evaluate();
              const sevTotal = sevRoll.total;
              const crit = await findCritText(dano, locGrupo, sevTotal);

              await ChatMessage.create({
                content: \`
                  <div style="\${cardStyle}">
                    <h3 style="\${hStyle}">Efeito Crítico — \${esc(dano)}</h3>
                    <p style="margin:3px 0;"><strong>Localização:</strong> \${esc(locTexto)} <span style="opacity:0.7;">(\${esc(locRollInfo)})</span></p>
                    <p style="margin:3px 0;"><strong>Severidade:</strong> \${esc(sevTotal)} <span style="opacity:0.7;">(1d10+\${multMod})</span></p>
                    <p style="margin:3px 0;"><strong>Efeito:</strong> \${esc(crit.text)}</p>
                  </div>
                \`,
                speaker: ChatMessage.getSpeaker(),
                rolls: [sevRoll]
              });
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][CombateAvancado]", err);
              ui.notifications.error("Erro no Combate Avançado: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][CombateAvancado]", err);
    ui.notifications?.error("Erro ao abrir Combate Avançado: " + (err?.message || err));
  }
})();`;
}

function buildItemInteligenteCommand() {
  return `/**
 * Gerar Item Mágico Inteligente (Tabelas 3-13, 3-14 e 3-15 — Heróis de Arton, pp. 269–270)
 * Rola Int/Sab/Car (3d6 -> Tabela 1-1 T20 JdA), capacidades, poderes únicos, PM e Ego.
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
${SHARED_TABLE_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Heróis de Arton não encontrado.");
      return;
    }

    // Tabela 1-1 de Tormenta 20 (JdA, p. 17)
    const convAttr = (sum) => {
      if (sum <= 7) return -2;
      if (sum <= 9) return -1;
      if (sum <= 11) return 0;
      if (sum <= 13) return 1;
      if (sum <= 15) return 2;
      if (sum <= 17) return 3;
      return 4;
    };

    const CATS = {
      menor: { label: "Item Mágico Menor", nivel: 9, egoBase: 5 },
      medio: { label: "Item Mágico Médio", nivel: 13, egoBase: 10 },
      maior: { label: "Item Mágico Maior", nivel: 17, egoBase: 15 },
      artefato: { label: "Artefato", nivel: 20, egoBase: 20 }
    };

    const parseAttrMods = (txt) => {
      const m = String(txt || "").replace(/[–−]/g, "-");
      const get = (k) => {
        const rx = new RegExp(k + "\\\\s*([+-]?\\\\d+)");
        const hit = m.match(rx);
        return hit ? Number(hit[1]) : 0;
      };
      return { int: get("Int"), sab: get("Sab"), car: get("Car") };
    };

    const parsePowerCounts = (txt) => {
      const s = String(txt || "").toLowerCase();
      let menores = 1;
      let maiores = 0;
      if (s.includes("três menores")) menores = 3;
      else if (s.includes("dois menores")) menores = 2;
      if (s.includes("dois maiores")) maiores = 2;
      else if (s.includes("um poder maior") || s.includes("um maior")) maiores = 1;
      return { menores, maiores };
    };

    const rollDistinct = async (tblName, count) => {
      const picked = [];
      const seen = new Set();
      let guard = 0;
      while (picked.length < count && guard < 40) {
        guard++;
        const res = await rollTableDoc(pack, tblName);
        if (!seen.has(res.text)) {
          seen.add(res.text);
          picked.push(res);
        }
      }
      return picked;
    };

    new DialogCls({
      title: "Gerar Item Mágico Inteligente",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Categoria do Item:</strong></label>
            <select id="ha-cat">
              <option value="menor">Menor (Nível 9 • Ego base 5)</option>
              <option value="medio">Médio (Nível 13 • Ego base 10)</option>
              <option value="maior">Maior (Nível 17 • Ego base 15)</option>
              <option value="artefato">Artefato (Nível 20 • Ego base 20)</option>
            </select>
          </div>
        </form>
      \`,
      buttons: {
        gerar: {
          icon: '<i class="fas fa-hat-wizard"></i>',
          label: "Gerar Item",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const catKey = root.querySelector("#ha-cat")?.value || "menor";
              const cat = CATS[catKey] || CATS.menor;

              const [rInt, rSab, rCar] = await Promise.all([
                (new Roll("3d6")).evaluate(),
                (new Roll("3d6")).evaluate(),
                (new Roll("3d6")).evaluate()
              ]);
              const baseInt = convAttr(rInt.total);
              const baseSab = convAttr(rSab.total);
              const baseCar = convAttr(rCar.total);

              const [capAttr, capSent, capCom, capPod] = await Promise.all([
                rollTableDoc(pack, "Tabela 3-13: Itens Mágicos Inteligentes — Atributos"),
                rollTableDoc(pack, "Tabela 3-13: Itens Mágicos Inteligentes — Sentidos"),
                rollTableDoc(pack, "Tabela 3-13: Itens Mágicos Inteligentes — Comunicação"),
                rollTableDoc(pack, "Tabela 3-13: Itens Mágicos Inteligentes — Poderes Secundários")
              ]);

              const mods = parseAttrMods(capAttr.text);
              const finInt = baseInt + mods.int;
              const finSab = baseSab + mods.sab;
              const finCar = baseCar + mods.car;

              const { menores, maiores } = parsePowerCounts(capPod.text);
              const [pMenores, pMaiores] = await Promise.all([
                rollDistinct("Tabela 3-14: Poderes de Itens Mágicos Inteligentes — Menores", menores),
                rollDistinct("Tabela 3-14: Poderes de Itens Mágicos Inteligentes — Maiores", maiores)
              ]);

              const pmTotal = cat.nivel + finInt + finSab + finCar;
              const comLower = capCom.text.toLowerCase();
              const egoCom = comLower.includes("telepatia") ? 2 : (comLower.includes("fala") ? 1 : 0);
              const egoTotal = cat.egoBase + finInt + finSab + finCar + menores * 1 + maiores * 2 + egoCom;

              const fmt = (n) => (n >= 0 ? "+" + n : String(n));
              const listHtml = (arr) => arr.length
                ? "<ul style='margin:2px 0 4px 18px;padding:0;'>" + arr.map((p) => "<li>" + esc(p.text) + " <span style='opacity:0.65;'>(" + esc(p.total) + ")</span></li>").join("") + "</ul>"
                : "<em>Nenhum</em>";

              await ChatMessage.create({
                content: \`
                  <div style="\${cardStyle}">
                    <h3 style="\${hStyle}">Item Mágico Inteligente — \${esc(cat.label)}</h3>
                    <p style="margin:3px 0;"><strong>Nível:</strong> \${cat.nivel}º • <strong>PM:</strong> \${pmTotal} • <strong>Ego (CD Vontade):</strong> \${egoTotal}</p>
                    <p style="margin:3px 0;"><strong>Atributos:</strong> Int \${fmt(finInt)}, Sab \${fmt(finSab)}, Car \${fmt(finCar)} <span style="opacity:0.7;">(base 3d6: \${rInt.total}/\${rSab.total}/\${rCar.total}; mod: \${esc(capAttr.text)})</span></p>
                    <p style="margin:3px 0;"><strong>Sentidos:</strong> \${esc(capSent.text)} <span style="opacity:0.7;">(\${esc(capSent.total)})</span></p>
                    <p style="margin:3px 0;"><strong>Comunicação:</strong> \${esc(capCom.text)} <span style="opacity:0.7;">(\${esc(capCom.total)})</span></p>
                    <p style="margin:3px 0;"><strong>Poderes Menores (\${menores}):</strong></p>\${listHtml(pMenores)}
                    \${maiores > 0 ? '<p style="margin:3px 0;"><strong>Poderes Maiores (' + maiores + '):</strong></p>' + listHtml(pMaiores) : ""}
                  </div>
                \`,
                speaker: ChatMessage.getSpeaker()
              });
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][ItemInteligente]", err);
              ui.notifications.error("Erro ao gerar item inteligente: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "gerar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][ItemInteligente]", err);
    ui.notifications?.error("Erro ao abrir gerador: " + (err?.message || err));
  }
})();`;
}

function buildEventoDominioCommand() {
  return `/**
 * Evento Aleatório de Domínio (Tabela 4-13 — Heróis de Arton, pp. 325–327)
 * Rola automaticamente a sub-tabela 1d6 quando sair Fenômeno Mágico, Fenômeno Natural ou Regalia.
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
${SHARED_TABLE_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Heróis de Arton não encontrado.");
      return;
    }

    new DialogCls({
      title: "Evento Aleatório de Domínio",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Nível do Domínio (0–7):</strong></label>
            <input type="number" id="ha-dom-nivel" value="1" min="0" max="7" />
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="ha-dom-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        rolar: {
          icon: '<i class="fas fa-chess-rook"></i>',
          label: "Rolar Evento",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const nivel = Math.max(0, Math.min(7, Number(root.querySelector("#ha-dom-nivel")?.value || 1)));
              const whisper = !!root.querySelector("#ha-dom-whisper")?.checked;
              const cd = 25 + 2 * nivel;

              const ev = await rollTableDoc(pack, "Tabela 4-13: Eventos Aleatórios de Domínio");
              let subHtml = "";
              if (/^Fenômeno mágico/i.test(ev.text)) {
                const sub = await rollTableDoc(pack, "Eventos de Domínio — Fenômeno Mágico");
                subHtml = '<p style="margin:3px 0;"><strong>Sub-tabela (1d6: ' + esc(sub.total) + '):</strong> ' + esc(sub.text) + '</p>';
              } else if (/^Fenômeno natural/i.test(ev.text)) {
                const sub = await rollTableDoc(pack, "Eventos de Domínio — Fenômeno Natural");
                subHtml = '<p style="margin:3px 0;"><strong>Sub-tabela (1d6: ' + esc(sub.total) + '):</strong> ' + esc(sub.text) + '</p>';
              } else if (/^Regalia/i.test(ev.text)) {
                const sub = await rollTableDoc(pack, "Eventos de Domínio — Regalia");
                subHtml = '<p style="margin:3px 0;"><strong>Sub-tabela (1d6: ' + esc(sub.total) + '):</strong> ' + esc(sub.text) + '</p>';
              }

              await ChatMessage.create({
                content: \`
                  <div style="\${cardStyle}">
                    <h3 style="\${hStyle}">Evento de Domínio (Nível \${nivel} • CD \${cd})</h3>
                    <p style="margin:3px 0;"><strong>1d100 (\${esc(ev.total)}):</strong> \${esc(ev.text)}</p>
                    \${subHtml}
                  </div>
                \`,
                speaker: ChatMessage.getSpeaker(),
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][EventoDominio]", err);
              ui.notifications.error("Erro ao rolar evento de domínio: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][EventoDominio]", err);
    ui.notifications?.error("Erro ao abrir Evento de Domínio: " + (err?.message || err));
  }
})();`;
}

function buildResumoBaseCommand() {
  return `/**
 * Resumo da Base Selecionada (Actor type: "bases")
 * Exibe Porte, Segurança, Residentes e Cômodos/Mobílias ocupados vs limite.
 */
(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
    const PORTE_LABELS = {
      min: "Mínima",
      mod: "Modesta",
      bas: "Básica",
      for: "Fortificada",
      gra: "Grande",
      sup: "Suprema"
    };
    const PORTE_ROOMS = { min: 0, mod: 3, bas: 6, for: 9, gra: 12, sup: 15 };

    const postBaseSummary = async (base) => {
      const sys = base.system || {};
      const porteKey = String(sys.porte || "bas");
      const porteLabel = PORTE_LABELS[porteKey] || porteKey;
      const roomsLimit = Number.isFinite(Number(sys.rooms)) ? Number(sys.rooms) : (PORTE_ROOMS[porteKey] ?? 6);
      const segBase = Number(sys.seguranca?.base ?? 0);
      const segBonus = Number(sys.seguranca?.bonus ?? 0);
      const segTotal = Number.isFinite(Number(sys.seguranca?.total)) ? Number(sys.seguranca.total) : (segBase + segBonus);

      const comodos = base.items.filter((i) => i.type === "comodo");
      const mobilias = base.items.filter((i) => i.type === "mobilia");
      const residentes = Array.isArray(sys.residentes) ? sys.residentes : [];
      const ocupacao = comodos.length;
      const alerta = ocupacao > roomsLimit
        ? ' <span style="color:#a00;font-weight:bold;">(ACIMA DO LIMITE!)</span>'
        : "";

      const listNames = (arr) => arr.length
        ? arr.map((i) => esc(i.name)).join(", ")
        : "<em>Nenhum</em>";

      await ChatMessage.create({
        content: \`
          <div style="border-left:3px solid #2f855a;background:rgba(47,133,90,0.07);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;">
            <h3 style="margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(47,133,90,0.35);font-size:14px;">Resumo da Base — \${esc(base.name)}</h3>
            <p style="margin:3px 0;"><strong>Tipo:</strong> \${esc(sys.tipo || "Base")} • <strong>Porte:</strong> \${esc(porteLabel)}</p>
            <p style="margin:3px 0;"><strong>Segurança:</strong> \${segTotal} <span style="opacity:0.7;">(base \${segBase} + bônus \${segBonus})</span></p>
            <p style="margin:3px 0;"><strong>Cômodos ocupados:</strong> \${ocupacao} / \${roomsLimit}\${alerta}</p>
            <p style="margin:3px 0;"><strong>Cômodos (\${comodos.length}):</strong> \${listNames(comodos)}</p>
            <p style="margin:3px 0;"><strong>Mobílias (\${mobilias.length}):</strong> \${listNames(mobilias)}</p>
            <p style="margin:3px 0;"><strong>Residentes:</strong> \${residentes.length}</p>
          </div>
        \`,
        speaker: ChatMessage.getSpeaker({ actor: base })
      });
    };

    const controlledBase = canvas?.tokens?.controlled?.map((t) => t.actor).find((a) => a?.type === "bases");
    if (controlledBase) {
      await postBaseSummary(controlledBase);
      return;
    }

    const bases = game.actors.filter((a) => a.type === "bases");
    if (!bases.length) {
      ui.notifications.warn("Selecione um token de Base ou importe um ator do tipo Base no mundo.");
      return;
    }

    const DialogCls = globalThis.Dialog || foundry?.appv1?.api?.Dialog;
    if (!DialogCls) {
      await postBaseSummary(bases[0]);
      return;
    }

    const opts = bases.map((b) => '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>').join("");
    new DialogCls({
      title: "Resumo da Base Selecionada",
      content: '<form><div class="form-group"><label><strong>Base:</strong></label><select id="ha-base-id">' + opts + '</select></div></form>',
      buttons: {
        ok: {
          label: "Exibir Resumo",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const id = root.querySelector("#ha-base-id")?.value;
              const base = game.actors.get(id);
              if (base) await postBaseSummary(base);
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][ResumoBase]", err);
              ui.notifications.error("Erro ao gerar resumo da base: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "ok"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][ResumoBase]", err);
    ui.notifications?.error("Erro ao ler Base: " + (err?.message || err));
  }
})();`;
}

function buildTreinoDistincaoCommand() {
  return `/**
 * Rolar Treino / Admissão de Distinção
 * Dialog v13 para rolar qualquer perícia do ator selecionado (ou bônus manual) vs CD customizável.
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
    const SKILLS = [
      ["acro", "Acrobacia"], ["ades", "Adestramento"], ["atle", "Atletismo"], ["atua", "Atuação"],
      ["cava", "Cavalgar"], ["conh", "Conhecimento"], ["cura", "Cura"], ["dipl", "Diplomacia"],
      ["enga", "Enganação"], ["fort", "Fortitude"], ["furt", "Furtividade"], ["guer", "Guerra"],
      ["inic", "Iniciativa"], ["inti", "Intimidação"], ["intu", "Intuição"], ["inve", "Investigação"],
      ["joga", "Jogatina"], ["ladi", "Ladinagem"], ["luta", "Luta"], ["mist", "Misticismo"],
      ["nobr", "Nobreza"], ["perc", "Percepção"], ["pilo", "Pilotagem"], ["pont", "Pontaria"],
      ["refl", "Reflexos"], ["reli", "Religião"], ["sobr", "Sobrevivência"], ["vont", "Vontade"]
    ];

    const actor = canvas?.tokens?.controlled?.[0]?.actor || game.user?.character || null;
    const skillOpts = SKILLS.map(([k, label]) => {
      const val = actor?.system?.pericias?.[k]?.value;
      const suffix = Number.isFinite(Number(val)) ? " (" + (val >= 0 ? "+" : "") + val + ")" : "";
      return '<option value="' + k + '">' + esc(label + suffix) + '</option>';
    }).join("");

    new DialogCls({
      title: "Treino / Admissão de Distinção",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;min-width:320px;">
          <p style="margin:0;font-size:12px;opacity:0.85;"><strong>Ator:</strong> \${esc(actor ? actor.name : "Nenhum (usando modificador manual)")}</p>
          <div class="form-group">
            <label><strong>Perícia:</strong></label>
            <select id="ha-td-skill">\${skillOpts}</select>
          </div>
          <div class="form-group">
            <label><strong>CD do Teste:</strong></label>
            <input type="number" id="ha-td-cd" value="20" min="0" />
          </div>
          <div class="form-group">
            <label><strong>Bônus / Penalidade extra:</strong></label>
            <input type="number" id="ha-td-mod" value="0" />
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="ha-td-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        rolar: {
          icon: '<i class="fas fa-dice-d20"></i>',
          label: "Rolar Teste",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const skillKey = root.querySelector("#ha-td-skill")?.value || "luta";
              const skillLabel = (SKILLS.find((s) => s[0] === skillKey) || [skillKey, skillKey])[1];
              const cd = Number(root.querySelector("#ha-td-cd")?.value || 20);
              const extraMod = Number(root.querySelector("#ha-td-mod")?.value || 0);
              const whisper = !!root.querySelector("#ha-td-whisper")?.checked;

              const baseVal = Number(actor?.system?.pericias?.[skillKey]?.value ?? 0);
              const totalMod = baseVal + extraMod;
              const roll = await (new Roll("1d20 + @mod", { mod: totalMod })).evaluate();
              const passed = roll.total >= cd;
              const margin = roll.total - cd;
              const statusColor = passed ? "#2f855a" : "#a00";
              const statusLabel = passed
                ? "SUCESSO (+" + margin + ")"
                : "FALHA (" + margin + ")";

              ui.notifications.info(skillLabel + ": " + roll.total + " vs CD " + cd + " — " + statusLabel);

              await ChatMessage.create({
                content: \`
                  <div style="border-left:3px solid \${statusColor};background:rgba(120,90,50,0.07);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;">
                    <h3 style="margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(120,90,50,0.3);font-size:14px;">Admissão / Treino — \${esc(skillLabel)}</h3>
                    <p style="margin:3px 0;"><strong>Personagem:</strong> \${esc(actor ? actor.name : "Sem ator selecionado")}</p>
                    <p style="margin:3px 0;"><strong>Rolagem:</strong> \${esc(roll.total)} <span style="opacity:0.7;">(1d20 + \${totalMod})</span> vs <strong>CD \${cd}</strong></p>
                    <p style="margin:3px 0;color:\${statusColor};font-weight:bold;">\${esc(statusLabel)}</p>
                  </div>
                \`,
                speaker: ChatMessage.getSpeaker({ actor }),
                rolls: [roll],
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-HEROIS-DE-ARTON][TreinoDistincao]", err);
              ui.notifications.error("Erro ao rolar teste: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-HEROIS-DE-ARTON][TreinoDistincao]", err);
    ui.notifications?.error("Erro ao abrir macro de Admissão: " + (err?.message || err));
  }
})();`;
}

function buildMacros() {
  return [
    {
      name: 'Gerar Conceito de Personagem (Heróis de Arton)',
      type: 'script',
      img: ICONS.origem,
      command: buildConceitoCommand()
    },
    {
      name: 'Gerar Nome de Montaria ou Guilda',
      type: 'script',
      img: ICONS.animal,
      command: buildMontariaOuGuildaCommand()
    },
    {
      name: 'Combate Avançado: Acerto / Falha Crítica',
      type: 'script',
      img: ICONS.combate,
      command: buildCombateAvancadoCommand()
    },
    {
      name: 'Gerar Item Mágico Inteligente',
      type: 'script',
      img: ICONS.amuleto,
      command: buildItemInteligenteCommand()
    },
    {
      name: 'Evento Aleatório de Domínio',
      type: 'script',
      img: ICONS.coroa,
      command: buildEventoDominioCommand()
    },
    {
      name: 'Resumo da Base Selecionada',
      type: 'script',
      img: ICONS.svgChair,
      command: buildResumoBaseCommand()
    },
    {
      name: 'Rolar Treino / Admissão de Distinção',
      type: 'script',
      img: ICONS.destino,
      command: buildTreinoDistincaoCommand()
    }
  ];
}

module.exports = buildMacros;
