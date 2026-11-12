import { SCIENCE_DECK } from '../glossary/science-deck.data';
import type { Deck } from './deck.model';

export const DECKS: readonly Deck[] = [{ id: 'science', level: 'intermediate', terms: SCIENCE_DECK }];

export const ALL_TERMS = DECKS.flatMap((deck) => deck.terms);
