import { shuffle } from '../shared/shuffle.util';

export const RECEPTION_OPTION_COUNT = 4;

export type ReceptionQuestion = { slug: string; options: string[] };

function questionFor(slug: string, slugs: readonly string[], random: () => number): ReceptionQuestion {
  const distractors = shuffle(
    slugs.filter((other) => other !== slug),
    random,
  ).slice(0, RECEPTION_OPTION_COUNT - 1);
  return { slug, options: shuffle([slug, ...distractors], random) };
}

export const buildReceptionTest = (slugs: readonly string[], random: () => number): ReceptionQuestion[] =>
  shuffle(slugs, random).map((slug) => questionFor(slug, slugs, random));
