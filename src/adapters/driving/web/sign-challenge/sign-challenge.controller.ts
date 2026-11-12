import type { CameraPreview } from '../../../../application/ports/camera-preview.port';
import type { GameSettingsService } from '../../../../application/services/game-settings.service';
import type { PlayedRound, SignChallengeService } from '../../../../application/services/sign-challenge.service';
import { DEFAULT_DECK_SIZE, winners, type SignChallenge } from '../../../../domain/challenge/sign-challenge.model';
import type { SignEvaluation } from '../../../../domain/recognition/sign-evaluator.service';
import { settingsSummary } from '../decks/settings-summary.view';
import { NORMAL_PROFILE, type RecognitionProfile } from '../../../../domain/recognition/recognition-profile.model';
import { explainSign, type SignFeedback } from '../../../../domain/recognition/sign-feedback.model';
import { CameraPanelController } from '../shared/camera-panel.controller';
import { TEXT } from '../shared/pt-br-text.data';
import type { Screen } from '../shared/screen.model';
import { SignChallengeView, type FinishedAction } from './sign-challenge.view';

const CARD_FLIP_MS = 700;
const DEFAULT_PLAYER_COUNT = 2;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function revealedVariation(evaluations: SignEvaluation[]): number {
  const best = evaluations.find((evaluation) => evaluation.correct) ?? [...evaluations].sort((a, b) => b.stars - a.stars)[0];
  return best?.variationIndex ?? 0;
}

export type MatchSeries = {
  playerName: string;
  decks: readonly (readonly string[])[];
  onSeriesFinished(): void;
};

export class SignChallengeController implements Screen {
  private readonly camera: CameraPanelController;
  private readonly view: SignChallengeView;
  private playerCount = DEFAULT_PLAYER_COUNT;
  private variationIndex = 0;
  private roundFeedback: SignFeedback[][] = [];
  private matchIndex = 0;
  private isMounted = false;

  constructor(
    private readonly game: SignChallengeService,
    preview: CameraPreview,
    private readonly series?: MatchSeries,
    private readonly settings?: GameSettingsService,
  ) {
    this.camera = new CameraPanelController(preview);
    this.view = new SignChallengeView(this.camera.view.root, {
      choosePlayerCount: (count) => this.choosePlayerCount(count),
      start: () => this.start(),
      flipCard: () => void this.flipCard(),
      toggleCorrect: (playerIndex) => this.toggleCorrect(playerIndex),
      nextCard: () => this.nextCard(),
      playAgain: () => void this.showSetup(),
    });
  }

  async mount(container: HTMLElement): Promise<void> {
    this.isMounted = true;
    container.append(this.view.root);
    await this.showSetup();
  }

  unmount(): void {
    this.isMounted = false;
    this.camera.release();
    this.view.root.remove();
  }

  private async showSetup(): Promise<void> {
    this.camera.setPlayerCount(this.series ? 1 : this.playerCount);
    this.view.showSetup(this.playerCount, !this.series, this.summary());
    await this.camera.connect();
  }

  private choosePlayerCount(count: number): void {
    this.playerCount = count;
    this.camera.setPlayerCount(count);
    this.view.showSetup(count, !this.series, this.summary());
  }

  private profile(): RecognitionProfile {
    return this.settings?.profile() ?? NORMAL_PROFILE;
  }

  private summary(): HTMLElement | undefined {
    return this.settings && settingsSummary(this.settings.settings);
  }

  private start(): void {
    const challenge = this.series ? this.startSeriesMatch(this.series) : this.startFreeMatch();
    this.camera.disconnect();
    this.view.showWaiting(challenge);
  }

  private startFreeMatch(): SignChallenge {
    const names = Array.from({ length: this.playerCount }, (_, i) => TEXT.challenge.playerName(i + 1));
    if (!this.settings) return this.game.start(names, DEFAULT_DECK_SIZE);
    const slugs = this.settings.activeTerms().map((term) => term.slug);
    return this.game.start(names, Math.min(DEFAULT_DECK_SIZE, slugs.length), slugs, this.settings.profile());
  }

  private startSeriesMatch(series: MatchSeries): SignChallenge {
    const deck = series.decks[this.matchIndex] ?? [];
    return this.game.start([series.playerName], deck.length, deck);
  }

  private finishedAction(): FinishedAction | undefined {
    const series = this.series;
    if (!series) return undefined;
    if (this.matchIndex + 1 >= series.decks.length) return { label: TEXT.challenge.finishSession, run: () => series.onSeriesFinished() };
    return {
      label: TEXT.challenge.nextMatch,
      run: () => {
        this.matchIndex += 1;
        this.start();
      },
    };
  }

  private async flipCard(): Promise<void> {
    const challenge = this.game.revealCard();
    const term = this.game.currentTerm();
    if (!term) return;
    this.view.message.hide();
    this.view.showSigning(challenge, term);
    const cameraReady = await this.camera.connect({ offerTips: false });
    await wait(CARD_FLIP_MS);
    if (!this.isMounted) return;
    const round = cameraReady ? await this.captureRound() : null;
    this.camera.disconnect();
    if (!round) this.view.message.show(TEXT.camera.unavailable, 'error');
    this.variationIndex = round ? revealedVariation(round.evaluations) : 0;
    this.roundFeedback = round && !this.series ? round.evaluations.map((evaluation) => explainSign(evaluation, term, this.profile())) : [];
    this.showReveal(round?.challenge ?? this.game.scoreWithoutCamera());
  }

  private async captureRound(): Promise<PlayedRound | null> {
    try {
      return await this.camera.runCapture((onProgress) => this.game.playRound(onProgress));
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  private showReveal(challenge = this.game.challenge): void {
    const term = this.game.currentTerm();
    if (term) this.view.showReveal(challenge, term, this.variationIndex, true, this.roundFeedback);
  }

  private toggleCorrect(playerIndex: number): void {
    this.showReveal(this.game.toggleCorrect(playerIndex));
  }

  private nextCard(): void {
    const challenge = this.game.nextCard();
    this.view.message.hide();
    if (challenge.phase === 'finished') this.view.showFinished(challenge, winners(challenge), true, this.finishedAction());
    else this.view.showWaiting(challenge);
  }
}
