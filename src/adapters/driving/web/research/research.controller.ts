import type { ResearchService } from '../../../../application/services/research.service';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { ConsentAnswers, JourneyStatus, StageStep } from '../../../../domain/research/research-journey.model';
import { LearnView } from '../learn/learn.view';
import { currentQuery } from '../shared/app.router';
import type { Screen } from '../shared/screen.model';
import { ResearchHubView } from './research-hub.view';

const PARTICIPANT_QUERY = 'p';

const canReviewSigns = (status: JourneyStatus): boolean =>
  (status.kind === 'ready' || status.kind === 'waiting') && !(status.kind === 'ready' && status.stage === 'pretest');

export class ResearchController implements Screen {
  private readonly view: ResearchHubView;
  private participantCode = '';
  private isMounted = false;

  constructor(
    private readonly research: ResearchService,
    private readonly terms: readonly GlossaryTerm[],
    private readonly glossaryUrl: string,
  ) {
    this.view = new ResearchHubView({
      submit: (answers) => this.consent(answers),
      decline: () => this.consent({ agreed: false, isAdult: false, knowsLibras: false }),
      startStage: () => void this.runStage(),
      reviewSigns: () => this.reviewSigns(),
    });
  }

  mount(container: HTMLElement): void {
    this.isMounted = true;
    container.append(this.view.root);
    const status = this.research.open(currentQuery().get(PARTICIPANT_QUERY) ?? '');
    if (!status) return this.view.showInvalidLink();
    this.participantCode = this.research.participantCode;
    this.showStatus(status);
  }

  unmount(): void {
    this.isMounted = false;
    this.view.root.remove();
  }

  private showStatus(status: JourneyStatus): void {
    this.view.showStatus(status, this.participantCode, canReviewSigns(status));
  }

  private consent(answers: ConsentAnswers): void {
    this.showStatus(this.research.consent(answers));
  }

  private reviewSigns(): void {
    const learn = new LearnView(this.terms, this.glossaryUrl, (slug) => this.research.recordVideoPlayed(slug));
    this.view.showLearn(learn.root, () => this.showStatus(this.research.status()));
  }

  private async runStage(): Promise<void> {
    const run = this.research.beginStage();
    for (const step of run.steps) {
      await this.runStep(step);
      if (!this.isMounted) return;
    }
    this.showStatus(this.research.completeStage());
  }

  private async runStep(_step: StageStep): Promise<void> {}
}
