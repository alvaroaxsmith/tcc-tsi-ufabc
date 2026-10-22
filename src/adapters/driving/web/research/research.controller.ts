import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { ResearchService } from '../../../../application/services/research.service';
import type { RoundObserver, SignChallengeService } from '../../../../application/services/sign-challenge.service';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { ConsentAnswers, JourneyStatus, StageStep } from '../../../../domain/research/research-journey.model';
import { LearnView } from '../learn/learn.view';
import { currentQuery, hrefTo } from '../shared/app.router';
import { CameraPanelController } from '../shared/camera-panel.controller';
import { SignChallengeController } from '../sign-challenge/sign-challenge.controller';
import type { Screen } from '../shared/screen.model';
import { ProductionTestController } from './production-test.controller';
import { questionnaireView } from './questionnaire.view';
import { ReceptionTestController } from './reception-test.controller';
import { ResearchHubView } from './research-hub.view';

const PARTICIPANT_QUERY = 'p';
const SESSION_PLAYER_NAME = 'Você';

export type SessionGameFactory = (onRoundPlayed: RoundObserver) => SignChallengeService;
const ACTIVE_CODE_KEY = 'science-signs.research.activeCode';

function rememberCode(code: string): void {
  try {
    sessionStorage.setItem(ACTIVE_CODE_KEY, code);
  } catch (error) {
    console.error(error);
  }
}

function rememberedCode(): string {
  try {
    return sessionStorage.getItem(ACTIVE_CODE_KEY) ?? '';
  } catch {
    return '';
  }
}

function takeCodeFromLink(): string {
  const fromLink = currentQuery().get(PARTICIPANT_QUERY);
  if (fromLink === null) return rememberedCode();
  rememberCode(fromLink);
  history.replaceState(null, '', hrefTo('research'));
  return fromLink;
}

const canReviewSigns = (status: JourneyStatus): boolean =>
  (status.kind === 'ready' || status.kind === 'waiting') && !(status.kind === 'ready' && status.stage === 'pretest');

export class ResearchController implements Screen {
  private readonly view: ResearchHubView;
  private readonly camera: CameraPanelController;
  private session: SignChallengeController | null = null;
  private participantCode = '';
  private isMounted = false;

  constructor(
    private readonly research: ResearchService,
    private readonly preview: CameraPreview,
    private readonly terms: readonly GlossaryTerm[],
    private readonly glossaryUrl: string,
    private readonly createSessionGame: SessionGameFactory,
  ) {
    this.camera = new CameraPanelController(preview);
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
    const status = this.research.open(takeCodeFromLink());
    if (!status) return this.view.showInvalidLink();
    this.participantCode = this.research.participantCode;
    this.showStatus(status);
  }

  unmount(): void {
    this.isMounted = false;
    this.session?.unmount();
    this.camera.release();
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

  private async runStep(step: StageStep): Promise<void> {
    const isActive = () => this.isMounted;
    switch (step) {
      case 'production': {
        const production = new ProductionTestController(this.research, this.camera);
        this.view.showStep(production.view.root);
        return production.run(isActive);
      }
      case 'reception': {
        const reception = new ReceptionTestController(this.research, this.terms);
        this.view.showStep(reception.view.root);
        return reception.run(isActive);
      }
      case 'play':
        return this.playSession();
      case 'questionnaire':
        return this.answerQuestionnaire();
    }
  }

  private playSession(): Promise<void> {
    return new Promise((resolve) => {
      const game = this.createSessionGame((round, term) => this.research.recordCardAttempt(round, term));
      const series = { playerName: SESSION_PLAYER_NAME, decks: this.research.sessionDecks(), onSeriesFinished: () => this.endSession(resolve) };
      this.session = new SignChallengeController(game, this.preview, series);
      const slot = document.createElement('div');
      this.view.showStep(slot);
      void this.session.mount(slot);
    });
  }

  private endSession(resolve: () => void): void {
    this.session?.unmount();
    this.session = null;
    resolve();
  }

  private answerQuestionnaire(): Promise<void> {
    return new Promise((resolve) =>
      this.view.showStep(
        questionnaireView((answers) => {
          this.research.answerQuestionnaire(answers);
          resolve();
        }),
      ),
    );
  }
}
