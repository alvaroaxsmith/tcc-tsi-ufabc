import { describe, expect, it } from 'vitest';
import { detectMovements } from '../../src/domain/recognition/movement.model';
import { fist, openHand } from '../support/synthetic-hand.fixture';
import {
  HAND_SIZE,
  backAndForthPath,
  circlePath,
  linePath,
  recordFrames,
  samplesOf,
} from '../support/synthetic-sign.fixture';

const handOn = (path: (progress: number) => { x: number; y: number }) => (progress: number) => [
  openHand({ wrist: path(progress), size: HAND_SIZE }),
];

const movementsOf = (path: (progress: number) => { x: number; y: number }) =>
  detectMovements(samplesOf(recordFrames(handOn(path))));

describe('detectMovements', () => {
  it('detects a hand that stays in place as still', () => {
    expect([...movementsOf(() => ({ x: 0.5, y: 0.6 }))]).toEqual(['still']);
  });

  it('detects a straight movement', () => {
    const movements = movementsOf(linePath(0.3, 0.6, 0.7, 0.6));
    expect(movements.has('linear')).toBe(true);
    expect(movements.has('circular')).toBe(false);
  });

  it('detects a circular movement', () => {
    const movements = movementsOf(circlePath(0.5, 0.6, 0.12));
    expect(movements.has('circular')).toBe(true);
    expect(movements.has('linear')).toBe(false);
  });

  it('detects a repeated back-and-forth movement', () => {
    const movements = movementsOf(backAndForthPath(0.5, 0.6, 0.08, 2));
    expect(movements.has('reversal')).toBe(true);
    expect(movements.has('oscillation')).toBe(true);
  });

  it('detects a single back-and-forth as a reversal only', () => {
    const movements = movementsOf(backAndForthPath(0.5, 0.6, 0.1, 0.5));
    expect(movements.has('reversal')).toBe(true);
    expect(movements.has('oscillation')).toBe(false);
  });

  it('detects hands coming together and touching', () => {
    const frames = recordFrames((progress) => [
      openHand({ wrist: { x: 0.3 + progress * 0.17, y: 0.6 }, size: HAND_SIZE }),
      openHand({ wrist: { x: 0.7 - progress * 0.17, y: 0.6 }, size: HAND_SIZE, side: 'Left' }),
    ]);
    const movements = detectMovements(samplesOf(frames));
    expect(movements.has('approach')).toBe(true);
    expect(movements.has('contact')).toBe(true);
  });

  it('detects hands moving apart', () => {
    const frames = recordFrames((progress) => [
      openHand({ wrist: { x: 0.45 - progress * 0.2, y: 0.6 }, size: HAND_SIZE }),
      openHand({ wrist: { x: 0.55 + progress * 0.2, y: 0.6 }, size: HAND_SIZE, side: 'Left' }),
    ]);
    expect(detectMovements(samplesOf(frames)).has('separation')).toBe(true);
  });

  it('detects a hand that opens', () => {
    const frames = recordFrames((progress) => [
      progress < 0.5 ? fist({ size: HAND_SIZE }) : openHand({ size: HAND_SIZE }),
    ]);
    expect(detectMovements(samplesOf(frames)).has('handShapeChange')).toBe(true);
  });

  it('detects a wrist that turns', () => {
    const frames = recordFrames((progress) => [openHand({ size: HAND_SIZE, rotationRadians: progress * 1.5 })]);
    expect(detectMovements(samplesOf(frames)).has('wristRotation')).toBe(true);
  });

  it('returns nothing for too few frames', () => {
    expect(detectMovements(samplesOf(recordFrames(handOn(() => ({ x: 0.5, y: 0.6 })), null, 3))).size).toBe(0);
  });
});
