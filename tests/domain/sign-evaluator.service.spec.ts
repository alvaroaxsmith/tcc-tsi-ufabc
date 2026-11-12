import { describe, expect, it } from 'vitest';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { evaluateSign, handUseOf, MAXIMUM_STARS } from '../../src/domain/recognition/sign-evaluator.service';
import { EASY_PROFILE, NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import { halfBentHand, handFor, openHand } from '../support/synthetic-hand.fixture';
import { letterSign, letterTerm } from '../support/letter-sign.fixture';
import { HAND_SIZE, backAndForthPath, briefVertebrateHold, circlePath, durationFrames, recordFrames } from '../support/synthetic-sign.fixture';

const term = (slug: string) => findTerm(SCIENCE_DECK, slug)!;
const handshape = (id: number) => findHandshape(id)!;
const circle = circlePath(0.45, 0.62, 0.1);
const RESTING = { x: 0.45, y: 1.05 };

function twoHandsCircling(id: number) {
  return recordFrames((progress) => [
    handFor(handshape(id), { wrist: circle(progress), size: HAND_SIZE }),
    handFor(handshape(id), { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
  ]);
}

const heartSign = () =>
  recordFrames((progress) => [
    handFor(handshape(3), { wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE, rotationRadians: Math.sin(progress * 4 * Math.PI) * 0.6 }),
  ]);

const vertebrateSign = () =>
  recordFrames((progress) => [handFor(handshape(43), { wrist: backAndForthPath(0.5, 0.65, 0.08, 2)(progress), size: HAND_SIZE })]);

describe('handUseOf', () => {
  it('tells one-handed, symmetric and asymmetric signs apart from the glossary data', () => {
    expect(handUseOf({ youTubeId: '', source: null, dominantHandshapes: [3], baseHandshapes: [], movementIds: [], locationIds: [] })).toBe('oneHanded');
    expect(handUseOf({ youTubeId: '', source: null, dominantHandshapes: [73], baseHandshapes: [73], movementIds: [], locationIds: [] })).toBe('symmetric');
    expect(handUseOf({ youTubeId: '', source: null, dominantHandshapes: [78], baseHandshapes: [12], movementIds: [], locationIds: [] })).toBe('asymmetric');
  });
});

describe('evaluateSign accepts well-formed signs', () => {
  it('gives three stars to a sign that matches handshape, location and movement', () => {
    const evaluation = evaluateSign(twoHandsCircling(73), term('sistema-solar'));
    expect(evaluation.stars).toBe(MAXIMUM_STARS);
    expect(evaluation.correct).toBe(true);
  });

  it('accepts a sign made with the wrist on the chest', () => {
    const evaluation = evaluateSign(heartSign(), term('coracao'));
    expect(evaluation.location).toBe(true);
    expect(evaluation.movement).toBe(true);
    expect(evaluation.correct).toBe(true);
  });

  it('accepts a one-handed sign with a repeated movement', () => {
    expect(evaluateSign(vertebrateSign(), term('vertebrado')).correct).toBe(true);
  });

  it('picks the variation that the player performed', () => {
    const evaluation = evaluateSign(twoHandsCircling(17), term('celula'));
    expect(term('celula').variations[evaluation.variationIndex]!.dominantHandshapes).toContain(17);
    expect(evaluation.correct).toBe(true);
  });

  it('accepts a left-handed signer', () => {
    const frames = recordFrames((progress) => [
      handFor(handshape(73), { wrist: circle(progress), size: HAND_SIZE, side: 'Left' }),
      handFor(handshape(73), { wrist: { x: 0.3, y: 0.68 }, size: HAND_SIZE, side: 'Right' }),
    ]);
    expect(evaluateSign(frames, term('sistema-solar')).correct).toBe(true);
  });

  it('reports how long the handshape was held, for the lab screen', () => {
    expect(evaluateSign(heartSign(), term('coracao')).postureHeldMs).toBeGreaterThan(1000);
  });
});

describe('evaluateSign rejects near misses', () => {
  it('rejects the right movement with the wrong handshape', () => {
    const evaluation = evaluateSign(twoHandsCircling(5), term('sistema-solar'));
    expect(evaluation.handshape).toBe(false);
    expect(evaluation.correct).toBe(false);
  });

  it('rejects sloppy half-bent fingers for a handshape with extended fingers', () => {
    const frames = recordFrames((progress) => [
      halfBentHand({ wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE, rotationRadians: Math.sin(progress * 4 * Math.PI) * 0.6 }),
    ]);
    expect(evaluateSign(frames, term('coracao')).handshape).toBe(false);
  });

  it('rejects a two-handed sign made with only one hand', () => {
    const frames = recordFrames((progress) => [handFor(handshape(73), { wrist: circle(progress), size: HAND_SIZE })]);
    const evaluation = evaluateSign(frames, term('sistema-solar'));
    expect(evaluation.handshape).toBe(false);
    expect(evaluation.correct).toBe(false);
  });

  it('ignores the movement of raising the hand into position', () => {
    const frames = recordFrames((progress) => {
      const rising = progress < 0.5;
      const wrist = rising ? { x: 0.5, y: RESTING.y - (RESTING.y - 0.65) * (progress / 0.5) } : { x: 0.5, y: 0.65 };
      return [rising ? openHand({ wrist, size: HAND_SIZE }) : handFor(handshape(43), { wrist, size: HAND_SIZE })];
    });
    const evaluation = evaluateSign(frames, term('vertebrado'));
    expect(evaluation.handshape).toBe(true);
    expect(evaluation.movement).toBe(false);
  });

  it('rejects a handshape that only flashes by while the hand travels', () => {
    const frames = recordFrames((progress, index) => {
      const wrist = { x: 0.3 + progress * 0.4, y: 0.65 };
      return [index === 10 || index === 11 ? handFor(handshape(43), { wrist, size: HAND_SIZE }) : openHand({ wrist, size: HAND_SIZE })];
    });
    expect(evaluateSign(frames, term('vertebrado')).handshape).toBe(false);
  });

  it('does not grant the location when no face is visible', () => {
    const frames = recordFrames((progress) => [handFor(handshape(43), { wrist: backAndForthPath(0.5, 0.65, 0.08, 2)(progress), size: HAND_SIZE })], null);
    expect(evaluateSign(frames, term('vertebrado')).location).toBe(false);
  });

  it('gives no stars when the camera saw no hands', () => {
    const evaluation = evaluateSign(recordFrames(() => []), term('calor'));
    expect(evaluation.stars).toBe(0);
    expect(evaluation.framesWithHands).toBe(0);
  });
});

describe('evaluateSign measures time, not frames', () => {
  const heldFor = (durationMs: number, intervalMs: number) =>
    recordFrames(
      (_, index) => [
        index * intervalMs < durationMs
          ? handFor(handshape(3), { wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE })
          : openHand({ wrist: { x: 0.5, y: 0.7 }, size: HAND_SIZE }),
      ],
      undefined,
      durationFrames(1500, intervalMs),
      intervalMs,
    );

  it.each([16, 66])('rejects a handshape held for only 250 ms at a frame every %i ms', (intervalMs) => {
    expect(evaluateSign(heldFor(250, intervalMs), term('coracao')).handshape).toBe(false);
  });

  it.each([16, 66])('accepts a handshape held for 700 ms at a frame every %i ms', (intervalMs) => {
    expect(evaluateSign(heldFor(700, intervalMs), term('coracao')).handshape).toBe(true);
  });
});

describe('evaluateSign on the easy profile', () => {
  const heartWithLooseThumbAndSpread = () =>
    recordFrames((progress) => [
      handFor(handshape(3), {
        wrist: { x: 0.5, y: 0.7 },
        size: HAND_SIZE,
        thumb: 'alongside',
        spread: 'apart',
        rotationRadians: Math.sin(progress * 4 * Math.PI) * 0.6,
      }),
    ]);

  it('accepts on Easy a handshape held for 300 ms that Normal refuses', () => {
    expect(evaluateSign(briefVertebrateHold(), term('vertebrado'), EASY_PROFILE).handshape).toBe(true);
    expect(evaluateSign(briefVertebrateHold(), term('vertebrado'), NORMAL_PROFILE).handshape).toBe(false);
  });

  it('accepts on Easy a handshape at 80% similarity that Normal refuses', () => {
    expect(evaluateSign(heartWithLooseThumbAndSpread(), term('coracao'), EASY_PROFILE).handshape).toBe(true);
    expect(evaluateSign(heartWithLooseThumbAndSpread(), term('coracao'), NORMAL_PROFILE).handshape).toBe(false);
  });

  it('still requires the handshape on Easy', () => {
    const evaluation = evaluateSign(twoHandsCircling(5), term('sistema-solar'), EASY_PROFILE);
    expect(evaluation.handshape).toBe(false);
    expect(evaluation.correct).toBe(false);
  });

  it('uses the normal profile when none is given', () => {
    expect(evaluateSign(briefVertebrateHold(), term('vertebrado')).handshape).toBe(false);
  });
});

describe('evaluateSign with a required thumb', () => {
  const letterA = {
    slug: 'letra-a',
    word: 'Letra A',
    variations: [{ youTubeId: 'x', source: null, dominantHandshapes: [1001], baseHandshapes: [], movementIds: [17], locationIds: [1] }],
  };

  it('keeps a held letter through one frame with the wrong thumb', () => {
    const frames = recordFrames(
      (_, index) => [
        handFor(handshape(1001), { wrist: { x: 0.5, y: 0.65 }, size: HAND_SIZE, side: 'Left', thumb: index === 5 ? 'across' : 'alongside' }),
      ],
      undefined,
      durationFrames(900),
    );
    expect(evaluateSign(frames, letterA as never, NORMAL_PROFILE).handshape).toBe(true);
  });
});

describe('evaluateSign hand similarity', () => {
  it('reports the hand similarity even when only the palm is wrong', () => {
    const evaluation = evaluateSign(letterSign('W', { yawRadians: Math.PI }), letterTerm('W'), NORMAL_PROFILE);
    expect(evaluation.handshape).toBe(false);
    expect(evaluation.bestHandshapeScore).toBe(0);
    expect(evaluation.closestSimilarity).toBeGreaterThan(0.9);
  });

  it('reports no similarity without hands', () => {
    expect(evaluateSign([], letterTerm('W')).closestSimilarity).toBe(0);
  });
});
