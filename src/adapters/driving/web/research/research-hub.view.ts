import type { JourneyStatus } from '../../../../domain/research/research-journey.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { MessageView, screenHeader } from '../shared/screen-header.view';
import { consentView, type ConsentViewHandlers } from './consent.view';
import { RESEARCH_TEXT } from './research-text.data';

export type ResearchHubHandlers = ConsentViewHandlers & {
  startStage(): void;
};

export class ResearchHubView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly content = element('div', { class: 'research-content' });

  constructor(private readonly handlers: ResearchHubHandlers) {
    this.root = element('main', { class: 'screen research-screen' }, [screenHeader(RESEARCH_TEXT.title), this.message.root, this.content]);
  }

  showInvalidLink(): void {
    this.setRunning(false);
    this.showNote(RESEARCH_TEXT.invalidLink);
  }

  showStatus(status: JourneyStatus, participantCode: string): void {
    this.setRunning(false);
    this.message.hide();
    switch (status.kind) {
      case 'needsConsent':
        return this.show([consentView(participantCode, this.handlers)]);
      case 'declined':
        return this.showNote(RESEARCH_TEXT.declined);
      case 'ineligible':
        return this.showNote(RESEARCH_TEXT.ineligible);
      case 'ready':
        return this.showPanel([button(RESEARCH_TEXT.start(status.stage), 'button is-primary is-large', () => this.handlers.startStage())]);
      case 'finished':
        return this.showNote(RESEARCH_TEXT.finished);
    }
  }

  showStep(step: HTMLElement): void {
    this.setRunning(true);
    this.message.hide();
    this.show([step]);
  }

  private showPanel(children: HTMLElement[]): void {
    this.show([element('section', { class: 'card-panel' }, children)]);
  }

  private setRunning(isRunning: boolean): void {
    this.root.classList.toggle('is-running', isRunning);
  }

  private showNote(text: string): void {
    this.show([element('section', { class: 'card-panel' }, [element('p', {}, [text])])]);
  }

  private show(children: HTMLElement[]): void {
    replaceChildren(this.content, children);
    window.scrollTo(0, 0);
  }
}
