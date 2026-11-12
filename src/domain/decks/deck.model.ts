import type { GlossaryTerm } from '../glossary/glossary-term.model';

export type DeckLevel = 'beginner' | 'intermediate';

export type Deck = { id: string; level: DeckLevel; terms: readonly GlossaryTerm[] };

export const deckExists = (decks: readonly Deck[], deckId: string): boolean => decks.some((deck) => deck.id === deckId);
