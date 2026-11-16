import type { Deck } from '../../../../domain/decks/deck.model';
import type { GameSettings } from '../../../../domain/decks/game-settings.model';
import { DIFFICULTIES, type Difficulty } from '../../../../domain/recognition/recognition-profile.model';
import { element, replaceChildren } from '../shared/dom.util';
import { screenHeader } from '../shared/screen-header.view';
import { svgDrawing } from '../shared/svg-drawing.view';
import { UI_ICONS } from '../shared/ui-icons.data';
import { DECK_NAMES, DECK_NOTES, DECKS_TEXT, DIFFICULTY_TEXT, LEVEL_NAMES } from './deck-text.data';

export type DecksViewHandlers = {
  toggleDeck(deckId: string): void;
  setDifficulty(difficulty: Difficulty): void;
};

export class DecksView {
  readonly root: HTMLElement;
  private readonly content = element('div', { class: 'decks-content' });

  constructor(
    private readonly decks: readonly Deck[],
    private readonly handlers: DecksViewHandlers,
  ) {
    this.root = element('main', { class: 'screen decks-screen' }, [screenHeader(DECKS_TEXT.title, DECKS_TEXT.intro), this.content]);
  }

  show(settings: GameSettings): void {
    replaceChildren(this.content, [
      element('section', { class: 'card-panel' }, [
        element('h2', {}, [DECKS_TEXT.decksTitle]),
        ...this.decks.flatMap((deck) => [this.deckSwitch(deck, settings), this.deckNote(deck)]),
        element('p', { class: 'field-hint' }, [DECKS_TEXT.lastDeckNote]),
      ]),
      element('section', { class: 'card-panel' }, [
        element('h2', {}, [DECKS_TEXT.difficultyTitle]),
        ...DIFFICULTIES.map((difficulty) => this.difficultyChoice(difficulty, settings)),
      ]),
    ]);
  }

  private deckSwitch(deck: Deck, settings: GameSettings): HTMLElement {
    const isActive = settings.activeDeckIds.includes(deck.id);
    const isLastActive = isActive && settings.activeDeckIds.length === 1;
    const input = element('input', { type: 'checkbox', role: 'switch', id: `deck-${deck.id}`, checked: isActive, disabled: isLastActive });
    input.addEventListener('change', () => this.handlers.toggleDeck(deck.id));
    return element('label', { for: `deck-${deck.id}`, class: 'setting-option deck-switch' }, [
      element('span', { class: 'setting-name' }, [DECK_NAMES[deck.id] ?? deck.id]),
      element('span', { class: 'setting-hint' }, [`${LEVEL_NAMES[deck.level]} · ${DECKS_TEXT.cards(deck.terms.length)}`]),
      element('span', { class: 'switch-control' }, [
        input,
        element('span', { class: 'switch-state', 'aria-hidden': 'true' }, [isActive ? DECKS_TEXT.switchOn : DECKS_TEXT.switchOff]),
      ]),
    ]);
  }

  private deckNote(deck: Deck): HTMLElement | false {
    const note = DECK_NOTES[deck.id];
    return note !== undefined && element('p', { class: 'deck-review-note' }, [note]);
  }

  private difficultyChoice(difficulty: Difficulty, settings: GameSettings): HTMLElement {
    const isSelected = settings.difficulty === difficulty;
    const input = element('input', { type: 'radio', name: 'difficulty', id: `difficulty-${difficulty}`, class: 'choice-input', checked: isSelected });
    input.addEventListener('change', () => this.handlers.setDifficulty(difficulty));
    return element('label', { for: `difficulty-${difficulty}`, class: `choice-card ${isSelected ? 'is-selected' : ''}` }, [
      input,
      isSelected && svgDrawing(UI_ICONS.check, 'choice-check'),
      element('span', { class: 'setting-name' }, [DIFFICULTY_TEXT[difficulty].name]),
      element('span', { class: 'setting-hint' }, [DIFFICULTY_TEXT[difficulty].hint]),
    ]);
  }
}
