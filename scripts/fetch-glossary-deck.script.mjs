import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_INTERNAL_ENDPOINTS = 'https://katekumada.com.br/api/v1';
const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const deckFile = join(projectRoot, 'src', 'domain', 'glossary', 'science-deck.data.ts');
const parametersFile = join(projectRoot, 'src', 'domain', 'glossary', 'librateca-parameters.data.ts');

const DECK = [
  'celula',
  'sistema-solar',
  'coracao',
  'calor',
  'folha',
  'corpo-humano',
  'floresta-tropical',
  'fotossintese',
  'vertebrado',
  'molecula',
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(path) {
  const response = await fetch(`${SITE_INTERNAL_ENDPOINTS}${path}`);
  if (!response.ok) throw new Error(`GET ${path} failed with HTTP ${response.status}`);
  return response.json();
}

const youTubeIdOf = (link) => new URL(link).pathname.split('/').filter(Boolean).at(-1);

const toVariation = (variation) => ({
  youTubeId: youTubeIdOf(variation.youTubeLink),
  source: variation.source?.trim() || null,
  dominantHandshapes: variation.dominantHands,
  baseHandshapes: variation.baseHands,
  movementIds: variation.movements.map((movement) => movement.id),
  locationIds: variation.locations.map((location) => location.id),
});

async function fetchTerm(slug) {
  const word = await getJson(`/words/${slug}`);
  await wait(200);
  return { slug, word: word.word, variations: word.variations.map(toVariation) };
}

const today = new Date().toISOString().slice(0, 10);

const terms = [];
for (const slug of DECK) terms.push(await fetchTerm(slug));
const movements = (await getJson('/movements')).results;
const locations = (await getJson('/locations')).results;

await writeFile(
  deckFile,
  `import type { GlossaryTerm } from './glossary-term.model';

export const GLOSSARY_SOURCE_URL = 'https://katekumada.com.br/glossario-librateca';
export const GLOSSARY_SNAPSHOT_DATE = '${today}';

export const SCIENCE_DECK: readonly GlossaryTerm[] = ${JSON.stringify(terms, null, 2)};
`,
);

const byId = (items, pick) => Object.fromEntries(items.map((item) => [item.id, pick(item)]));

await writeFile(
  parametersFile,
  `export const LIBRATECA_MOVEMENTS: Readonly<Record<number, { name: string; feature: string }>> = ${JSON.stringify(
    byId(movements, ({ name, feature }) => ({ name, feature })),
    null,
    2,
  )};

export const LIBRATECA_LOCATIONS: Readonly<Record<number, string>> = ${JSON.stringify(byId(locations, ({ name }) => name), null, 2)};
`,
);

console.log(`Saved ${terms.length} terms to ${deckFile}`);
