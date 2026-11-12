import type { GameSettings } from '../../../../domain/decks/game-settings.model';
import { hrefTo } from '../shared/app.router';
import { element } from '../shared/dom.util';
import { DECK_NAMES, DECKS_TEXT, DIFFICULTY_TEXT } from './deck-text.data';

export function settingsSummary(settings: GameSettings): HTMLElement {
  const decks = settings.activeDeckIds.map((id) => DECK_NAMES[id] ?? id).join(', ');
  return element('p', { class: 'settings-summary' }, [
    DECKS_TEXT.summary(decks, DIFFICULTY_TEXT[settings.difficulty].name),
    ' ',
    element('a', { href: hrefTo('decks') }, [DECKS_TEXT.change]),
  ]);
}
