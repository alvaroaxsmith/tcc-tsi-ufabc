import type { CaptureProgress } from '../../../../application/ports/sign-capture.port';
import { element } from './dom.util';
import { TEXT } from './pt-br-text.data';

export class CameraPanelView {
  readonly root: HTMLElement;
  readonly slot = element('div', { class: 'camera-slot' });
  private readonly status = element('p', { class: 'camera-status', role: 'status' }, [TEXT.camera.loading]);
  private readonly peopleChip = element('span', { class: 'people-chip' });
  private readonly countdown = element('div', { class: 'camera-countdown', 'aria-live': 'assertive', hidden: true });
  private readonly progressBar = element('div', { class: 'camera-progress-bar' });
  private readonly progress = element('div', { class: 'camera-progress', hidden: true }, [this.progressBar]);

  constructor() {
    this.root = element('section', { class: 'camera-panel' }, [this.slot, this.status, this.peopleChip, this.countdown, this.progress]);
  }

  showLoading(): void {
    this.showStatus(TEXT.camera.loading);
  }

  showReady(): void {
    this.status.hidden = true;
  }

  showError(message: string): void {
    this.showStatus(message);
    this.root.classList.add('has-error');
  }

  setPeopleInView(count: number): void {
    this.peopleChip.textContent = TEXT.camera.peopleInView(count);
    this.peopleChip.classList.toggle('is-empty', count === 0);
  }

  showProgress(progress: CaptureProgress): void {
    this.root.classList.add('is-capturing');
    this.countdown.hidden = false;
    if (progress.stage === 'countdown') {
      this.countdown.replaceChildren(
        element('span', { class: 'countdown-number' }, [String(progress.secondsLeft)]),
        element('span', { class: 'countdown-label' }, [TEXT.camera.getReady]),
      );
      this.progress.hidden = true;
      return;
    }
    this.countdown.replaceChildren(
      element('span', { class: 'countdown-number is-signing' }, [String(progress.secondsLeft)]),
      element('span', { class: 'countdown-label is-go' }, [TEXT.camera.signNow]),
    );
    this.progress.hidden = false;
    this.progressBar.style.width = `${Math.round(progress.fractionDone * 100)}%`;
  }

  hideProgress(): void {
    this.root.classList.remove('is-capturing');
    this.countdown.hidden = true;
    this.progress.hidden = true;
  }

  private showStatus(message: string): void {
    this.status.hidden = false;
    this.status.textContent = message;
  }
}
