import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from '../shared/dom.util';
import type { Screen } from '../shared/screen.model';
import { screenHeader } from '../shared/screen-header.view';
import { VIDEO_CHECK_TEXT } from './reception-video-check-text.data';
import { receptionClip, signClipOf } from './reception-clip.view';

function videoCard(term: GlossaryTerm): HTMLElement {
  const { startSeconds, endSeconds } = signClipOf(term);
  return element('li', { class: 'card-panel' }, [
    element('h2', {}, [term.word]),
    element('p', { class: 'field-hint' }, [VIDEO_CHECK_TEXT.window(startSeconds, endSeconds)]),
    receptionClip(term),
  ]);
}

export class ReceptionVideoCheckController implements Screen {
  private readonly root: HTMLElement;

  constructor(terms: readonly GlossaryTerm[]) {
    this.root = element('main', { class: 'screen research-screen' }, [
      screenHeader(VIDEO_CHECK_TEXT.title, VIDEO_CHECK_TEXT.intro),
      element('ul', { class: 'research-content video-check-list' }, terms.map(videoCard)),
    ]);
  }

  mount(container: HTMLElement): void {
    container.append(this.root);
  }

  unmount(): void {
    this.root.remove();
  }
}
