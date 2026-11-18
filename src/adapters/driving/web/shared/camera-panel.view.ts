import type { CaptureProgress } from '../../../../application/ports/sign-capture.port';
import type { FramingAdvice } from '../../../../domain/recognition/framing.model';
import { button, element } from './dom.util';
import { framingGuide } from './framing-guide.view';
import { TEXT } from './pt-br-text.data';
import { circle, token } from './svg-shapes.util';
import { svgDrawing } from './svg-drawing.view';
import { UI_ICONS } from './ui-icons.data';

const RING_LENGTH = 100;

const ringDrawing = () =>
  svgDrawing(
    {
      viewBox: '0 0 100 100',
      nodes: [
        circle(50, 50, 42, 'none', { stroke: token('ring-track'), 'stroke-width': 10 }),
        circle(50, 50, 42, 'none', { stroke: token('sun'), 'stroke-width': 10, 'stroke-linecap': 'round', pathLength: RING_LENGTH, class: 'ring-left' }),
      ],
    },
    'countdown-ring',
  );

export class CameraPanelView {
  readonly root: HTMLElement;
  readonly slot = element('div', { class: 'camera-slot' });
  private readonly status = element('p', { class: 'camera-status', role: 'status' }, [TEXT.camera.loading]);
  private readonly peopleChip = element('span', { class: 'people-chip' });
  private readonly countdown = element('div', { class: 'camera-countdown', 'aria-live': 'assertive', hidden: true });
  private readonly ring = ringDrawing();
  private readonly ringNumber = element('span', { class: 'countdown-ring-number' });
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

  showGuide(visible: boolean): void {
    this.guide.classList.toggle('is-faded', !visible);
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
    this.showGuide(true);
  }

  showOff(): void {
    this.isLive = false;
    this.hideTips();
    this.guide.hidden = true;
    this.advice.hidden = true;
  }

  showError(message: string): void {
    this.showOff();
    this.showStatus(message, true);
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
      return;
    }
    if (!this.countdown.contains(this.ring)) {
      this.countdown.replaceChildren(
        element('span', { class: 'countdown-ring-frame' }, [this.ring, this.ringNumber]),
        element('span', { class: 'countdown-label is-go' }, [TEXT.camera.signNow]),
      );
    }
    const secondsLeft = String(progress.secondsLeft);
    if (this.ringNumber.textContent !== secondsLeft) this.ringNumber.textContent = secondsLeft;
    this.ring.querySelector<SVGElement>('.ring-left')!.style.strokeDashoffset = String(progress.fractionDone * RING_LENGTH);
  }

  hideProgress(): void {
    this.root.classList.remove('is-capturing');
    this.countdown.hidden = true;
    this.countdown.replaceChildren();
  }

  private showStatus(message: string, isError = false): void {
    this.status.hidden = false;
    this.root.classList.toggle('has-error', isError);
    this.status.replaceChildren(...(isError ? [svgDrawing(UI_ICONS.cameraOff, 'camera-error-icon'), element('span', {}, [message])] : [message]));
  }
}
