import type { PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import type {
  CaptureProgressListener,
  CapturedRound,
  RoundCaptureRequest,
  SignCapture,
} from '../../src/application/ports/sign-capture.port';

export class SignCaptureFake implements SignCapture {
  readonly requests: RoundCaptureRequest[] = [];
  private readonly queue: PlayerFrame[][][] = [];

  willCapture(...rounds: PlayerFrame[][][]): this {
    this.queue.push(...rounds);
    return this;
  }

  async captureRound(request: RoundCaptureRequest, onProgress?: CaptureProgressListener): Promise<CapturedRound> {
    this.requests.push(request);
    onProgress?.({ stage: 'signing', fractionDone: 1, secondsLeft: 0 });
    return { players: this.queue.shift() ?? [], performance: { framesPerSecond: 15, averageInferenceMs: 20 } };
  }
}
