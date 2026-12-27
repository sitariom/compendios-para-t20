#!/usr/bin/env node
/**
 * Macros utilitárias v3.3.3 — PUB-DEUSES-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Deuses de Arton)
 *
 * Exporta função `buildMacros()` retornando 8 especificações de macro Foundry VTT v13-safe
 * (`{ name, type: 'script', img, command }`).
 *
 * Todas as macros:
 *   - São `async` com `try/catch` e guardas de ambiente (`game?.ready`, `ui?.notifications`)
 *   - Usam `globalThis.Dialog || foundry?.appv1?.api?.Dialog`
 *   - Usam `foundry.utils.escapeHTML` e `new Roll(...).evaluate()` (sem `{ async: true }`)
 *   - Resolvem dinamicamente `compendios-para-t20.pub-deuses-art-*`
 *   - Usam exclusivamente ícones `.webp` verificados via `helpers.js` (ZERO `icons/svg/*`)
 */

const { ICONS, safeIcon } = require('./helpers');

const SHARED_HELPER = `
    const findTablesPack = () => (
      game.packs.get("compendios-para-t20.pub-deuses-art-tabelas")
      || game.packs.get("compendios-para-t20.pub-deuses-de-arton-tabelas")
      || game.packs.find((p) => p.documentName === "RollTable" && /deuses[-_]?(?:de[-_]?)?art.*tabelas/i.test(p.collection))
    );
    const findActorsPack = () => (
      game.packs.get("compendios-para-t20.pub-deuses-art-ameacas")
      || game.packs.get("compendios-para-t20.pub-deuses-de-arton-ameacas")
      || game.packs.find((p) => p.documentName === "Actor" && /deuses[-_]?(?:de[-_]?)?art.*ameacas/i.test(p.collection))
    );
    const normStr = (s) => String(s ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .trim();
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
    const rollTableDoc = async (pack, targetName, fallbackFormula = "1d20") => {
      const tbl = await loadTableByName(pack, targetName);
      if (!tbl) throw new Error("Tabela não encontrada no compêndio: " + targetName);
      const formula = tbl.formula || fallbackFormula;
      const roll = await (new Roll(formula)).evaluate();
      const draw = await tbl.draw({ roll, displayChat: false });
      const results = (draw?.results || []).map((r) => resultText(r));
      return {
        name: tbl.name,
        formula,
        roll,
        total: roll.total,
        text: results.length ? results.join(" / ") : "(Sem resultado)",
        results
      };
    };
    const cardStyle = "border-left:3px solid #b78a2e;background:rgba(168,128,38,0.10);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const warnCardStyle = "border-left:3px solid #8b2e2e;background:rgba(139,46,46,0.10);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const hStyle = "margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(168,128,38,0.38);font-size:14px;";
    const metaStyle = "opacity:0.75;font-size:11px;margin-top:5px;";
`;

// Regras exatas de devoção extraídas de Deuses de Arton (JdA), pp. 34–35 (PDF pp. 36–37)
const FREE_RACES = ['Humano', 'Meio-Elfo', 'Meio-Orc', 'Minauro', 'Moreau', 'Finntroll'];
const FREE_CLASSES = ['Clérigo', 'Frade'];
const DUYSHIDAKK_RACES = ['Bugbear', 'Goblin', 'Hobgoblin', 'Orc'];

const HERANCA_PLANAR_MAP = {
  'Al-Gazara': 'Nimb',
  'Arbória': 'Allihanna',
  'Chacina': 'Megalokk',
  'Deathok': '',
  'Drashantyr': 'Kallyadranoch',
  'Kundali': '',
  'Magika': 'Wynna',
  'Nivenciuén': '',
  'Odisseia': 'Valkaria',
  'Ordine': 'Khalmyr',
  'Pelágia': 'Oceano',
  'Pyra': 'Thyatis',
  'Ramknal': 'Hyninn',
  'Serena': 'Marah',
  'Skerry': '',
  'Solaris': 'Azgher',
  'Sombria': 'Tenebra',
  'Sora': 'Lin-Wu',
  'Terápolis': '',
  'Venomia': 'Sszzaas',
  'Vitalia': 'Lena',
  'Werra': 'Arsenal'
};

const DEITY_RULES = [
  { name: 'Aharadak', all: true, races: [], classes: [] },
  {
    name: 'Allihanna',
    races: [
      'Centauro', 'Ceratops', 'Dahllan', 'Duende', 'Eiradaan', 'Elfo', 'Elfo-do-mar',
      'Galokk', 'Gnoll', 'Nagah', 'Ogro', 'Orc', 'Pteros', 'Sátiro', 'Sílfide',
      'Tabrachi', 'Velocis', 'Voracis'
    ],
    classes: ['Bárbaro', 'Caçador', 'Druida', 'Treinador']
  },
  {
    name: 'Arsenal',
    races: [
      'Anão', 'Bugbear', 'Ceratops', 'Elfo-do-mar', 'Galokk', 'Hobgoblin',
      'Kallyanach', 'Kaijin', 'Minotauro', 'Nezumi', 'Ogro', 'Orc', 'Tengu',
      'Voracis', 'Yidishan'
    ],
    classes: ['Bárbaro', 'Cavaleiro', 'Guerreiro', 'Lutador']
  },
  {
    name: 'Azgher',
    races: ['Aggelus', 'Ceratops', 'Qareen'],
    classes: ['Arcanista', 'Bárbaro', 'Caçador', 'Cavaleiro', 'Guerreiro', 'Nobre', 'Paladino']
  },
  {
    name: 'Hyninn',
    races: [
      'Duende', 'Elfo-do-mar', 'Gnoll', 'Goblin', 'Harpia', 'Hynne', 'Kappa',
      'Nagah', 'Naidora', 'Sátiro', 'Sílfide'
    ],
    classes: ['Bardo', 'Bucaneiro', 'Ladino', 'Inventor', 'Nobre']
  },
  {
    name: 'Kallyadranoch',
    races: ['Elfo', 'Finntroll', 'Kallyanach', 'Kobolds', 'Medusa', 'Nagah', 'Naidora', 'Sulfure'],
    classes: ['Arcanista', 'Cavaleiro', 'Guerreiro', 'Lutador', 'Nobre']
  },
  {
    name: 'Khalmyr',
    races: ['Aggelus', 'Anão', 'Kobolds', 'Tengu'],
    classes: ['Cavaleiro', 'Guerreiro', 'Nobre', 'Paladino']
  },
  {
    name: 'Lena',
    races: ['Ceratops', 'Dahllan', 'Eiradaan', 'Qareen', 'Kappa', 'Kobolds', 'Pteros', 'Velocis'],
    classes: ['Nobre', 'Paladino']
  },
  {
    name: 'Lin-Wu',
    races: ['Anão', 'Kaijin', 'Kappa', 'Mashin', 'Tengu'],
    classes: ['Cavaleiro', 'Guerreiro', 'Nobre', 'Paladino']
  },
  {
    name: 'Marah',
    races: ['Aggelus', 'Elfo', 'Gnoll', 'Hynne', 'Qareen', 'Pteros', 'Sátiro', 'Velocis'],
    classes: ['Bardo', 'Nobre', 'Paladino']
  },
  {
    name: 'Megalokk',
    races: [
      'Bugbear', 'Centauro', 'Ceratops', 'Elfo-do-mar', 'Finntroll', 'Galokk',
      'Gnoll', 'Goblin', 'Harpia', 'Hobgoblin', 'Kallyanach', 'Kobolds', 'Medusa',
      'Minotauro', 'Nagah', 'Nezumi', 'Ogro', 'Orc', 'Sulfure', 'Tabrachi', 'Trog',
      'Voracis', 'Yidishan'
    ],
    classes: ['Bárbaro', 'Caçador', 'Druida', 'Lutador', 'Treinador']
  },
  {
    name: 'Nimb',
    races: ['Duende', 'Gnoll', 'Goblin', 'Naidora', 'Orc', 'Qareen', 'Sátiro', 'Sílfide', 'Tabrachi', 'Yidishan'],
    classes: ['Arcanista', 'Bárbaro', 'Bardo', 'Bucaneiro', 'Inventor', 'Ladino', 'Treinador']
  },
  {
    name: 'Oceano',
    races: ['Dahllan', 'Elfo-do-mar', 'Hynne', 'Kappa', 'Minotauro', 'Sereia/Tritão'],
    classes: ['Bárbaro', 'Bucaneiro', 'Caçador', 'Druida', 'Treinador']
  },
  {
    name: 'Sszzaas',
    races: ['Finntroll', 'Medusa', 'Nagah', 'Tabrachi'],
    classes: ['Arcanista', 'Bardo', 'Bucaneiro', 'Inventor', 'Ladino', 'Nobre']
  },
  {
    name: 'Tanna-Toh',
    races: ['Golem', 'Kliren', 'Mashin', 'Tengu'],
    classes: ['Arcanista', 'Bardo', 'Inventor', 'Nobre', 'Paladino']
  },
  {
    name: 'Tenebra',
    races: [
      'Anão', 'Bugbear', 'Finntroll', 'Gnoll', 'Harpia', 'Hobgoblin', 'Kobolds',
      'Medusa', 'Nagah', 'Nezumi', 'Qareen', 'Ogro', 'Orc', 'Osteon', 'Sulfure',
      'Tabrachi', 'Trog'
    ],
    classes: ['Arcanista', 'Bardo', 'Druida', 'Ladino', 'Treinador']
  },
  { name: 'Thwor', duyshidakkOnly: true, races: [], classes: [] },
  {
    name: 'Thyatis',
    races: ['Aggelus', 'Eiradaan'],
    classes: ['Cavaleiro', 'Guerreiro', 'Inventor', 'Lutador', 'Paladino']
  },
  { name: 'Valkaria', allExceptSpecificClass: true, races: [], classes: [] },
  {
    name: 'Wynna',
    races: [
      'Duende', 'Elfo', 'Eiradaan', 'Golem', 'Kallyanach', 'Mashin', 'Nagah',
      'Pteros', 'Qareen', 'Sátiro', 'Sílfide', 'Tengu'
    ],
    classes: ['Arcanista', 'Bardo', 'Treinador']
  }
];

function buildSortearDeusCommand() {
  return `/**
 * Sortear Deus do Panteão (d20) — Deuses de Arton
 * Rola a tabela "Os 20 Deuses Maiores do Panteão" de pub-deuses-art-tabelas.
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
${SHARED_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Deuses de Arton não encontrado.");
      return;
    }

    new DialogCls({
      title: "Sortear Deus do Panteão (d20)",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <p style="margin:0;font-size:13px;">Sorteia uma das 20 divindades maiores na tabela <strong>Os 20 Deuses Maiores do Panteão</strong>.</p>
          <div class="form-group">
            <label><strong>Contexto (opcional):</strong></label>
            <input type="text" id="da-deus-ctx" placeholder="Ex.: patrono de NPC, templo encontrado..." />
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-deus-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        rolar: {
          icon: '<i class="fas fa-dice-d20"></i>',
          label: "Sortear (1d20)",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const ctx = (root.querySelector("#da-deus-ctx")?.value || "").trim();
              const whisper = !!root.querySelector("#da-deus-whisper")?.checked;
              const res = await rollTableDoc(pack, "Os 20 Deuses Maiores do Panteão", "1d20");

              const content = \`
                <div style="\${cardStyle}">
                  <h3 style="\${hStyle}">Deus do Panteão Sorteado</h3>
                  <p style="margin:4px 0;font-size:14px;"><strong>\${esc(res.text)}</strong></p>
                  <p style="margin:3px 0;opacity:0.8;">Rolagem (\${esc(res.formula)}): <strong>\${esc(res.total)}</strong></p>
                  \${ctx ? '<p style="margin:3px 0;"><strong>Contexto:</strong> ' + esc(ctx) + '</p>' : ''}
                  <p style="\${metaStyle}">Tabela: \${esc(res.name)} — Deuses de Arton (JdA)</p>
                </div>
              \`;
              await ChatMessage.create({
                content,
                rolls: [res.roll],
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][SortearDeus]", err);
              ui.notifications.error("Erro ao sortear divindade: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][SortearDeus]", err);
    ui.notifications?.error("Erro ao abrir macro Sortear Deus: " + (err?.message || err));
  }
})();`;
}

function buildVerificadorDevocaoCommand() {
  const dataJson = JSON.stringify({
    freeRaces: FREE_RACES,
    freeClasses: FREE_CLASSES,
    duyshidakkRaces: DUYSHIDAKK_RACES,
    herancaPlanarMap: HERANCA_PLANAR_MAP,
    deityRules: DEITY_RULES
  });

  return `/**
 * Verificador de Devoção (Raça & Classe) — Deuses de Arton (JdA, pp. 34–35)
 * Lista todas as divindades maiores permitidas para a combinação escolhida,
 * respeitando raças/classes livres, exceção de Suraggel, Duyshidakk e Linhagem Abençoada.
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
    const DATA = ${dataJson};
    const cardStyle = "border-left:3px solid #b78a2e;background:rgba(168,128,38,0.10);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;";
    const hStyle = "margin:0 0 6px;padding-bottom:3px;border-bottom:1px solid rgba(168,128,38,0.38);font-size:14px;";

    const raceSet = new Set([...DATA.freeRaces, ...DATA.duyshidakkRaces, "Aggelus", "Sulfure"]);
    const classSet = new Set([...DATA.freeClasses]);
    for (const d of DATA.deityRules) {
      for (const r of d.races) raceSet.add(r);
      for (const c of d.classes) classSet.add(c);
    }
    const allRaces = [...raceSet].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const allClasses = [...classSet].sort((a, b) => a.localeCompare(b, "pt-BR"));
    const deityNames = DATA.deityRules.map((d) => d.name);

    const raceOpts = allRaces.map((r) => '<option value="' + esc(r) + '">' + esc(r) + '</option>').join("");
    const classOpts = allClasses.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");
    const herancaOpts = [
      '<option value="">Nenhuma / Não é Suraggel</option>',
      ...Object.keys(DATA.herancaPlanarMap).sort((a, b) => a.localeCompare(b, "pt-BR")).map((h) => {
        const d = DATA.herancaPlanarMap[h];
        return '<option value="' + esc(h) + '">' + esc(h + (d ? " (" + d + ")" : " (sem deus atual)")) + '</option>';
      })
    ].join("");
    const linhagemOpts = [
      '<option value="">Não é Feiticeiro Abençoado</option>',
      ...deityNames.map((n) => '<option value="' + esc(n) + '">' + esc(n) + '</option>')
    ].join("");

    const evaluateAllowed = ({ race, cls, isDuyshidakk, heranca, linhagemDeus }) => {
      const raceIsFree = DATA.freeRaces.includes(race);
      const clsIsFree = DATA.freeClasses.includes(cls);
      const isSpecificClass = cls === "Druida" || cls === "Paladino";
      const suraggelDeity = (race === "Aggelus" || race === "Sulfure") && heranca ? DATA.herancaPlanarMap[heranca] : "";
      const effDuyshidakk = isDuyshidakk || DATA.duyshidakkRaces.includes(race);

      const allowed = [];
      for (const d of DATA.deityRules) {
        const reasons = [];
        if (d.all) {
          reasons.push(isSpecificClass ? "Lista p. 34 (confirmar restrição de classe)" : "Aberta a todos");
        } else if (d.allExceptSpecificClass) {
          if (!isSpecificClass || cls === "Paladino") {
            reasons.push("Aberta (exceto classes restritas como Druida)");
          }
        } else if (d.duyshidakkOnly) {
          if (effDuyshidakk && !isSpecificClass) {
            reasons.push("Povo duyshidakk");
          }
        } else {
          if (d.races.includes(race)) reasons.push("Raça (" + race + ")");
          if (d.classes.includes(cls)) reasons.push("Classe (" + cls + ")");
        }

        if (raceIsFree && !reasons.some((x) => x.includes("Raça"))) {
          if (!d.duyshidakkOnly && !(d.allExceptSpecificClass && cls === "Druida")) {
            reasons.push("Raça livre");
          }
        }
        if (clsIsFree) {
          reasons.push("Classe livre (" + cls + ")");
        }
        if (suraggelDeity && d.name === suraggelDeity) {
          reasons.push("Exceção Suraggel (" + heranca + ")");
        }
        if (linhagemDeus && d.name === linhagemDeus) {
          reasons.push("Exceção Linhagem Abençoada");
        }

        if (reasons.length > 0) {
          if (isSpecificClass && !d.all && !d.classes.includes(cls) && !(d.allExceptSpecificClass && cls === "Paladino")) {
            reasons.push("⚠ fora da lista típica de " + cls);
          }
          allowed.push({ name: d.name, reasons: [...new Set(reasons)] });
        }
      }
      return { allowed, isSpecificClass, clsIsFree, raceIsFree };
    };

    const renderResult = async (opts, pickRandom) => {
      const { allowed, isSpecificClass } = evaluateAllowed(opts);
      let picked = null;
      let roll = null;
      if (pickRandom && allowed.length > 0) {
        roll = await (new Roll("1d" + allowed.length)).evaluate();
        picked = allowed[roll.total - 1];
      }

      const listHtml = allowed.length
        ? '<ul style="margin:4px 0;padding-left:18px;">' + allowed.map((item) =>
            '<li><strong>' + esc(item.name) + '</strong> <span style="opacity:0.78;">— ' + esc(item.reasons.join(" · ")) + '</span></li>'
          ).join("") + '</ul>'
        : '<p style="margin:4px 0;color:#8b2e2e;"><strong>Nenhuma divindade encontrada para essa combinação.</strong></p>';

      const warningHtml = isSpecificClass
        ? '<p style="margin:5px 0;padding:4px 7px;background:rgba(139,46,46,0.12);border-radius:3px;font-size:12px;"><strong>Atenção (' + esc(opts.cls) + '):</strong> p. 34 lembra que druidas e paladinos seguem a lista de devoção específica de sua habilidade de classe.</p>'
        : '';
      const pickedHtml = picked
        ? '<p style="margin:5px 0;padding:5px 8px;background:rgba(168,128,38,0.20);border-radius:3px;"><strong>Sorteado (1d' + allowed.length + ' = ' + esc(roll.total) + '):</strong> ' + esc(picked.name) + '</p>'
        : '';

      const content = \`
        <div style="\${cardStyle}">
          <h3 style="\${hStyle}">Devoção Permitida — \${esc(opts.race)} / \${esc(opts.cls)}</h3>
          <p style="margin:3px 0;"><strong>Total de deuses permitidos:</strong> \${allowed.length} / 20</p>
          \${pickedHtml}
          \${warningHtml}
          \${listHtml}
          <p style="opacity:0.72;font-size:11px;margin:4px 0 0;">Fonte: Deuses de Arton (JdA), pp. 34–35.</p>
        </div>
      \`;

      await ChatMessage.create({
        content,
        ...(roll ? { rolls: [roll] } : {}),
        ...(opts.whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
      });
    };

    const readOpts = (html) => {
      const root = html[0] || html;
      return {
        race: root.querySelector("#da-dev-race")?.value || "Humano",
        cls: root.querySelector("#da-dev-class")?.value || "Guerreiro",
        isDuyshidakk: !!root.querySelector("#da-dev-duy")?.checked,
        heranca: root.querySelector("#da-dev-heranca")?.value || "",
        linhagemDeus: root.querySelector("#da-dev-linhagem")?.value || "",
        whisper: !!root.querySelector("#da-dev-whisper")?.checked
      };
    };

    new DialogCls({
      title: "Verificador de Devoção — Raça & Classe",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Raça:</strong></label>
            <select id="da-dev-race">\${raceOpts}</select>
          </div>
          <div class="form-group">
            <label><strong>Classe:</strong></label>
            <select id="da-dev-class">\${classOpts}</select>
          </div>
          <div class="form-group">
            <label><strong>Herança Planar (Suraggel):</strong></label>
            <select id="da-dev-heranca">\${herancaOpts}</select>
          </div>
          <div class="form-group">
            <label><strong>Deus da Linhagem Abençoada (opcional):</strong></label>
            <select id="da-dev-linhagem">\${linhagemOpts}</select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-dev-duy" /> Personagem pertence ao povo duyshidakk (Thwor)
          </label>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-dev-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        verificar: {
          icon: '<i class="fas fa-check-circle"></i>',
          label: "Verificar",
          callback: async (html) => {
            try {
              await renderResult(readOpts(html), false);
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][VerificadorDevocao]", err);
              ui.notifications.error("Erro ao verificar devoção: " + (err?.message || err));
            }
          }
        },
        sortear: {
          icon: '<i class="fas fa-dice"></i>',
          label: "Sortear Permitido",
          callback: async (html) => {
            try {
              await renderResult(readOpts(html), true);
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][VerificadorDevocao]", err);
              ui.notifications.error("Erro ao sortear divindade permitida: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "verificar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][VerificadorDevocao]", err);
    ui.notifications?.error("Erro ao abrir Verificador de Devoção: " + (err?.message || err));
  }
})();`;
}

function buildEventoPerigoCommand() {
  return `/**
 * Rolar Evento de Perigo Divino — Deuses de Arton
 * Permite rolar "Eventos do Pântano Amaldiçoado" (1d8) ou "Eventos do Cataclismo" (1d10),
 * com suporte opcional a 2 rolagens (falha por 5+ ou Oração de Salvaguarda).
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
${SHARED_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Deuses de Arton não encontrado.");
      return;
    }

    const PERIGOS = [
      { id: "pantano", label: "Eventos do Pântano Amaldiçoado (1d8)", table: "Eventos do Pântano Amaldiçoado", formula: "1d8" },
      { id: "cataclismo", label: "Eventos do Cataclismo (1d10)", table: "Eventos do Cataclismo", formula: "1d10" }
    ];
    const opts = PERIGOS.map((p) => '<option value="' + esc(p.id) + '">' + esc(p.label) + '</option>').join("");

    new DialogCls({
      title: "Rolar Evento de Perigo Divino",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Perigo Complexo:</strong></label>
            <select id="da-perigo-tipo">\${opts}</select>
          </div>
          <div class="form-group">
            <label><strong>Quantidade de rolagens:</strong></label>
            <select id="da-perigo-qtd">
              <option value="1">1 evento (normal)</option>
              <option value="2">2 eventos (falha por 5+ / Oração de Salvaguarda)</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-perigo-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        rolar: {
          icon: '<i class="fas fa-bolt"></i>',
          label: "Rolar Evento",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const id = root.querySelector("#da-perigo-tipo")?.value || "pantano";
              const qtd = Math.max(1, Math.min(2, Number(root.querySelector("#da-perigo-qtd")?.value) || 1));
              const whisper = !!root.querySelector("#da-perigo-whisper")?.checked;
              const spec = PERIGOS.find((p) => p.id === id) || PERIGOS[0];

              const results = [];
              for (let i = 0; i < qtd; i++) {
                results.push(await rollTableDoc(pack, spec.table, spec.formula));
              }

              const rowsHtml = results.map((r, i) =>
                '<p style="margin:4px 0;"><strong>' + (qtd > 1 ? "Rolagem " + (i + 1) + " " : "")
                + '(' + esc(r.formula) + ': ' + esc(r.total) + '):</strong> ' + esc(r.text) + '</p>'
              ).join("");

              const content = \`
                <div style="\${warnCardStyle}">
                  <h3 style="\${hStyle}">\${esc(spec.table)}</h3>
                  \${rowsHtml}
                  <p style="\${metaStyle}">Perigo Complexo — Deuses de Arton (JdA)</p>
                </div>
              \`;

              await ChatMessage.create({
                content,
                rolls: results.map((r) => r.roll),
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][EventoPerigo]", err);
              ui.notifications.error("Erro ao rolar evento de perigo: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][EventoPerigo]", err);
    ui.notifications?.error("Erro ao abrir macro de Perigo Divino: " + (err?.message || err));
  }
})();`;
}

function buildPratoReligiosoCommand() {
  return `/**
 * Rolar Prato Religioso / Suflê Rubro — Deuses de Arton (JdA, p. 54)
 * Sorteia "Pratos Religiosos & Alimentação Sagrada" ou executa o efeito 1d6 do Suflê Rubro.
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
${SHARED_HELPER}

    new DialogCls({
      title: "Prato Religioso & Suflê Rubro",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Ação:</strong></label>
            <select id="da-prato-modo">
              <option value="tabela">Sortear Prato Religioso (Tabela)</option>
              <option value="sufle">Executar Efeito do Suflê Rubro (1d6)</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-prato-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        executar: {
          icon: '<i class="fas fa-utensils"></i>',
          label: "Executar",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const modo = root.querySelector("#da-prato-modo")?.value || "tabela";
              const whisper = !!root.querySelector("#da-prato-whisper")?.checked;

              if (modo === "sufle") {
                const roll = await (new Roll("1d6")).evaluate();
                const isEven = roll.total % 2 === 0;
                const effectText = isEven
                  ? "PAR: Você enxerga falhas na Criação! Recebe +5 em um teste de perícia a sua escolha feito até o fim de seu próximo turno."
                  : "ÍMPAR: Devaneios sobre a futilidade da vida! Você fica fascinado na primeira rodada desta cena de ação.";
                const color = isEven ? "#2f855a" : "#8b2e2e";
                const content = \`
                  <div style="border-left:3px solid \${color};background:rgba(139,46,46,0.09);padding:8px 10px;border-radius:0 4px 4px 0;font-size:13px;">
                    <h3 style="\${hStyle}">Suflê Rubro (Aharadak) — Início de Cena de Ação</h3>
                    <p style="margin:3px 0;"><strong>1d6 = \${esc(roll.total)}</strong> (\${isEven ? "Par" : "Ímpar"})</p>
                    <p style="margin:4px 0;color:\${color};font-weight:bold;">\${esc(effectText)}</p>
                    <p style="\${metaStyle}">Fonte: Deuses de Arton (JdA), p. 54.</p>
                  </div>
                \`;
                await ChatMessage.create({
                  content,
                  rolls: [roll],
                  ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
                });
                return;
              }

              const pack = findTablesPack();
              if (!pack) {
                ui.notifications.warn("Compêndio de tabelas de Deuses de Arton não encontrado.");
                return;
              }
              const res = await rollTableDoc(pack, "Pratos Religiosos & Alimentação Sagrada", "1d12");
              const content = \`
                <div style="\${cardStyle}">
                  <h3 style="\${hStyle}">Prato Religioso Sorteado</h3>
                  <p style="margin:4px 0;"><strong>\${esc(res.text)}</strong></p>
                  <p style="margin:3px 0;opacity:0.8;">Rolagem (\${esc(res.formula)}): <strong>\${esc(res.total)}</strong></p>
                  <p style="\${metaStyle}">Tabela: \${esc(res.name)} — Deuses de Arton (JdA)</p>
                </div>
              \`;
              await ChatMessage.create({
                content,
                rolls: [res.roll],
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][PratoReligioso]", err);
              ui.notifications.error("Erro ao executar macro de Prato Religioso: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "executar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][PratoReligioso]", err);
    ui.notifications?.error("Erro ao abrir macro Prato Religioso: " + (err?.message || err));
  }
})();`;
}

function buildHerancaPlanarCommand() {
  return `/**
 * Sortear Herança Planar (Suraggel) — Deuses de Arton (JdA, pp. 36–37)
 * Rola a tabela "Heranças Planares de Suraggel" de pub-deuses-art-tabelas.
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
${SHARED_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Deuses de Arton não encontrado.");
      return;
    }

    new DialogCls({
      title: "Sortear Herança Planar (Suraggel)",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <p style="margin:0;font-size:13px;">Sorteia uma das 22 heranças planares da tabela <strong>Heranças Planares de Suraggel</strong> (pode substituir <em>Luz Sagrada</em> ou <em>Sombra Profana</em>).</p>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-her-whisper" /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        sortear: {
          icon: '<i class="fas fa-star"></i>',
          label: "Sortear Herança",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const whisper = !!root.querySelector("#da-her-whisper")?.checked;
              const res = await rollTableDoc(pack, "Heranças Planares de Suraggel", "1d22");
              const content = \`
                <div style="\${cardStyle}">
                  <h3 style="\${hStyle}">Herança Planar de Suraggel</h3>
                  <p style="margin:4px 0;"><strong>\${esc(res.text)}</strong></p>
                  <p style="margin:3px 0;opacity:0.8;">Rolagem (\${esc(res.formula)}): <strong>\${esc(res.total)}</strong></p>
                  <p style="\${metaStyle}">Lembrete (pp. 34, 36–37): suraggel sempre pode ser devoto da divindade ligada à sua herança planar.</p>
                </div>
              \`;
              await ChatMessage.create({
                content,
                rolls: [res.roll],
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][HerancaPlanar]", err);
              ui.notifications.error("Erro ao sortear herança planar: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "sortear"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][HerancaPlanar]", err);
    ui.notifications?.error("Erro ao abrir macro Herança Planar: " + (err?.message || err));
  }
})();`;
}

function buildEncontroDivinoCommand() {
  return `/**
 * Gerar Encontro Divino por Patamar — Deuses de Arton
 * Rola tabela correspondente em pub-deuses-art-tabelas ou sorteia diretamente
 * um ator do compêndio pub-deuses-art-ameacas na faixa de ND do patamar escolhido.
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
${SHARED_HELPER}
    const TIERS = [
      { id: "iniciante", label: "Iniciante (ND 1–4)", min: 0, max: 4, tableHints: ["Encontros Divinos — Iniciante", "Encontro Divino — Iniciante"] },
      { id: "veterano", label: "Veterano (ND 5–10)", min: 5, max: 10, tableHints: ["Encontros Divinos — Veterano", "Encontro Divino — Veterano"] },
      { id: "campeao", label: "Campeão & Lenda (ND 11–20+)", min: 11, max: 99, tableHints: ["Encontros Divinos — Campeão", "Encontros Divinos — Campeão & Lenda", "Encontro Divino — Campeão & Lenda"] }
    ];
    const parseNd = (val) => {
      const s = String(val ?? "").trim().replace(",", ".");
      if (!s || s === "-" || s === "?") return NaN;
      if (s.includes("/")) {
        const [a, b] = s.split("/").map(Number);
        return b ? a / b : NaN;
      }
      const m = s.match(/\\d+(?:\\.\\d+)?/);
      return m ? Number(m[0]) : NaN;
    };
    const tierOpts = TIERS.map((t) => '<option value="' + esc(t.id) + '">' + esc(t.label) + '</option>').join("");

    new DialogCls({
      title: "Gerar Encontro Divino por Patamar",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <div class="form-group">
            <label><strong>Patamar:</strong></label>
            <select id="da-enc-tier">\${tierOpts}</select>
          </div>
          <label style="display:flex;align-items:center;gap:6px;">
            <input type="checkbox" id="da-enc-whisper" checked /> Sussurrar para o Mestre
          </label>
        </form>
      \`,
      buttons: {
        gerar: {
          icon: '<i class="fas fa-swords"></i>',
          label: "Gerar Encontro",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const tierId = root.querySelector("#da-enc-tier")?.value || "iniciante";
              const whisper = !!root.querySelector("#da-enc-whisper")?.checked;
              const tier = TIERS.find((t) => t.id === tierId) || TIERS[0];

              const tPack = findTablesPack();
              let tableHit = null;
              if (tPack) {
                for (const hint of tier.tableHints) {
                  tableHit = await loadTableByName(tPack, hint);
                  if (tableHit) break;
                }
              }

              if (tableHit) {
                const res = await rollTableDoc(tPack, tableHit.name, "1d6");
                const content = \`
                  <div style="\${warnCardStyle}">
                    <h3 style="\${hStyle}">Encontro Divino — \${esc(tier.label)}</h3>
                    <p style="margin:4px 0;"><strong>\${esc(res.text)}</strong></p>
                    <p style="margin:3px 0;opacity:0.8;">Rolagem (\${esc(res.formula)}): <strong>\${esc(res.total)}</strong></p>
                    <p style="\${metaStyle}">Tabela: \${esc(res.name)}</p>
                  </div>
                \`;
                await ChatMessage.create({
                  content,
                  rolls: [res.roll],
                  ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
                });
                return;
              }

              const aPack = findActorsPack();
              if (!aPack) {
                ui.notifications.warn("Nem tabela nem compêndio de ameaças de Deuses de Arton foram encontrados.");
                return;
              }
              const idx = await aPack.getIndex({ fields: ["system.attributes.nd", "type"] });
              const pool = idx.filter((e) => {
                const nd = parseNd(e.system?.attributes?.nd);
                return Number.isFinite(nd) && nd >= tier.min && nd <= tier.max;
              });
              if (!pool.length) {
                ui.notifications.warn("Nenhuma ameaça encontrada para o patamar " + tier.label + ".");
                return;
              }
              const roll = await (new Roll("1d" + pool.length)).evaluate();
              const chosen = pool[roll.total - 1];
              const ndText = chosen.system?.attributes?.nd ?? "—";
              const link = "@UUID[Compendium." + aPack.collection + ".Actor." + chosen._id + "]{" + chosen.name + "}";

              const content = \`
                <div style="\${warnCardStyle}">
                  <h3 style="\${hStyle}">Encontro Divino — \${esc(tier.label)}</h3>
                  <p style="margin:4px 0;"><strong>Encontro sorteado:</strong> \${link} <span style="opacity:0.8;">(ND \${esc(ndText)})</span></p>
                  <p style="margin:3px 0;opacity:0.8;">Rolagem (1d\${pool.length}): <strong>\${esc(roll.total)}</strong> — \${pool.length} opções neste patamar.</p>
                  <p style="\${metaStyle}">Fonte: \${esc(aPack.title || aPack.collection)}</p>
                </div>
              \`;
              await ChatMessage.create({
                content,
                rolls: [roll],
                ...(whisper ? { whisper: ChatMessage.getWhisperRecipients("GM") } : {})
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][EncontroDivino]", err);
              ui.notifications.error("Erro ao gerar encontro divino: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "gerar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][EncontroDivino]", err);
    ui.notifications?.error("Erro ao abrir macro Encontro Divino: " + (err?.message || err));
  }
})();`;
}

function buildPressagioGmCommand() {
  return `/**
 * Presságio & Sinal Divino (GM) — Deuses de Arton
 * Rola a tabela "Presságios & Sinais Divinos" e sussurra o resultado ao Mestre.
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
${SHARED_HELPER}
    const pack = findTablesPack();
    if (!pack) {
      ui.notifications.warn("Compêndio de tabelas de Deuses de Arton não encontrado.");
      return;
    }

    new DialogCls({
      title: "Presságio & Sinal Divino (GM)",
      content: \`
        <form style="display:flex;flex-direction:column;gap:8px;">
          <p style="margin:0;font-size:13px;">Rola <strong>Presságios &amp; Sinais Divinos</strong> e sussurra exclusivamente para o Mestre.</p>
          <div class="form-group">
            <label><strong>Divindade ou cena (opcional):</strong></label>
            <input type="text" id="da-pres-ctx" placeholder="Ex.: Khalmyr, vigília no templo..." />
          </div>
        </form>
      \`,
      buttons: {
        rolar: {
          icon: '<i class="fas fa-eye"></i>',
          label: "Sussurrar Presságio",
          callback: async (html) => {
            try {
              const root = html[0] || html;
              const ctx = (root.querySelector("#da-pres-ctx")?.value || "").trim();
              const res = await rollTableDoc(pack, "Presságios & Sinais Divinos", "1d20");
              const gmRecipients = ChatMessage.getWhisperRecipients("GM");

              const content = \`
                <div style="\${cardStyle}">
                  <h3 style="\${hStyle}">Presságio &amp; Sinal Divino (GM)</h3>
                  \${ctx ? '<p style="margin:3px 0;"><strong>Contexto:</strong> ' + esc(ctx) + '</p>' : ''}
                  <p style="margin:4px 0;"><strong>\${esc(res.text)}</strong></p>
                  <p style="margin:3px 0;opacity:0.8;">Rolagem (\${esc(res.formula)}): <strong>\${esc(res.total)}</strong></p>
                  <p style="\${metaStyle}">Tabela: \${esc(res.name)} — Sussurrado ao Mestre</p>
                </div>
              \`;

              await ChatMessage.create({
                content,
                rolls: [res.roll],
                whisper: gmRecipients
              });
              ui.notifications.info("Presságio sussurrado ao Mestre.");
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][PressagioGM]", err);
              ui.notifications.error("Erro ao rolar presságio: " + (err?.message || err));
            }
          }
        },
        cancel: { label: "Cancelar" }
      },
      default: "rolar"
    }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][PressagioGM]", err);
    ui.notifications?.error("Erro ao abrir macro Presságio Divino: " + (err?.message || err));
  }
})();`;
}

function buildNavegadorCommand() {
  return `/**
 * Navegador Rápido — Deuses de Arton
 * Dialog com botões para abrir rapidamente todos os compêndios pub-deuses-art-*.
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

    const ORDER = [
      ["diarios", "Diários & Guias", "fa-book-open"],
      ["classes", "Classes (Frade)", "fa-cross"],
      ["poderes", "Poderes & Distinções", "fa-hand-sparkles"],
      ["magias", "Magias Divinas", "fa-hat-wizard"],
      ["equipamentos", "Equipamentos", "fa-shield-alt"],
      ["armas", "Armas", "fa-gavel"],
      ["consumiveis", "Consumíveis", "fa-flask"],
      ["tesouros", "Tesouros & Artefatos", "fa-gem"],
      ["ameacas", "Bestiário & Perigos", "fa-dragon"],
      ["tabelas", "Tabelas Aleatórias", "fa-dice-d20"],
      ["macros", "Macros", "fa-code"],
      ["racas", "Raças", "fa-users"]
    ];

    const packs = game.packs.filter((p) => /^compendios-para-t20\\.pub-deuses-art-/i.test(p.collection));
    if (!packs.length) {
      ui.notifications.warn("Nenhum compêndio pub-deuses-art-* foi encontrado carregado neste mundo.");
      return;
    }

    const orderIndex = (collection) => {
      const slug = collection.replace(/^compendios-para-t20\\.pub-deuses-art-/i, "");
      const idx = ORDER.findIndex(([k]) => k === slug);
      return idx === -1 ? 999 : idx;
    };
    const metaFor = (pack) => {
      const slug = pack.collection.replace(/^compendios-para-t20\\.pub-deuses-art-/i, "");
      const hit = ORDER.find(([k]) => k === slug);
      return hit ? { label: hit[1], icon: hit[2] } : { label: pack.title || slug, icon: "fa-box" };
    };

    const sortedPacks = [...packs].sort((a, b) => orderIndex(a.collection) - orderIndex(b.collection) || a.collection.localeCompare(b.collection));
    const buttonsHtml = sortedPacks.map((p) => {
      const meta = metaFor(p);
      const count = p.index?.size ?? 0;
      return '<button type="button" class="da-nav-btn" data-pack="' + esc(p.collection) + '" '
        + 'style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;text-align:left;'
        + 'background:rgba(168,128,38,0.12);border:1px solid rgba(168,128,38,0.42);border-radius:4px;cursor:pointer;">'
        + '<span><i class="fas ' + esc(meta.icon) + '" style="width:16px;margin-right:4px;"></i><strong>' + esc(meta.label) + '</strong></span>'
        + '<span style="opacity:0.72;font-size:11px;">' + esc(count) + '</span>'
        + '</button>';
    }).join("");

    new DialogCls({
      title: "Navegador Rápido — Deuses de Arton",
      content: \`
        <div style="display:flex;flex-direction:column;gap:8px;">
          <p style="margin:0;font-size:12px;opacity:0.85;">Clique em um compêndio de <strong>Deuses de Arton</strong> para abri-lo imediatamente (\${sortedPacks.length} pacotes).</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            \${buttonsHtml}
          </div>
        </div>
      \`,
      buttons: {
        sinal: {
          icon: '<i class="fas fa-dice-d20"></i>',
          label: "d20 Rápido",
          callback: async () => {
            try {
              const roll = await (new Roll("1d20")).evaluate();
              await ChatMessage.create({
                content: '<div style="border-left:3px solid #b78a2e;background:rgba(168,128,38,0.10);padding:6px 10px;border-radius:0 4px 4px 0;"><strong>Sinal Rápido (d20):</strong> ' + esc(roll.total) + '</div>',
                rolls: [roll]
              });
            } catch (err) {
              console.error("[PUB-DEUSES-DE-ARTON][Navegador]", err);
              ui.notifications.error("Erro na rolagem rápida: " + (err?.message || err));
            }
          }
        },
        fechar: { label: "Fechar" }
      },
      render: (html) => {
        const root = html[0] || html;
        root.querySelectorAll(".da-nav-btn").forEach((btn) => {
          btn.addEventListener("click", (ev) => {
            ev.preventDefault();
            const col = btn.dataset.pack;
            const pack = game.packs.get(col);
            if (!pack) {
              ui.notifications.warn("Compêndio não encontrado: " + col);
              return;
            }
            pack.render(true);
          });
        });
      },
      default: "fechar"
    }, { width: 460 }).render(true);
  } catch (err) {
    console.error("[PUB-DEUSES-DE-ARTON][Navegador]", err);
    ui.notifications?.error("Erro ao abrir Navegador Rápido: " + (err?.message || err));
  }
})();`;
}

module.exports = function buildMacros() {
  return [
    {
      name: 'Sortear Deus do Panteão (d20)',
      type: 'script',
      img: safeIcon(ICONS.concedido),
      command: buildSortearDeusCommand()
    },
    {
      name: 'Verificador de Devoção (Raça & Classe)',
      type: 'script',
      img: safeIcon(ICONS.devotoC),
      command: buildVerificadorDevocaoCommand()
    },
    {
      name: 'Rolar Evento de Perigo Divino',
      type: 'script',
      img: safeIcon(ICONS.bomba),
      command: buildEventoPerigoCommand()
    },
    {
      name: 'Rolar Prato Religioso / Suflê Rubro',
      type: 'script',
      img: safeIcon(ICONS.racao),
      command: buildPratoReligiosoCommand()
    },
    {
      name: 'Sortear Herança Planar (Suraggel)',
      type: 'script',
      img: safeIcon(ICONS.suraggel),
      command: buildHerancaPlanarCommand()
    },
    {
      name: 'Gerar Encontro Divino por Patamar',
      type: 'script',
      img: safeIcon(ICONS.espadaLonga),
      command: buildEncontroDivinoCommand()
    },
    {
      name: 'Presságio & Sinal Divino (GM)',
      type: 'script',
      img: safeIcon(ICONS.magiaLuz),
      command: buildPressagioGmCommand()
    },
    {
      name: 'Navegador Rápido — Deuses de Arton',
      type: 'script',
      img: safeIcon(ICONS.livro),
      command: buildNavegadorCommand()
    }
  ];
};
