import { describe, expect, it } from 'vitest';
import { ALPHABET_DECK } from '../../src/domain/glossary/alphabet-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { evaluateSign } from '../../src/domain/recognition/sign-evaluator.service';
import { NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import { letterDescriptor, letterHand, letterSign, letterTerm } from '../support/letter-sign.fixture';
import { HAND_SIZE, linePath, recordFrames } from '../support/synthetic-sign.fixture';
import type { SyntheticHandOptions } from '../support/synthetic-hand.fixture';
import type { ThumbPosition } from '../../src/domain/recognition/hand.model';
import type { HandshapeDescriptor } from '../../src/domain/recognition/handshape.model';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VIDEO_SECONDS = 26.3;

const KNOWN_CONFUSIONS: readonly string[] = [
  'F→T',
  'G→L',
  'H→K',
  'H→R',
  'H→U',
  'I→J',
  'J→I',
  'K→H',
  'K→R',
  'K→U',
  'L→G',
  'N→H',
  'P→H',
  'R→H',
  'R→K',
  'R→U',
  'T→F',
  'U→H',
  'U→K',
  'U→R',
];

const CONFUSIONS_WITH_ANOTHER_ALLOWED_PALM: readonly string[] = ['H→N', 'H→P'];

describe('alphabet deck', () => {
  it('has the 26 letters in order with unique slugs', () => {
    expect(ALPHABET_DECK.map((term) => term.glyph)).toEqual(LETTERS);
    expect(new Set(ALPHABET_DECK.map((term) => term.slug)).size).toBe(LETTERS.length);
    ALPHABET_DECK.forEach((term) => {
      const [variation, ...others] = term.variations;
      expect(others).toEqual([]);
      expect(variation!.clip!.startSeconds).toBeGreaterThanOrEqual(0);
      expect(variation!.clip!.startSeconds).toBeLessThan(variation!.clip!.endSeconds);
      expect(variation!.clip!.endSeconds).toBeLessThanOrEqual(VIDEO_SECONDS);
      expect(variation!.dominantHandshapes).toHaveLength(1);
      expect(findHandshape(variation!.dominantHandshapes[0]!)).toBeDefined();
    });
  });

  it.each(LETTERS)('accepts the letter %s made as the rule describes', (letter) => {
    const evaluation = evaluateSign(letterSign(letter), letterTerm(letter), NORMAL_PROFILE);
    expect(evaluation).toMatchObject({ handshape: true, location: true, movement: true, correct: true, stars: 3 });
  });

  it('tells letters apart except for the known confusions', () => {
    const accepted = LETTERS.flatMap((made) =>
      LETTERS.filter((asked) => asked !== made && evaluateSign(letterSign(made), letterTerm(asked), NORMAL_PROFILE).handshape).map(
        (asked) => `${made}→${asked}`,
      ),
    );
    expect(accepted).toEqual(KNOWN_CONFUSIONS);
  });

  it('keeps the same confusions when a letter is made in any way its own rule allows', () => {
    const accepted = new Set<string>();
    LETTERS.forEach((made) => {
      allowedVariants(letterDescriptor(made)).forEach((variant) => {
        LETTERS.filter((asked) => asked !== made)
          .filter((asked) => evaluateSign(letterSign(made, variant), letterTerm(asked), NORMAL_PROFILE).handshape)
          .forEach((asked) => accepted.add(`${made}→${asked}`));
      });
    });
    expect([...accepted].sort()).toEqual([...KNOWN_CONFUSIONS, ...CONFUSIONS_WITH_ANOTHER_ALLOWED_PALM].sort());
  });
});

const DEGREE = Math.PI / 180;
const PALM_TILTS = { front: {}, back: { yawRadians: 180 * DEGREE }, side: { yawRadians: 90 * DEGREE } };

function allowedVariants(descriptor: HandshapeDescriptor): Partial<SyntheticHandOptions>[] {
  const thumbs: ThumbPosition[] =
    descriptor.thumb === 'any' ? ['extended', 'alongside', 'across', 'touching'] : descriptor.thumb === 'tucked' ? ['across', 'touching'] : [descriptor.thumb];
  const spreads: ('together' | 'apart')[] = descriptor.spread === 'any' ? ['together', 'apart'] : [descriptor.spread];
  const palms = descriptor.palm === undefined ? Object.values(PALM_TILTS) : [{}];
  return thumbs.flatMap((thumb) => spreads.flatMap((spread) => palms.map((tilt) => ({ thumb, spread, ...tilt }))));
}

describe('alphabet near misses', () => {
  const lettersWithExtendedFingers = LETTERS.filter((letter) => Object.values(letterDescriptor(letter).fingers).includes('extended'));

  it.each(lettersWithExtendedFingers)('rejects half-bent fingers for the letter %s', (letter) => {
    const descriptor = letterDescriptor(letter);
    const halfBent = Object.fromEntries(
      Object.entries(descriptor.fingers).map(([finger, target]) => [finger, target === 'extended' ? 'halfBent' : target === 'curved' ? 'curved' : 'closed']),
    );
    const frames = recordFrames(() => [letterHand(descriptor, { fingers: halfBent as never })]);
    expect(evaluateSign(frames, letterTerm(letter), NORMAL_PROFILE).handshape).toBe(false);
  });

  it('rejects a letter that only flashes by', () => {
    const travel = linePath(0.3, 0.65, 0.7, 0.65);
    const frames = recordFrames((progress, index) => [
      letterHand(letterDescriptor(index >= 12 && index <= 14 ? 'A' : 'B'), { wrist: travel(progress), size: HAND_SIZE }),
    ]);
    expect(evaluateSign(frames, letterTerm('A'), NORMAL_PROFILE).handshape).toBe(false);
  });

  it('does not grant the neutral space without a face', () => {
    expect(evaluateSign(letterSign('A', {}, null), letterTerm('A'), NORMAL_PROFILE).location).toBe(false);
  });

  it('rejects A made with the thumb across, which is S', () => {
    expect(evaluateSign(letterSign('S'), letterTerm('A'), NORMAL_PROFILE).handshape).toBe(false);
  });

  it('rejects W made with the palm toward the signer, which is M', () => {
    expect(evaluateSign(letterSign('W', { yawRadians: Math.PI }), letterTerm('W'), NORMAL_PROFILE).handshape).toBe(false);
  });

  it.each(['H', 'J', 'K', 'X', 'Z'])('ignores the movement of raising the hand into position for the letter %s', (letter) => {
    const descriptor = letterDescriptor(letter);
    const rise = linePath(0.5, 1.05, 0.5, 0.65);
    const frames = recordFrames((_, index) =>
      index < 10 ? [letterHand(letterDescriptor('B'), { wrist: rise(index / 9) })] : [letterHand(descriptor)],
    );
    expect(evaluateSign(frames, letterTerm(letter), NORMAL_PROFILE)).toMatchObject({ handshape: true, movement: false });
  });

  it('gives J only two stars when the little finger does not move', () => {
    const evaluation = evaluateSign(letterSign('I'), letterTerm('J'), NORMAL_PROFILE);
    expect(evaluation).toMatchObject({ handshape: true, location: true, movement: false, stars: 2, correct: true });
  });
});
