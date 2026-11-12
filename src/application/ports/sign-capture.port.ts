import type { PlayerFrame } from '../../domain/recognition/player-frame.model';

export type RoundCaptureRequest = {
  playerCount: number;
  countdownSeconds: number;
  durationMs: number;
};

export type CaptureProgress =
  | { stage: 'countdown'; secondsLeft: number }
  | { stage: 'signing'; fractionDone: number; secondsLeft: number };

export type CapturePerformance = {
  framesPerSecond: number;
  averageInferenceMs: number;
};

export type CapturedRound = {
  players: PlayerFrame[][];
  performance: CapturePerformance;
};

export type CaptureProgressListener = (progress: CaptureProgress) => void;

export type PlayerFrameListener = (frame: PlayerFrame) => void;

export interface SignCapture {
  captureRound(request: RoundCaptureRequest, onProgress?: CaptureProgressListener): Promise<CapturedRound>;
  watchPlayer(listener: PlayerFrameListener, onError: (error: unknown) => void): () => void;
}
