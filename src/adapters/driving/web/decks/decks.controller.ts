import type { GameSettingsService } from '../../../../application/services/game-settings.service';
import type { Deck } from '../../../../domain/decks/deck.model';
import type { Screen } from '../shared/screen.model';
import { DecksView } from './decks.view';

export class DecksController implements Screen {
  private readonly view: DecksView;

  constructor(
    private readonly settings: GameSettingsService,
    decks: readonly Deck[],
  ) {
    this.view = new DecksView(decks, {
      toggleDeck: (deckId) => this.view.show(this.settings.toggleDeck(deckId)),
      setDifficulty: (difficulty) => this.view.show(this.settings.setDifficulty(difficulty)),
    });
  }

  mount(container: HTMLElement): void {
    container.append(this.view.root);
    this.view.show(this.settings.settings);
  }

  unmount(): void {
    this.view.root.remove();
  }
}
