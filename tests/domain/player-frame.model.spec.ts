import { describe, expect, it } from 'vitest';
import { assignToPlayers, type FaceBox } from '../../src/domain/recognition/player-frame.model';
import { openHand } from '../support/synthetic-hand.fixture';

const IMAGE_WIDTH = 1;
const face = (centerX: number, width = 0.12): FaceBox => ({ centerX, centerY: 0.3, width, height: 0.15 });
const handAt = (x: number) => openHand({ wrist: { x, y: 0.6 } });

describe('assignToPlayers', () => {
  it('orders players from the left of the mirrored screen, which is the right of the raw image', () => {
    const frames = assignToPlayers([face(0.25), face(0.75)], [], 2, IMAGE_WIDTH, 0);
    expect(frames.map((frame) => frame.face?.centerX)).toEqual([0.75, 0.25]);
  });

  it('gives each hand to the nearest face', () => {
    const left = handAt(0.2);
    const right = handAt(0.8);
    const frames = assignToPlayers([face(0.25), face(0.75)], [left, right], 2, IMAGE_WIDTH, 0);
    expect(frames[0]!.hands).toEqual([right]);
    expect(frames[1]!.hands).toEqual([left]);
  });

  it('keeps at most two hands per player', () => {
    const frames = assignToPlayers([face(0.5)], [handAt(0.4), handAt(0.5), handAt(0.6)], 1, IMAGE_WIDTH, 0);
    expect(frames[0]!.hands).toHaveLength(2);
  });

  it('ignores hands far from every face', () => {
    const frames = assignToPlayers([face(0.1, 0.05)], [handAt(0.9)], 1, IMAGE_WIDTH, 0);
    expect(frames[0]!.hands).toHaveLength(0);
  });

  it('gives every hand to a solo player when no face is visible', () => {
    const frames = assignToPlayers([], [handAt(0.5)], 1, IMAGE_WIDTH, 0);
    expect(frames[0]!.face).toBeNull();
    expect(frames[0]!.hands).toHaveLength(1);
  });

  it('seats a lone face by its screen position when someone is missing', () => {
    const frames = assignToPlayers([face(0.2)], [], 2, IMAGE_WIDTH, 0);
    expect(frames[0]!.face).toBeNull();
    expect(frames[1]!.face?.centerX).toBe(0.2);
  });

  it('keeps only the largest faces when bystanders appear', () => {
    const frames = assignToPlayers([face(0.2, 0.05), face(0.5, 0.15), face(0.8, 0.14)], [], 2, IMAGE_WIDTH, 0);
    expect(frames.map((frame) => frame.face?.centerX)).toEqual([0.8, 0.5]);
  });
});
