#!/usr/bin/env node
/**
 * Fadas (12), Gênios (6), Gigantes (10) & Perigos Complexos (3) — PUB-DEUSES-DE-ARTON.
 * Cap. 4 (pp. 286–318).
 */

const {
  loadLegacyActors,
  buildCanonicalActorEntry,
  buildCanonicalHazards
} = require('./actors-shared');

const FADAS = new Set([
  'Dragonete',
  'Dríade',
  'Duende Maior',
  'Duende Menor',
  'Eiradaan Guardião',
  'Eiradaan Nobre',
  'Náiade',
  'Ninfa',
  'Sátiro Arqueiro',
  'Sílfide Encantadora',
  'Sílfide Travessa',
  'Velha Bruxa'
]);

const GENIOS = new Set([
  'Allaraz (Gênio da Luz)',
  'Dabbus (Gênio das Trevas)',
  'Gizzehi (Gênio do Fogo)',
  'Jairuan (Gênio do Ar)',
  'Kemooz (Gênio da Terra)',
  'Yazzu (Gênio da Água)'
]);

const GIGANTES = new Set([
  'Galokk Capanga',
  'Galokk Guarda-Costas',
  'Gigante Bicéfalo',
  'Gigante das Colinas',
  'Gigante das Rochas',
  'Gigante do Fogo',
  'Gigante do Gelo',
  'Gigante dos Mares',
  'Gigante Máximo',
  'Gigante Real'
]);

module.exports = async function buildFadasGeniosGigantesPerigos() {
  const all = await loadLegacyActors();
  const out = [];
  for (const rec of all) {
    const n = rec.actor.name;
    if (FADAS.has(n)) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Fadas', pageOverride: 286 }));
    } else if (GENIOS.has(n)) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Gênios', pageOverride: 298 }));
    } else if (GIGANTES.has(n)) {
      out.push(buildCanonicalActorEntry(rec, { grupo: 'Gigantes', pageOverride: 306 }));
    }
  }
  out.push(...buildCanonicalHazards());
  out.sort((a, b) => a.actorDoc.name.localeCompare(b.actorDoc.name, 'pt-BR'));
  return out;
};
