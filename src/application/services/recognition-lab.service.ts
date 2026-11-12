import type { GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import type { PlayerFrame } from '../../domain/recognition/player-frame.model';
import { EASY_PROFILE, NORMAL_PROFILE, type RecognitionProfile } from '../../domain/recognition/recognition-profile.model';
import { evaluateSign, type SignEvaluation } from '../../domain/recognition/sign-evaluator.service';
import { explainSign, type SignFeedback } from '../../domain/recognition/sign-feedback.model';
import type { CaptureProgressListener, CapturePerformance, SignCapture } from '../ports/sign-capture.port';
import { LAB_ATTEMPT_MS, LAB_COUNTDOWN_SECONDS } from './capture-requests.data';

export type LabAnalysis = { easy: SignEvaluation; normal: SignEvaluation; performance: CapturePerformance };

export type LivePractice = { evaluation: SignEvaluation; feedback: SignFeedback[]; isCorrect: boolean };

const SOLO = 1;
export const PRACTICE_WINDOW_MS = 3000;
export const PRACTICE_UPDATE_INTERVAL_MS = 250;

const isFullyCorrect = ({ handshape, location, movement }: SignEvaluation): boolean => handshape && location && movement;

export class RecognitionLabService {
  constructor(
    private readonly capture: SignCapture,
    private readonly now: () => number,
  ) {}

  async analyze(term: GlossaryTerm, onProgress?: CaptureProgressListener): Promise<LabAnalysis> {
    const captured = await this.capture.captureRound(
      { playerCount: SOLO, countdownSeconds: LAB_COUNTDOWN_SECONDS, durationMs: LAB_ATTEMPT_MS },
      onProgress,
    );
    const frames = captured.players[0] ?? [];
    return {
      easy: evaluateSign(frames, term, EASY_PROFILE),
      normal: evaluateSign(frames, term, NORMAL_PROFILE),
      performance: captured.performance,
    };
  }

  practice(
    term: GlossaryTerm,
    profile: RecognitionProfile,
    onUpdate: (practice: LivePractice) => void,
    onError: (error: unknown) => void = () => {},
  ): () => void {
    let frames: PlayerFrame[] = [];
    let lastUpdateAt = -Infinity;
    return this.capture.watchPlayer((frame) => {
      frames = [...frames, frame].filter((kept) => kept.timestampMs >= frame.timestampMs - PRACTICE_WINDOW_MS);
      if (this.now() - lastUpdateAt < PRACTICE_UPDATE_INTERVAL_MS) return;
      lastUpdateAt = this.now();
      const evaluation = evaluateSign(frames, term, profile);
      onUpdate({ evaluation, feedback: explainSign(evaluation, term), isCorrect: isFullyCorrect(evaluation) });
    }, onError);
  }
}
