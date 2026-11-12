import type { GameSettings } from '../../../../domain/decks/game-settings.model';
import type { Difficulty } from '../../../../domain/recognition/recognition-profile.model';
import { hrefTo } from '../shared/app.router';
import { element } from '../shared/dom.util';
import { DECK_NAMES, DECKS_TEXT, DIFFICULTY_TEXT } from './deck-text.data';

export function settingsSummary(settings: GameSettings, canChange = true): HTMLElement {
  const decks = settings.activeDeckIds.map((id) => DECK_NAMES[id] ?? id).join(', ');
  return element('p', { class: 'settings-summary' }, [
    DECKS_TEXT.summary(decks, DIFFICULTY_TEXT[settings.difficulty].name),
    canChange && ' ',
    canChange && element('a', { href: hrefTo('decks') }, [DECKS_TEXT.change]),
  ]);
}

export const matchLevel = (difficulty: Difficulty): HTMLElement =>
  element('p', { class: 'settings-summary' }, [DECKS_TEXT.matchLevel(DIFFICULTY_TEXT[difficulty].name)]);
