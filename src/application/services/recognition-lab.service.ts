import type { GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import type { RecognitionProfile } from '../../domain/recognition/recognition-profile.model';
import { evaluateSign, type SignEvaluation } from '../../domain/recognition/sign-evaluator.service';
import type { CaptureProgressListener, CapturePerformance, SignCapture } from '../ports/sign-capture.port';
import { LAB_COUNTDOWN_SECONDS, SIGNING_WINDOW_MS } from './capture-requests.data';

export type LabAnalysis = { evaluation: SignEvaluation; performance: CapturePerformance };

const SOLO = 1;

export class RecognitionLabService {
  constructor(private readonly capture: SignCapture) {}

  async analyze(term: GlossaryTerm, profile: RecognitionProfile, onProgress?: CaptureProgressListener): Promise<LabAnalysis> {
    const captured = await this.capture.captureRound(
      { playerCount: SOLO, countdownSeconds: LAB_COUNTDOWN_SECONDS, durationMs: SIGNING_WINDOW_MS },
      onProgress,
    );
    return { evaluation: evaluateSign(captured.players[0] ?? [], term, profile), performance: captured.performance };
  }
}
