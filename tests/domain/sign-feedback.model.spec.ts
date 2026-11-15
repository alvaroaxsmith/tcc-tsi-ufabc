import { describe, expect, it } from 'vitest';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import { explainSign, shapeFeedback } from '../../src/domain/recognition/sign-feedback.model';
import { describeHandPose } from '../../src/domain/recognition/hand.model';
import { evaluateSign } from '../../src/domain/recognition/sign-evaluator.service';
import { fist, handFor } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, backAndForthPath, briefVertebrateHold, circlePath, recordFrames, solarSystemSign } from '../support/synthetic-sign.fixture';
import type { PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import type { SyntheticHandOptions } from '../support/synthetic-hand.fixture';

const term = (slug: string) => findTerm(SCIENCE_DECK, slug)!;
const explain = (frames: PlayerFrame[], slug: string) => explainSign(evaluateSign(frames, term(slug), NORMAL_PROFILE), term(slug));

const heartWith = (overrides: Partial<SyntheticHandOptions>) =>
  recordFrames((progress) => [
    handFor(findHandshape(3)!, { wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE, rotationRadians: Math.sin(progress * 4 * Math.PI) * 0.6, ...overrides }),
  ]);

describe('explainSign', () => {
  it('has nothing to say about a correct sign', () => {
    expect(explain(solarSystemSign(), 'sistema-solar')).toEqual([]);
  });

  it('says when no hands were seen', () => {
    expect(explain(recordFrames(() => []), 'calor')).toEqual([{ kind: 'noHands' }]);
  });

  it('names the finger that is wrong', () => {
    const feedback = explain(heartWith({ fingers: { index: 'extended', middle: 'extended', ring: 'closed', pinky: 'extended' } }), 'coracao');
    expect(feedback).toContainEqual({ kind: 'finger', finger: 'ring', expected: 'extended', seen: 'closed' });
  });

  it('names a wrong thumb and wrong spread', () => {
    const feedback = explain(heartWith({ thumb: 'extended', spread: 'apart' }), 'coracao');
    expect(feedback).toContainEqual({ kind: 'thumb', expected: 'across', seen: 'extended' });
    expect(feedback).toContainEqual({ kind: 'spread', expected: 'together' });
  });

  it('asks to hold longer when the shape was right but brief', () => {
    const feedback = explain(briefVertebrateHold(), 'vertebrado');
    expect(feedback).toContainEqual({ kind: 'holdLonger' });
    expect(feedback.some((item) => item.kind === 'finger')).toBe(false);
  });

  it('explains a wrong location', () => {
    const frames = recordFrames((progress) => [handFor(findHandshape(43)!, { wrist: backAndForthPath(0.5, 0.65, 0.08, 2)(progress), size: HAND_SIZE })], null);
    expect(explain(frames, 'vertebrado')).toContainEqual({ kind: 'location', expected: ['neutralSpace'], seen: [] });
  });

  it('explains a wrong movement', () => {
    const frames = recordFrames(() => [handFor(findHandshape(43)!, { wrist: { x: 0.5, y: 0.65 }, size: HAND_SIZE })]);
    expect(explain(frames, 'vertebrado')).toContainEqual({ kind: 'movement', expected: ['linear', 'oscillation'], seen: ['still'] });
  });

  it('blames the other hand when the dominant hand is right in a two-handed sign', () => {
    const frames = recordFrames((progress) => [
      handFor(findHandshape(73)!, { wrist: circlePath(0.45, 0.62, 0.1)(progress), size: HAND_SIZE }),
      handFor(findHandshape(5)!, { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
    ]);
    const feedback = explain(frames, 'sistema-solar');
    expect(feedback).toContainEqual({ kind: 'otherHand' });
    expect(feedback).not.toContainEqual({ kind: 'holdLonger' });
  });

  it('does not report the movement as wrong when the expected movement was seen', () => {
    const frames = recordFrames((progress) => [
      handFor(findHandshape(5)!, { wrist: circlePath(0.45, 0.62, 0.1)(progress), size: HAND_SIZE }),
      handFor(findHandshape(5)!, { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
    ]);
    expect(explain(frames, 'sistema-solar').some((item) => item.kind === 'movement')).toBe(false);
  });

  it('describes the pose closest to the sign, not the hand entering the frame', () => {
    const ringClosed = heartWith({ fingers: { index: 'extended', middle: 'extended', ring: 'closed', pinky: 'extended' } });
    const frames = [{ ...ringClosed[0]!, hands: [fist({ wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE })] }, ...ringClosed.slice(1)];
    const feedback = explain(frames, 'coracao');
    expect(feedback).toContainEqual({ kind: 'finger', finger: 'ring', expected: 'extended', seen: 'closed' });
    expect(feedback.filter((item) => item.kind === 'finger').map((item) => item.kind === 'finger' && item.finger)).toEqual(['ring']);
  });
});

describe('shapeFeedback with a palm rule', () => {
  const DEGREE = Math.PI / 180;
  const facingCamera = { ...findHandshape(5)!, palm: 'front' as const };

  it('names the palm when it faces the wrong way', () => {
    const pose = describeHandPose(handFor(facingCamera, { side: 'Right', yawRadians: 180 * DEGREE }));
    expect(shapeFeedback(pose, facingCamera)).toEqual([{ kind: 'palm', expected: 'front', seen: 'back' }]);
  });

  it('says nothing about the palm when the rule does not name one', () => {
    const pose = describeHandPose(handFor(findHandshape(5)!, { side: 'Right', yawRadians: 180 * DEGREE }));
    expect(shapeFeedback(pose, findHandshape(5)!)).toEqual([]);
  });
});
