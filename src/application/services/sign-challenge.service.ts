import {
  currentCard,
  nextCard,
  recordRound,
  revealCard,
  startChallenge,
  toggleCorrect,
  type SignChallenge,
} from '../../domain/challenge/sign-challenge.model';
import { findTerm, type GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import { NORMAL_PROFILE, type RecognitionProfile } from '../../domain/recognition/recognition-profile.model';
import { evaluateSign, type SignEvaluation } from '../../domain/recognition/sign-evaluator.service';
import type { Haptics } from '../ports/haptics.port';
import type { CaptureProgressListener, CapturePerformance, SignCapture } from '../ports/sign-capture.port';
import { SIGNING_COUNTDOWN_SECONDS, SIGNING_WINDOW_MS } from './capture-requests.data';

export type PlayedRound = {
  challenge: SignChallenge;
  evaluations: SignEvaluation[];
  performance: CapturePerformance;
};

export type RoundObserver = (round: PlayedRound, term: GlossaryTerm) => void;

export class SignChallengeService {
  private state: SignChallenge | null = null;
  private profile: RecognitionProfile = NORMAL_PROFILE;

  constructor(
    private readonly capture: SignCapture,
    private readonly haptics: Haptics,
    private readonly terms: readonly GlossaryTerm[],
    private readonly random: () => number,
    private readonly onRoundPlayed?: RoundObserver,
    private readonly signingWindowMs = SIGNING_WINDOW_MS,
  ) {}

  get challenge(): SignChallenge {
    if (!this.state) throw new Error('The sign challenge has not started');
    return this.state;
  }

  start(
    playerNames: readonly string[],
    deckSize: number,
    cardSlugs: readonly string[] = this.terms.map((term) => term.slug),
    profile: RecognitionProfile = NORMAL_PROFILE,
  ): SignChallenge {
    this.profile = profile;
    this.state = startChallenge(cardSlugs, playerNames, deckSize, this.random);
    return this.state;
  }

  currentTerm(): GlossaryTerm | null {
    const slug = currentCard(this.challenge);
    return slug ? (findTerm(this.terms, slug) ?? null) : null;
  }

  revealCard(): SignChallenge {
    this.state = revealCard(this.challenge);
    return this.state;
  }

  async playRound(onProgress?: CaptureProgressListener): Promise<PlayedRound> {
    const term = this.currentTerm();
    if (!term || this.challenge.phase !== 'signing') throw new Error('No card is waiting for signs');
    const captured = await this.capture.captureRound(
      { playerCount: this.challenge.players.length, countdownSeconds: SIGNING_COUNTDOWN_SECONDS, durationMs: this.signingWindowMs },
      onProgress,
    );
    const evaluations = this.challenge.players.map((_, index) => evaluateSign(captured.players[index] ?? [], term, this.profile));
    this.state = recordRound(this.challenge, evaluations);
    this.giveFeedback(evaluations);
    const round = { challenge: this.state, evaluations, performance: captured.performance };
    this.onRoundPlayed?.(round, term);
    return round;
  }

  scoreWithoutCamera(): SignChallenge {
    this.state = recordRound(this.challenge, []);
    return this.state;
  }

  toggleCorrect(playerIndex: number): SignChallenge {
    this.state = toggleCorrect(this.challenge, playerIndex);
    return this.state;
  }

  nextCard(): SignChallenge {
    this.state = nextCard(this.challenge);
    return this.state;
  }

  private giveFeedback(evaluations: SignEvaluation[]): void {
    if (evaluations.some((evaluation) => evaluation.correct)) this.haptics.celebrate();
    else this.haptics.warn();
  }
}
