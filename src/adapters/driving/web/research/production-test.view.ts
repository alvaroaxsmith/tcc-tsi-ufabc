import { RESEARCH_SIGNING_WINDOW_MS } from '../../../../application/services/capture-requests.data';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { playingCard } from '../shared/playing-card.view';
import { MessageView } from '../shared/screen-header.view';
import { RESEARCH_TEXT } from './research-text.data';

const MILLISECONDS_PER_SECOND = 1000;

export class ProductionTestView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly content = element('div', { class: 'signing-area' });

  constructor(private readonly cameraPanel: HTMLElement) {
    this.root = element('section', { class: 'card-panel research-test' }, [
      element('h2', {}, [RESEARCH_TEXT.production.title]),
      element('p', { class: 'setup-hint' }, [RESEARCH_TEXT.production.intro(RESEARCH_SIGNING_WINDOW_MS / MILLISECONDS_PER_SECOND)]),
      this.message.root,
      this.content,
    ]);
  }

  showCameraLoading(): void {
    replaceChildren(this.content, [this.cameraPanel]);
  }

  showTerm(term: GlossaryTerm, position: number, total: number, record: () => void): void {
    this.message.hide();
    const recordButton = button(RESEARCH_TEXT.production.record, 'button is-primary is-large', () => {
      recordButton.disabled = true;
      record();
    });
    replaceChildren(this.content, [
      element('p', { class: 'card-counter' }, [RESEARCH_TEXT.progress(position, total)]),
      playingCard(term),
      element('p', { class: 'signing-call' }, [RESEARCH_TEXT.production.signThis]),
      this.cameraPanel,
      recordButton,
    ]);
  }

  allowRetry(message: string, record: () => void): void {
    this.message.show(message, 'error');
    const retry = button(RESEARCH_TEXT.production.record, 'button is-primary is-large', () => {
      retry.disabled = true;
      record();
    });
    this.content.lastElementChild?.replaceWith(retry);
  }

  showRecorded(next: () => void): void {
    replaceChildren(this.content, [
      element('p', { class: 'signing-call' }, [RESEARCH_TEXT.production.recorded]),
      button(RESEARCH_TEXT.next, 'button is-primary is-large', () => next()),
    ]);
  }

  showCameraUnavailable(skip: () => void): void {
    replaceChildren(this.content, [this.cameraPanel, button(RESEARCH_TEXT.production.skip, 'button is-secondary is-large', () => skip())]);
  }
}
