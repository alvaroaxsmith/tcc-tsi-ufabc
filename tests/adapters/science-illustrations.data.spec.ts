import { describe, expect, it } from 'vitest';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { illustrationFor, NEUTRAL_CARD, SCIENCE_ILLUSTRATIONS } from '../../src/adapters/driving/web/shared/science-illustrations.data';
import { undeclaredPaints } from '../support/style-tokens.fixture';

describe('science illustrations', () => {
  it('has an illustration for every science term', () => {
    expect(Object.keys(SCIENCE_ILLUSTRATIONS).sort()).toEqual(SCIENCE_DECK.map((term) => term.slug).sort());
  });

  it.each(Object.entries(SCIENCE_ILLUSTRATIONS))('paints %s only with declared color tokens', (_, drawing) => {
    expect(undeclaredPaints(drawing)).toEqual([]);
  });

  it('paints the neutral card only with declared color tokens', () => {
    expect(undeclaredPaints(NEUTRAL_CARD)).toEqual([]);
  });

  it('falls back to the neutral card for a term without an illustration', () => {
    expect(illustrationFor('unknown')).toBe(NEUTRAL_CARD);
    expect(illustrationFor('celula')).toBe(SCIENCE_ILLUSTRATIONS.celula);
  });
});
