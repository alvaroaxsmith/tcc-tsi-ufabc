import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from '../shared/dom.util';
import type { Screen } from '../shared/screen.model';
import { screenHeader } from '../shared/screen-header.view';
import { youTubeClip } from '../shared/youtube-clip.view';
import { VIDEO_CHECK_TEXT } from './reception-video-check-text.data';
import { DEFAULT_SIGN_START_SECONDS, SIGN_START_SECONDS } from './reception-video-starts.data';

function videoCard(term: GlossaryTerm): HTMLElement {
  const startSeconds = SIGN_START_SECONDS[term.slug] ?? DEFAULT_SIGN_START_SECONDS;
  return element('li', { class: 'card-panel' }, [
    element('h2', {}, [term.word]),
    element('p', { class: 'field-hint' }, [VIDEO_CHECK_TEXT.startsAt(startSeconds)]),
    youTubeClip(term.variations[0]!.youTubeId, startSeconds),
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
