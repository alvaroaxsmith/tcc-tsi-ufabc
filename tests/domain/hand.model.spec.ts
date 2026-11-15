import { describe, expect, it } from 'vitest';
import { describeHandPose, meanExtension, palmOrientationRadians, palmSize, type PalmOrientation } from '../../src/domain/recognition/hand.model';
import { RECORDED_LETTERS, recordedHand } from '../support/recorded-hands.fixture';
import type { DetectedHand } from '../../src/domain/recognition/hand.model';
import { fist, openHand, syntheticHand } from '../support/synthetic-hand.fixture';

describe('describeHandPose', () => {
  it('reads every finger of an open hand as extended', () => {
    const pose = describeHandPose(openHand());
    Object.values(pose.extension).forEach((extension) => expect(extension).toBeGreaterThan(0.65));
  });

  it('reads every finger of a fist as closed', () => {
    const pose = describeHandPose(fist());
    Object.values(pose.extension).forEach((extension) => expect(extension).toBeLessThan(0.35));
  });

  it('reads curved fingers between extended and closed', () => {
    const pose = describeHandPose(
      syntheticHand({ fingers: { index: 'curved', middle: 'curved', ring: 'curved', pinky: 'curved' }, thumb: 'extended', spread: 'together' }),
    );
    Object.values(pose.extension).forEach((extension) => {
      expect(extension).toBeGreaterThan(0.25);
      expect(extension).toBeLessThan(0.75);
    });
  });

  it.each(['extended', 'alongside', 'across', 'touching'] as const)('recognizes the thumb %s', (thumb) => {
    const hand = syntheticHand({ fingers: { index: 'curved', middle: 'curved', ring: 'curved', pinky: 'curved' }, thumb, spread: 'together' });
    expect(describeHandPose(hand).thumb).toBe(thumb);
  });

  it('tells spread fingers from fingers held together', () => {
    const apart = describeHandPose(openHand({ spread: 'apart' })).spreadFromIndex.pinky;
    const together = describeHandPose(openHand({ spread: 'together' })).spreadFromIndex.pinky;
    expect(apart).toBeGreaterThan(together);
  });

  it('does not depend on hand size or position', () => {
    const small = describeHandPose(openHand({ size: 0.05, wrist: { x: 0.2, y: 0.3 } }));
    const large = describeHandPose(openHand({ size: 0.2, wrist: { x: 0.7, y: 0.8 } }));
    expect(small.extension.index).toBeCloseTo(large.extension.index, 6);
    expect(small.thumb).toBe(large.thumb);
  });
});

describe('world points', () => {
  it('reads the handshape from the metric world points when the detector provides them', () => {
    const hand = { ...fist(), worldPoints: openHand().points };
    expect(describeHandPose(hand).extension.index).toBeGreaterThan(0.65);
  });
});

describe('meanExtension', () => {
  it('is high for an open hand and low for a fist', () => {
    expect(meanExtension(describeHandPose(openHand()))).toBeGreaterThan(0.8);
    expect(meanExtension(describeHandPose(fist()))).toBeLessThan(0.2);
  });
});

describe('palmSize and palmOrientationRadians', () => {
  it('measure the hand from wrist to the middle finger base', () => {
    expect(palmSize(openHand({ size: 0.1 }))).toBeCloseTo(0.1);
  });

  it('follows the rotation of the hand', () => {
    const upright = palmOrientationRadians(openHand());
    const rotated = palmOrientationRadians(openHand({ rotationRadians: Math.PI / 2 }));
    expect(Math.abs(rotated - upright)).toBeCloseTo(Math.PI / 2);
  });
});

describe('palm orientation', () => {
  const DEGREE = Math.PI / 180;
  const palmOf = (hand: DetectedHand) => describeHandPose(hand).palm;
  const rightLabeled = (overrides = {}) => openHand({ side: 'Right', spread: 'together', ...overrides });

  it('sees the palm facing the camera', () => {
    expect(palmOf(rightLabeled())).toBe('front');
  });

  it('sees the same palm for a hand labeled Left when it is mirrored', () => {
    const hand = rightLabeled();
    const wristX = hand.points[0]!.x;
    const mirrored: DetectedHand = { side: 'Left', points: hand.points.map((p) => ({ ...p, x: 2 * wristX - p.x })) };
    expect(palmOf(mirrored)).toBe('front');
  });

  it('sees the back of the hand', () => {
    expect(palmOf(rightLabeled({ yawRadians: 180 * DEGREE }))).toBe('back');
  });

  it('sees the palm facing up and down', () => {
    expect(palmOf(rightLabeled({ pitchRadians: -90 * DEGREE }))).toBe('up');
    expect(palmOf(rightLabeled({ pitchRadians: 90 * DEGREE }))).toBe('down');
  });

  it('sees the palm facing sideways', () => {
    expect(palmOf(rightLabeled({ yawRadians: 90 * DEGREE }))).toBe('side');
  });

  it('decides with the image points even when the detector provides world points', () => {
    const hand = { ...rightLabeled(), worldPoints: rightLabeled({ pitchRadians: -90 * DEGREE }).points };
    expect(palmOf(hand)).toBe('front');
  });

  it('uses the image points when there are no world points', () => {
    const hand = rightLabeled();
    expect(hand.worldPoints).toBeUndefined();
    expect(palmOf(hand)).toBe('front');
  });
});

describe('palm orientation of real hands', () => {
  const EXPECTED_PALMS: Record<string, PalmOrientation> = { A: 'front', B: 'front', W: 'front', C: 'side', M: 'back', Q: 'back' };

  it.each(RECORDED_LETTERS)('sees the palm of the letter %s from the alphabet video as the signer made it', (letter) => {
    expect(describeHandPose(recordedHand(letter)).palm).toBe(EXPECTED_PALMS[letter]);
  });
});
