import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { Screen } from '../shared/screen.model';
import { LearnView } from './learn.view';

export class LearnController implements Screen {
  private readonly view: LearnView;

  constructor(terms: readonly GlossaryTerm[], glossaryUrl: string) {
    this.view = new LearnView(terms, glossaryUrl);
  }

  mount(container: HTMLElement): void {
    container.append(this.view.root);
  }

  unmount(): void {
    this.view.root.remove();
  }
}
