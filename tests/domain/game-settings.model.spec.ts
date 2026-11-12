import { describe, expect, it } from 'vitest';
import type { Deck } from '../../src/domain/decks/deck.model';
import { activeTerms, DEFAULT_SETTINGS, parseGameSettings, toggleDeck } from '../../src/domain/decks/game-settings.model';
import type { GlossaryTerm } from '../../src/domain/glossary/glossary-term.model';

const termNamed = (slug: string): GlossaryTerm => ({ slug, word: slug, openMojiCode: '', variations: [] });

const DECKS: readonly Deck[] = [
  { id: 'alphabet', level: 'beginner', terms: [termNamed('a'), termNamed('b')] },
  { id: 'science', level: 'intermediate', terms: [termNamed('celula')] },
];

describe('game settings', () => {
  it('starts on the alphabet deck at the easy level', () => {
    expect(DEFAULT_SETTINGS).toEqual({ activeDeckIds: ['alphabet'], difficulty: 'easy' });
  });

  it('turns a deck on and off', () => {
    const both = toggleDeck({ activeDeckIds: ['science'], difficulty: 'easy' }, 'alphabet', DECKS);
    expect(both.activeDeckIds).toEqual(['alphabet', 'science']);
    expect(toggleDeck(both, 'science', DECKS).activeDeckIds).toEqual(['alphabet']);
  });

  it('keeps the last active deck on', () => {
    const settings = { activeDeckIds: ['science'], difficulty: 'easy' as const };
    expect(toggleDeck(settings, 'science', DECKS)).toEqual(settings);
  });

  it('ignores a deck that does not exist', () => {
    const settings = { activeDeckIds: ['science'], difficulty: 'easy' as const };
    expect(toggleDeck(settings, 'music', DECKS)).toEqual(settings);
  });

  it('lists the terms of the active decks in catalog order', () => {
    const settings = { activeDeckIds: ['science', 'alphabet'], difficulty: 'normal' as const };
    expect(activeTerms(settings, DECKS).map((term) => term.slug)).toEqual(['a', 'b', 'celula']);
  });

  it('restores saved settings and drops decks that no longer exist', () => {
    expect(parseGameSettings({ activeDeckIds: ['music', 'alphabet'], difficulty: 'normal' }, DECKS)).toEqual({
      activeDeckIds: ['alphabet'],
      difficulty: 'normal',
    });
  });

  it('falls back to the defaults for anything unreadable', () => {
    for (const value of [null, {}, { activeDeckIds: [], difficulty: 'easy' }, { activeDeckIds: ['music'], difficulty: 'easy' }]) {
      expect(parseGameSettings(value, DECKS).activeDeckIds).toEqual(DEFAULT_SETTINGS.activeDeckIds);
    }
    expect(parseGameSettings({ activeDeckIds: ['alphabet'], difficulty: 'hard' }, DECKS)).toEqual({
      activeDeckIds: ['alphabet'],
      difficulty: DEFAULT_SETTINGS.difficulty,
    });
  });
});
