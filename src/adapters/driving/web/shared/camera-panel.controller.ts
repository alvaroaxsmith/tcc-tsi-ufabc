import { CameraUnavailableError, type CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { CaptureProgressListener } from '../../../../application/ports/sign-capture.port';
import {
  framingAdvice,
  INITIAL_GUIDE,
  INITIAL_STABILITY,
  isFaceFramed,
  stabilize,
  updateGuide,
  type AdviceStability,
  type FramingGuide,
} from '../../../../domain/recognition/framing.model';
import { CameraPanelView } from './camera-panel.view';
import { TEXT } from './pt-br-text.data';

const TIPS_SEEN_KEY = 'science-signs.camera-tips-seen';

let tipsShownThisSession = false;

function tipsWereSeen(): boolean {
  if (tipsShownThisSession) return true;
  try {
    return localStorage.getItem(TIPS_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function rememberTipsSeen(): void {
  try {
    localStorage.setItem(TIPS_SEEN_KEY, 'true');
  } catch (error) {
    console.error(error);
  }
}

export class CameraPanelController {
  readonly view = new CameraPanelView();
  private stopListening: (() => void)[] = [];
  private playerCount = 1;
  private stability: AdviceStability = INITIAL_STABILITY;
  private guide: FramingGuide = INITIAL_GUIDE;

  constructor(private readonly preview: CameraPreview) {}

  setPlayerCount(count: number): void {
    this.playerCount = count;
    this.view.setPlayerCount(count);
  }

  async connect({ offerTips = true } = {}): Promise<boolean> {
    this.view.showLoading();
    if (this.stopListening.length === 0) this.listen();
    try {
      await this.preview.attach(this.view.slot);
      this.view.showReady();
      if (offerTips && !tipsWereSeen()) this.offerTips();
      return true;
    } catch (error) {
      console.error(error);
      this.view.showError(error instanceof CameraUnavailableError ? TEXT.camera.unavailable : TEXT.camera.trackingUnavailable);
      return false;
    }
  }

  async runCapture<T>(capture: (onProgress: CaptureProgressListener) => Promise<T>): Promise<T> {
    try {
      return await capture((progress) => this.view.showProgress(progress));
    } finally {
      this.view.hideProgress();
    }
  }

  disconnect(): void {
    this.stopListening.forEach((stop) => stop());
    this.stopListening = [];
    this.stability = INITIAL_STABILITY;
    this.guide = INITIAL_GUIDE;
    this.view.showOff();
    this.preview.detach();
  }

  release(): void {
    this.disconnect();
    this.preview.shutdown();
  }

  private offerTips(): void {
    tipsShownThisSession = true;
    this.view.showTips(rememberTipsSeen);
  }

  private listen(): void {
    this.stopListening = [
      this.preview.onPeopleInView((count) => this.view.setPeopleInView(count)),
      this.preview.onFraming((observation) => {
        const advice = framingAdvice(observation, this.playerCount);
        const nowMs = performance.now();
        this.stability = stabilize(this.stability, advice, nowMs);
        this.guide = updateGuide(this.guide, isFaceFramed(advice), nowMs);
        this.view.showAdvice(this.stability.shown);
        this.view.showGuide(this.guide.visible);
      }),
    ];
  }
}
