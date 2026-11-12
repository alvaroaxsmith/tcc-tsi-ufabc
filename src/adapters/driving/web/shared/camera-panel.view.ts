import type { CaptureProgress } from '../../../../application/ports/sign-capture.port';
import type { FramingAdvice } from '../../../../domain/recognition/framing.model';
import { button, element } from './dom.util';
import { framingGuide } from './framing-guide.view';
import { TEXT } from './pt-br-text.data';

export class CameraPanelView {
  readonly root: HTMLElement;
  readonly slot = element('div', { class: 'camera-slot' });
  private readonly status = element('p', { class: 'camera-status', role: 'status' }, [TEXT.camera.loading]);
  private readonly peopleChip = element('span', { class: 'people-chip' });
  private readonly countdown = element('div', { class: 'camera-countdown', 'aria-live': 'assertive', hidden: true });
  private readonly progressBar = element('div', { class: 'camera-progress-bar' });
  private readonly progress = element('div', { class: 'camera-progress', hidden: true }, [this.progressBar]);
  private readonly guide = element('div', { class: 'framing-guide-layer', hidden: true });
  private readonly advice = element('p', { class: 'framing-advice', role: 'status', hidden: true });
  private readonly tips = element('div', { class: 'camera-tips', hidden: true });
  private isLive = false;

  constructor() {
    this.root = element('section', { class: 'camera-panel' }, [
      this.slot,
      this.guide,
      this.status,
      this.peopleChip,
      this.advice,
      this.countdown,
      this.progress,
      this.tips,
    ]);
    this.setPlayerCount(1);
  }

  setPlayerCount(count: number): void {
    this.guide.replaceChildren(framingGuide(count));
  }

  showAdvice(advice: FramingAdvice): void {
    const text = TEXT.camera.advice[advice];
    this.advice.hidden = !this.isLive || text === '';
    this.advice.textContent = text;
  }

  showTips(dismiss: () => void): void {
    this.tips.hidden = false;
    this.tips.replaceChildren(
      element('h3', {}, [TEXT.camera.tips.title]),
      element('ul', {}, TEXT.camera.tips.items.map((item) => element('li', {}, [item]))),
      button(TEXT.camera.tips.dismiss, 'button is-primary', () => {
        this.tips.hidden = true;
        dismiss();
      }),
    );
  }

  showLoading(): void {
    this.showStatus(TEXT.camera.loading);
  }

  showReady(): void {
    this.isLive = true;
    this.status.hidden = true;
    this.guide.hidden = false;
  }

  showOff(): void {
    this.isLive = false;
    this.hideTips();
    this.guide.hidden = true;
    this.advice.hidden = true;
  }

  showError(message: string): void {
    this.showOff();
    this.showStatus(message);
    this.root.classList.add('has-error');
  }

  setPeopleInView(count: number): void {
    this.peopleChip.textContent = TEXT.camera.peopleInView(count);
    this.peopleChip.classList.toggle('is-empty', count === 0);
  }

  hideTips(): void {
    this.tips.hidden = true;
  }

  showProgress(progress: CaptureProgress): void {
    this.hideTips();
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
