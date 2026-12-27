#!/usr/bin/env node
/**
 * Avatares (20) & Aspectos (6) dos Deuses Maiores — PUB-DEUSES-DE-ARTON.
 * Cap. 3 (pp. 148–227) e Cap. 4 (pp. 264–273).
 */

const { loadLegacyActors, buildCanonicalActorEntry } = require('./actors-shared');

module.exports = async function buildAvataresAspectos() {
  const all = await loadLegacyActors();
  const out = [];
  for (const rec of all) {
    const n = rec.actor.name;
    if (n.startsWith('Avatar ')) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Avatares' }));
    } else if (n.startsWith('Aspecto ')) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Aspectos', pageOverride: 264 }));
    }
  }
  out.sort((a, b) => a.actorDoc.name.localeCompare(b.actorDoc.name, 'pt-BR'));
  return out;
};
