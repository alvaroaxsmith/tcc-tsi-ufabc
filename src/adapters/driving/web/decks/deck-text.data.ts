import type { DeckLevel } from '../../../../domain/decks/deck.model';
import type { Difficulty } from '../../../../domain/recognition/recognition-profile.model';

export const DECK_NAMES: Readonly<Record<string, string>> = {
  alphabet: 'Alfabeto',
  science: 'Ciências',
};

export const DECK_NOTES: Readonly<Record<string, string>> = {
  alphabet: 'As regras das letras ainda não foram revisadas por uma pessoa fluente em Libras.',
};

export const LEVEL_NAMES: Record<DeckLevel, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
};

export const DIFFICULTY_TEXT: Record<Difficulty, { name: string; hint: string }> = {
  easy: { name: 'Fácil', hint: 'Indicado para iniciantes' },
  normal: { name: 'Normal', hint: 'Exige o sinal mais preciso' },
};

export const DECKS_TEXT = {
  title: 'Baralhos e nível',
  intro: 'Escolha quais baralhos entram na partida e o nível de exigência.',
  decksTitle: 'Baralhos',
  difficultyTitle: 'Nível',
  cards: (count: number) => (count === 1 ? '1 carta' : `${count} cartas`),
  lastDeckNote: 'Pelo menos um baralho precisa ficar ligado.',
  summary: (decks: string, level: string) => `${decks} · ${level}`,
  change: 'Mudar',
  switchOn: 'Ligado',
  switchOff: 'Desligado',
  matchLevel: (level: string) => `Nível da partida: ${level}`,
} as const;
