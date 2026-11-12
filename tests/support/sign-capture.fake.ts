import type { PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import type {
  CaptureProgressListener,
  CapturedRound,
  RoundCaptureRequest,
  PlayerFrameListener,
  SignCapture,
} from '../../src/application/ports/sign-capture.port';

export class SignCaptureFake implements SignCapture {
  readonly requests: RoundCaptureRequest[] = [];
  private readonly queue: PlayerFrame[][][] = [];
  private readonly watchers = new Set<PlayerFrameListener>();

  willCapture(...rounds: PlayerFrame[][][]): this {
    this.queue.push(...rounds);
    return this;
  }

  watchPlayer(listener: PlayerFrameListener): () => void {
    this.watchers.add(listener);
    return () => this.watchers.delete(listener);
  }

  emit(frame: PlayerFrame): void {
    this.watchers.forEach((listener) => listener(frame));
  }

  get watcherCount(): number {
    return this.watchers.size;
  }

  async captureRound(request: RoundCaptureRequest, onProgress?: CaptureProgressListener): Promise<CapturedRound> {
    this.requests.push(request);
    onProgress?.({ stage: 'signing', fractionDone: 1, secondsLeft: 0 });
    return { players: this.queue.shift() ?? [], performance: { framesPerSecond: 15, averageInferenceMs: 20 } };
  }
}
