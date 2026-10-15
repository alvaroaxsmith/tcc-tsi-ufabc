import { describe, expect, it } from 'vitest';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { evaluateSign, MAXIMUM_STARS } from '../../src/domain/recognition/sign-evaluator.service';
import { handFor, openHand } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, circlePath, recordFrames } from '../support/synthetic-sign.fixture';

const term = (slug: string) => findTerm(SCIENCE_DECK, slug)!;
const handshape = (id: number) => findHandshape(id)!;
const circle = circlePath(0.45, 0.62, 0.1);

function twoHandsCircling(id: number) {
  return recordFrames((progress) => {
    const dominant = circle(progress);
    return [
      handFor(handshape(id), { wrist: dominant, size: HAND_SIZE }),
      handFor(handshape(id), { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
    ];
  });
}

describe('evaluateSign', () => {
  it('gives three stars to a sign that matches handshape, location and movement', () => {
    const evaluation = evaluateSign(twoHandsCircling(73), term('sistema-solar'));
    expect(evaluation.stars).toBe(MAXIMUM_STARS);
    expect(evaluation.correct).toBe(true);
  });

  it('does not accept the right movement with the wrong handshape', () => {
    const evaluation = evaluateSign(twoHandsCircling(5), term('sistema-solar'));
    expect(evaluation.handshape).toBe(false);
    expect(evaluation.movement).toBe(true);
    expect(evaluation.correct).toBe(false);
  });

  it('accepts a sign made with the wrist on the chest', () => {
    const frames = recordFrames((progress) => [
      handFor(handshape(3), { wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE, rotationRadians: Math.sin(progress * 4 * Math.PI) * 0.6 }),
    ]);
    const evaluation = evaluateSign(frames, term('coracao'));
    expect(evaluation.location).toBe(true);
    expect(evaluation.movement).toBe(true);
    expect(evaluation.correct).toBe(true);
  });

  it('picks the variation that the player performed', () => {
    const evaluation = evaluateSign(twoHandsCircling(17), term('celula'));
    const variation = term('celula').variations[evaluation.variationIndex]!;
    expect(variation.dominantHandshapes).toContain(17);
    expect(evaluation.correct).toBe(true);
  });

  it('accepts a left-handed signer', () => {
    const frames = recordFrames((progress) => [
      handFor(handshape(73), { wrist: circle(progress), size: HAND_SIZE, side: 'Left' }),
      handFor(handshape(73), { wrist: { x: 0.3, y: 0.68 }, size: HAND_SIZE, side: 'Right' }),
    ]);
    expect(evaluateSign(frames, term('sistema-solar')).correct).toBe(true);
  });

  it('gives no stars when the camera saw no hands', () => {
    const evaluation = evaluateSign(recordFrames(() => []), term('calor'));
    expect(evaluation.stars).toBe(0);
    expect(evaluation.framesWithHands).toBe(0);
  });

  it('reports what it detected, for the lab screen', () => {
    const evaluation = evaluateSign(recordFrames((p) => [openHand({ wrist: circle(p), size: HAND_SIZE })]), term('calor'));
    expect(evaluation.detectedMovements).toContain('circular');
    expect(evaluation.detectedRegions).toContain('neutralSpace');
    expect(evaluation.framesWithHands).toBeGreaterThan(0);
  });
});
