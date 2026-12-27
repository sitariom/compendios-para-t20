#!/usr/bin/env node
/**
 * Abissais (10) & Celestiais (12) — PUB-DEUSES-DE-ARTON.
 * Cap. 4 (pp. 252–263 e 274–285).
 */

const { loadLegacyActors, buildCanonicalActorEntry } = require('./actors-shared');

const ABISSAIS = new Set([
  'Abahddon, Lorde das Profundezas',
  'Aucharai',
  'Diabrete',
  'Diabrete Negociante',
  'Jhumariel',
  'Lamashtu, Rainha dos Massacres',
  'Margharon',
  'Rhayrivel',
  'Súcubo',
  'Trio de Carvarel'
]);

const CELESTIAIS = new Set([
  'Fado',
  'Fúria Extrema',
  'Luminar',
  'Muhir',
  'Orel',
  'Parcus',
  'Pégaso',
  'Pégaso de Khalmyr',
  'Pilly',
  'Probo',
  'Protetor',
  'Shiradi'
]);

module.exports = async function buildAbissaisCelestiais() {
  const all = await loadLegacyActors();
  const out = [];
  for (const rec of all) {
    const n = rec.actor.name;
    if (ABISSAIS.has(n)) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Abissais', pageOverride: 252 }));
    } else if (CELESTIAIS.has(n)) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Celestiais', pageOverride: 274 }));
    }
  }
  out.sort((a, b) => a.actorDoc.name.localeCompare(b.actorDoc.name, 'pt-BR'));
  return out;
};
