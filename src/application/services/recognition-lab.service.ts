import type { GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import { EASY_PROFILE, NORMAL_PROFILE } from '../../domain/recognition/recognition-profile.model';
import { evaluateSign, type SignEvaluation } from '../../domain/recognition/sign-evaluator.service';
import type { CaptureProgressListener, CapturePerformance, SignCapture } from '../ports/sign-capture.port';
import { LAB_ATTEMPT_MS, LAB_COUNTDOWN_SECONDS } from './capture-requests.data';

export type LabAnalysis = { easy: SignEvaluation; normal: SignEvaluation; performance: CapturePerformance };

const SOLO = 1;

export class RecognitionLabService {
  constructor(private readonly capture: SignCapture) {}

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
}
