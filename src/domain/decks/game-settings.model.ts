import type { GlossaryTerm } from '../glossary/glossary-term.model';
import { DIFFICULTIES, type Difficulty } from '../recognition/recognition-profile.model';
import { deckExists, type Deck } from './deck.model';

export type GameSettings = { activeDeckIds: string[]; difficulty: Difficulty };

export const DEFAULT_SETTINGS: GameSettings = { activeDeckIds: ['alphabet'], difficulty: 'easy' };

const inCatalogOrder = (deckIds: readonly string[], decks: readonly Deck[]): string[] =>
  decks.filter((deck) => deckIds.includes(deck.id)).map((deck) => deck.id);

export function toggleDeck(settings: GameSettings, deckId: string, decks: readonly Deck[]): GameSettings {
  if (!deckExists(decks, deckId)) return settings;
  const isActive = settings.activeDeckIds.includes(deckId);
  if (isActive && settings.activeDeckIds.length === 1) return settings;
  const activeDeckIds = isActive ? settings.activeDeckIds.filter((id) => id !== deckId) : [...settings.activeDeckIds, deckId];
  return { ...settings, activeDeckIds: inCatalogOrder(activeDeckIds, decks) };
}

export const activeTerms = (settings: GameSettings, decks: readonly Deck[]): GlossaryTerm[] =>
  decks.filter((deck) => settings.activeDeckIds.includes(deck.id)).flatMap((deck) => deck.terms);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function parseDeckIds(value: unknown, decks: readonly Deck[]): string[] {
  const saved = Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  const known = inCatalogOrder(saved, decks);
  return known.length > 0 ? known : [...DEFAULT_SETTINGS.activeDeckIds];
}

const parseDifficulty = (value: unknown): Difficulty =>
  DIFFICULTIES.includes(value as Difficulty) ? (value as Difficulty) : DEFAULT_SETTINGS.difficulty;

export function parseGameSettings(value: unknown, decks: readonly Deck[]): GameSettings {
  if (!isObject(value)) return { ...DEFAULT_SETTINGS, activeDeckIds: [...DEFAULT_SETTINGS.activeDeckIds] };
  return { activeDeckIds: parseDeckIds(value.activeDeckIds, decks), difficulty: parseDifficulty(value.difficulty) };
}
