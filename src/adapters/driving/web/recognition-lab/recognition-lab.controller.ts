import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { GameSettingsService } from '../../../../application/services/game-settings.service';
import type { RecognitionLabService } from '../../../../application/services/recognition-lab.service';
import { findTerm, type GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { CameraPanelController } from '../shared/camera-panel.controller';
import { TEXT } from '../shared/pt-br-text.data';
import type { Screen } from '../shared/screen.model';
import { RecognitionLabView } from './recognition-lab.view';

export class RecognitionLabController implements Screen {
  private readonly camera: CameraPanelController;
  private readonly view: RecognitionLabView;
  private term: GlossaryTerm;
  private stopPractice: (() => void) | null = null;
  private isCameraReady = false;
  private isMounted = false;

  constructor(
    private readonly lab: RecognitionLabService,
    private readonly terms: readonly GlossaryTerm[],
    preview: CameraPreview,
    private readonly settings: GameSettingsService,
  ) {
    this.term = terms[0]!;
    this.camera = new CameraPanelController(preview);
    this.view = new RecognitionLabView(this.camera.view.root, terms, {
      chooseTerm: (slug) => this.chooseTerm(slug),
      analyze: () => void this.analyze(),
      practiceAgain: () => this.practiceAgain(),
    });
  }

  async mount(container: HTMLElement): Promise<void> {
    this.isMounted = true;
    container.append(this.view.root);
    this.view.showExpected(this.term);
    this.isCameraReady = await this.camera.connect();
    if (this.isCameraReady && this.isMounted) this.startPractice();
  }

  unmount(): void {
    this.isMounted = false;
    this.endPractice();
    this.camera.release();
    this.view.root.remove();
  }

  private chooseTerm(slug: string): void {
    this.term = findTerm(this.terms, slug) ?? this.term;
    this.view.showExpected(this.term);
    this.view.hideAttempt();
    if (this.isCameraReady) this.startPractice();
  }

  private startPractice(): void {
    this.endPractice();
    this.view.message.hide();
    this.view.showLive(null);
    this.stopPractice = this.lab.practice(
      this.term,
      this.settings.profile(),
      (practice) => this.view.showLive(practice),
      () => this.view.message.show(TEXT.camera.trackingUnavailable, 'error'),
    );
  }

  private endPractice(): void {
    this.stopPractice?.();
    this.stopPractice = null;
  }

  private practiceAgain(): void {
    this.view.hideAttempt();
    this.startPractice();
  }

  private async analyze(): Promise<void> {
    this.endPractice();
    this.view.showLive(null);
    this.view.setBusy(true);
    this.view.message.hide();
    try {
      this.view.showAttempt(await this.camera.runCapture((onProgress) => this.lab.analyze(this.term, onProgress)));
    } catch (error) {
      console.error(error);
      this.view.message.show(TEXT.camera.unavailable, 'error');
    } finally {
      this.view.setBusy(false);
    }
  }
}
