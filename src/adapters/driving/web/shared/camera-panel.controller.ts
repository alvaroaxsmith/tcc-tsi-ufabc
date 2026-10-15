import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { CaptureProgressListener } from '../../../../application/ports/sign-capture.port';
import { CameraPanelView } from './camera-panel.view';
import { TEXT } from './pt-br-text.data';

export class CameraPanelController {
  readonly view = new CameraPanelView();
  private stopListening: (() => void) | null = null;

  constructor(private readonly preview: CameraPreview) {}

  async connect(): Promise<boolean> {
    this.view.showLoading();
    this.stopListening ??= this.preview.onPeopleInView((count) => this.view.setPeopleInView(count));
    try {
      await this.preview.attach(this.view.slot);
      this.view.showReady();
      return true;
    } catch (error) {
      console.error(error);
      this.view.showError(TEXT.camera.unavailable);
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
    this.stopListening?.();
    this.stopListening = null;
    this.preview.detach();
  }

  release(): void {
    this.disconnect();
    this.preview.shutdown();
  }
}
