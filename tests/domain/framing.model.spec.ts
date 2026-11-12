import { describe, expect, it } from 'vitest';
import {
  framingAdvice,
  INITIAL_STABILITY,
  slotCentersX,
  stabilize,
  type FramingObservation,
} from '../../src/domain/recognition/framing.model';
import type { FaceBox } from '../../src/domain/recognition/player-frame.model';

const ASPECT = 4 / 3;
const faceAt = (fractionX: number, centerY = 0.3, height = 0.18): FaceBox => ({
  centerX: fractionX * ASPECT,
  centerY,
  width: height * 0.75,
  height,
});
const preview = (faces: FaceBox[]): FramingObservation => ({ faces, aspectRatio: ASPECT, handsInView: null });

describe('framingAdvice', () => {
  it('asks to face the camera when no face is seen', () => {
    expect(framingAdvice(preview([]), 1)).toBe('noFace');
  });

  it('asks to come closer when the face is small', () => {
    expect(framingAdvice(preview([faceAt(0.5, 0.3, 0.06)]), 1)).toBe('moveCloser');
  });

  it('asks to step back when the face is large', () => {
    expect(framingAdvice(preview([faceAt(0.5, 0.35, 0.4)]), 1)).toBe('moveBack');
  });

  it('asks to center a face far from its slot', () => {
    expect(framingAdvice(preview([faceAt(0.85)]), 1)).toBe('centerFace');
    expect(framingAdvice(preview([faceAt(0.5, 0.7)]), 1)).toBe('centerFace');
  });

  it('asks to show the hands while recording without hands', () => {
    expect(framingAdvice({ ...preview([faceAt(0.5)]), handsInView: 0 }, 1)).toBe('showHands');
  });

  it('ignores hands in the preview', () => {
    expect(framingAdvice(preview([faceAt(0.5)]), 1)).toBe('good');
  });

  it('is good for a well framed player who shows the hands', () => {
    expect(framingAdvice({ ...preview([faceAt(0.5)]), handsInView: 1 }, 1)).toBe('good');
  });

  it('places players symmetrically', () => {
    expect(slotCentersX(1)).toEqual([0.5]);
    expect(slotCentersX(2)).toEqual([0.25, 0.75]);
    expect(slotCentersX(4)).toEqual([0.125, 0.375, 0.625, 0.875]);
  });

  it('uses only the faces it sees when a player is missing', () => {
    expect(framingAdvice(preview([faceAt(0.25)]), 2)).toBe('good');
  });

  it('ignores small faces of people who are not playing', () => {
    expect(framingAdvice(preview([faceAt(0.5), faceAt(0.9, 0.3, 0.05)]), 1)).toBe('good');
  });

  it('puts the most urgent advice first', () => {
    expect(framingAdvice(preview([faceAt(0.25, 0.3, 0.06), faceAt(0.75, 0.35, 0.4)]), 2)).toBe('moveBack');
  });
});

describe('stabilize', () => {
  it('changes the advice only after it holds for 750 ms', () => {
    let state = stabilize(INITIAL_STABILITY, 'moveCloser', 0);
    state = stabilize(state, 'moveCloser', 500);
    expect(state.shown).toBe('good');
    state = stabilize(state, 'moveCloser', 750);
    expect(state.shown).toBe('moveCloser');
  });

  it('does not change on fast readings that last less than 750 ms', () => {
    let state = INITIAL_STABILITY;
    for (let time = 0; time <= 264; time += 66) state = stabilize(state, 'showHands', time);
    expect(state.shown).toBe('good');
  });

  it('starts timing again when the reading changes', () => {
    let state = stabilize(INITIAL_STABILITY, 'moveCloser', 0);
    state = stabilize(state, 'moveBack', 600);
    state = stabilize(state, 'moveCloser', 700);
    state = stabilize(state, 'moveCloser', 1200);
    expect(state.shown).toBe('good');
  });
});
