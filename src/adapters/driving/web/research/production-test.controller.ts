import type { ResearchService } from '../../../../application/services/research.service';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { CameraPanelController } from '../shared/camera-panel.controller';
import { TEXT } from '../shared/pt-br-text.data';
import { ProductionTestView } from './production-test.view';

export class ProductionTestController {
  readonly view: ProductionTestView;

  constructor(
    private readonly research: ResearchService,
    private readonly camera: CameraPanelController,
  ) {
    this.view = new ProductionTestView(camera.view.root);
  }

  async run(isActive: () => boolean): Promise<void> {
    const terms = this.research.productionTerms();
    this.view.showCameraLoading();
    if (!(await this.camera.connect())) return this.waitForSkip();
    for (const [index, term] of terms.entries()) {
      if (!isActive()) return;
      await this.produce(term, index + 1, terms.length);
    }
    this.camera.disconnect();
  }

  private waitForSkip(): Promise<void> {
    return new Promise((resolve) => this.view.showCameraUnavailable(resolve));
  }

  private produce(term: GlossaryTerm, position: number, total: number): Promise<void> {
    return new Promise((resolve) => {
      const record = async () => {
        try {
          await this.camera.runCapture((onProgress) => this.research.scoreProduction(term, onProgress));
          this.view.showRecorded(resolve);
        } catch (error) {
          console.error(error);
          this.view.allowRetry(TEXT.camera.unavailable, () => void record());
        }
      };
      this.view.showTerm(term, position, total, () => void record());
    });
  }
}
