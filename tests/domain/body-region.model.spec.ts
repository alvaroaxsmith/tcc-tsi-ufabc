import { describe, expect, it } from 'vitest';
import { regionsOf } from '../../src/domain/recognition/body-region.model';
import { openHand } from '../support/synthetic-hand.fixture';
import { FACE, HAND_SIZE } from '../support/synthetic-sign.fixture';

const handCenteredAt = (x: number, y: number) => openHand({ wrist: { x, y: y + HAND_SIZE * 0.9 }, size: HAND_SIZE });

describe('regionsOf', () => {
  it('detects a hand in front of the face as head', () => {
    expect([...regionsOf(handCenteredAt(0.5, 0.3), null, FACE)]).toEqual(['head']);
  });

  it('detects a hand just below the chin as neck', () => {
    expect([...regionsOf(handCenteredAt(0.5, 0.3 + 0.18 * 1.1), null, FACE)]).toEqual(['neck']);
  });

  it('treats a hand below the neck as both trunk and neutral space', () => {
    expect([...regionsOf(handCenteredAt(0.5, 0.65), null, FACE)].sort()).toEqual(['neutralSpace', 'trunk']);
  });

  it('treats a hand beside the head as neutral space', () => {
    expect([...regionsOf(handCenteredAt(0.8, 0.3), null, FACE)]).toEqual(['neutralSpace']);
  });

  it('adds hands and arms when both hands are close together', () => {
    const regions = regionsOf(handCenteredAt(0.5, 0.65), handCenteredAt(0.55, 0.66), FACE);
    expect(regions.has('hands')).toBe(true);
    expect(regions.has('arms')).toBe(true);
  });

  it('grants no body region when no face is visible', () => {
    expect([...regionsOf(handCenteredAt(0.5, 0.5), null, null)]).toEqual([]);
  });

  it('still detects both hands together when no face is visible', () => {
    expect(regionsOf(handCenteredAt(0.5, 0.5), handCenteredAt(0.55, 0.5), null).has('hands')).toBe(true);
  });
});
