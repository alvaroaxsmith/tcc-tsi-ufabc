export type VideoClip = { startSeconds: number; endSeconds: number };

export type SignVariation = {
  youTubeId: string;
  source: string | null;
  dominantHandshapes: number[];
  baseHandshapes: number[];
  movementIds: number[];
  locationIds: number[];
  clip?: VideoClip;
};

export type GlossaryTerm = {
  slug: string;
  word: string;
  openMojiCode?: string;
  glyph?: string;
  variations: SignVariation[];
};

export const findTerm = (terms: readonly GlossaryTerm[], slug: string): GlossaryTerm | undefined =>
  terms.find((term) => term.slug === slug);

export const usesBothHands = (variation: SignVariation): boolean => variation.baseHandshapes.length > 0;
