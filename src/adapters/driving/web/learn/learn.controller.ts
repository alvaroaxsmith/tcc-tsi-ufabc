import type { Deck } from '../../../../domain/decks/deck.model';
import type { Screen } from '../shared/screen.model';
import { LearnView } from './learn.view';

export class LearnController implements Screen {
  private readonly view: LearnView;

  constructor(decks: readonly Deck[], glossaryUrl: string, alphabetUrl: string) {
    this.view = new LearnView(decks, glossaryUrl, alphabetUrl);
  }

  mount(container: HTMLElement): void {
    container.append(this.view.root);
  }

  unmount(): void {
    this.view.root.remove();
  }
}
