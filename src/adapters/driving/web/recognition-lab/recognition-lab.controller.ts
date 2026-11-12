import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { RecognitionLabService } from '../../../../application/services/recognition-lab.service';
import { findTerm, type GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { NORMAL_PROFILE } from '../../../../domain/recognition/recognition-profile.model';
import { CameraPanelController } from '../shared/camera-panel.controller';
import { TEXT } from '../shared/pt-br-text.data';
import type { Screen } from '../shared/screen.model';
import { RecognitionLabView } from './recognition-lab.view';

export class RecognitionLabController implements Screen {
  private readonly camera: CameraPanelController;
  private readonly view: RecognitionLabView;
  private term: GlossaryTerm;

  constructor(
    private readonly lab: RecognitionLabService,
    private readonly terms: readonly GlossaryTerm[],
    preview: CameraPreview,
  ) {
    this.term = terms[0]!;
    this.camera = new CameraPanelController(preview);
    this.view = new RecognitionLabView(this.camera.view.root, terms, {
      chooseTerm: (slug) => this.chooseTerm(slug),
      analyze: () => void this.analyze(),
    });
  }

  async mount(container: HTMLElement): Promise<void> {
    container.append(this.view.root);
    this.view.showExpected(this.term);
    await this.camera.connect();
  }

  unmount(): void {
    this.camera.release();
    this.view.root.remove();
  }

  private chooseTerm(slug: string): void {
    this.term = findTerm(this.terms, slug) ?? this.term;
    this.view.showExpected(this.term);
  }

  private async analyze(): Promise<void> {
    this.view.setBusy(true);
    this.view.message.hide();
    try {
      this.view.showAnalysis(await this.camera.runCapture((onProgress) => this.lab.analyze(this.term, NORMAL_PROFILE, onProgress)));
    } catch (error) {
      console.error(error);
      this.view.message.show(TEXT.camera.unavailable, 'error');
    } finally {
      this.view.setBusy(false);
    }
  }
}
