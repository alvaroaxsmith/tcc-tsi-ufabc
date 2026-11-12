import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import type { DetectedHand } from '../../src/domain/recognition/hand.model';
import type { MovementSample } from '../../src/domain/recognition/movement.model';
import type { FaceBox, PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import { handFor, openHand } from './synthetic-hand.fixture';

export const FACE: FaceBox = { centerX: 0.5, centerY: 0.3, width: 0.15, height: 0.18 };
export const HAND_SIZE = 0.08;
export const FRAME_COUNT = 30;
export const FRAME_INTERVAL_MS = 66;

export type HandAt = (progress: number, frameIndex: number) => DetectedHand[];

export function recordFrames(
  handsAt: HandAt,
  face: FaceBox | null = FACE,
  frameCount = FRAME_COUNT,
  intervalMs = FRAME_INTERVAL_MS,
): PlayerFrame[] {
  return Array.from({ length: frameCount }, (_, i) => ({
    timestampMs: i * intervalMs,
    face,
    hands: handsAt(i / (frameCount - 1), i),
  }));
}

export function samplesOf(frames: PlayerFrame[]): MovementSample[] {
  return frames
    .filter((frame) => frame.hands.length > 0)
    .map((frame) => ({ timestampMs: frame.timestampMs, dominant: frame.hands[0]!, base: frame.hands[1] ?? null, face: frame.face }));
}

export const circlePath = (centerX: number, centerY: number, radius: number) => (progress: number) => ({
  x: centerX + Math.cos(progress * 2 * Math.PI) * radius,
  y: centerY + Math.sin(progress * 2 * Math.PI) * radius,
});

export const linePath = (fromX: number, fromY: number, toX: number, toY: number) => (progress: number) => ({
  x: fromX + (toX - fromX) * progress,
  y: fromY + (toY - fromY) * progress,
});

export const backAndForthPath = (centerX: number, centerY: number, amplitude: number, cycles: number) => (progress: number) => ({
  x: centerX + Math.sin(progress * cycles * 2 * Math.PI) * amplitude,
  y: centerY,
});

export const durationFrames = (durationMs: number, intervalMs = FRAME_INTERVAL_MS): number => Math.round(durationMs / intervalMs) + 1;

export const solarSystemSign = (): PlayerFrame[] =>
  recordFrames((progress) => [
    handFor(findHandshape(73)!, { wrist: circlePath(0.45, 0.62, 0.1)(progress), size: HAND_SIZE }),
    handFor(findHandshape(73)!, { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
  ]);

export const briefVertebrateHold = (): PlayerFrame[] =>
  recordFrames((progress, index) => {
    const wrist = backAndForthPath(0.5, 0.65, 0.08, 2)(progress);
    return [index >= 10 && index <= 14 ? handFor(findHandshape(43)!, { wrist, size: HAND_SIZE }) : openHand({ wrist, size: HAND_SIZE })];
  });
