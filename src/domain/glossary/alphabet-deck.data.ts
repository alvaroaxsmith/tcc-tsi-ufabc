import type { GlossaryTerm } from './glossary-term.model';

export const ALPHABET_VIDEO_ID = 'mejVfgdIN0M';
export const ALPHABET_SOURCE_URL = `https://www.youtube.com/watch?v=${ALPHABET_VIDEO_ID}`;

const FIRST_LETTER_HANDSHAPE_ID = 1001;
const NEUTRAL_SPACE = 1;
const STILL = [17];

type LetterEntry = readonly [letter: string, startSeconds: number, endSeconds: number, movementIds?: number[]];

const LETTERS: readonly LetterEntry[] = [
  ['A', 0.95, 1.55],
  ['B', 1.85, 2.45],
  ['C', 2.7, 4.05],
  ['D', 4.25, 5.25],
  ['E', 5.45, 6.15],
  ['F', 6.35, 6.95],
  ['G', 7.1, 7.65],
  ['H', 7.75, 8.5, [10]],
  ['I', 8.75, 9.5],
  ['J', 9.7, 10.4, [1, 3]],
  ['K', 10.75, 11.25, [1]],
  ['L', 11.4, 12.25],
  ['M', 12.7, 13.2],
  ['N', 13.3, 13.9],
  ['O', 14.15, 14.85],
  ['P', 14.95, 15.8],
  ['Q', 16.2, 17.05],
  ['R', 17.35, 17.95],
  ['S', 18.05, 18.85],
  ['T', 18.95, 19.95],
  ['U', 20.2, 20.7],
  ['V', 20.85, 21.75],
  ['W', 21.9, 22.45],
  ['X', 22.55, 23.35, [10, 15]],
  ['Y', 23.75, 24.4],
  ['Z', 24.55, 25.4, [13, 15]],
];

export const ALPHABET_DECK: readonly GlossaryTerm[] = LETTERS.map(([letter, startSeconds, endSeconds, movementIds = STILL], position) => ({
  slug: `letra-${letter.toLowerCase()}`,
  word: `Letra ${letter}`,
  glyph: letter,
  variations: [
    {
      youTubeId: ALPHABET_VIDEO_ID,
      source: 'Kate Kumada',
      dominantHandshapes: [FIRST_LETTER_HANDSHAPE_ID + position],
      baseHandshapes: [],
      movementIds,
      locationIds: [NEUTRAL_SPACE],
      clip: { startSeconds, endSeconds },
    },
  ],
}));
