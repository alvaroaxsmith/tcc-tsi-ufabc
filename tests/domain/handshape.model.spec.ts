import { describe, expect, it } from 'vitest';
import { describeHandPose } from '../../src/domain/recognition/hand.model';
import { HANDSHAPE_CATALOG, findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { handshapeScore, matchesHandshape } from '../../src/domain/recognition/handshape.model';
import { fist, halfBentHand, handFor, openHand } from '../support/synthetic-hand.fixture';

const handshape = (id: number) => findHandshape(id)!;

describe('handshape catalog', () => {
  it.each(HANDSHAPE_CATALOG.map((descriptor) => [descriptor.id, descriptor] as const))(
    'recognizes a hand built as handshape %i',
    (_id, descriptor) => {
      expect(matchesHandshape(describeHandPose(handFor(descriptor)), descriptor)).toBe(true);
    },
  );

  it('has a short description for every handshape', () => {
    HANDSHAPE_CATALOG.forEach((descriptor) => expect(descriptor.description.length).toBeGreaterThan(5));
  });
});

describe('matchesHandshape', () => {
  it('rejects a fist for the open hand with spread fingers', () => {
    expect(matchesHandshape(describeHandPose(fist()), handshape(5))).toBe(false);
  });

  it('rejects an open hand for the fist', () => {
    expect(matchesHandshape(describeHandPose(openHand()), handshape(39))).toBe(false);
  });

  it('rejects the V hand for the single raised index', () => {
    expect(matchesHandshape(describeHandPose(handFor(handshape(17))), handshape(45))).toBe(false);
  });

  it('rejects three raised fingers for the V hand', () => {
    expect(matchesHandshape(describeHandPose(handFor(handshape(78))), handshape(17))).toBe(false);
  });
});

describe('ambiguous fingers', () => {
  it.each([1, 2, 3, 5, 11, 39])('half-bent fingers do not pass as handshape %i', (id) => {
    expect(matchesHandshape(describeHandPose(halfBentHand()), handshape(id))).toBe(false);
  });
});

describe('handshapeScore', () => {
  it('is 1 for a perfect match and lower for a different shape', () => {
    const pose = describeHandPose(openHand());
    expect(handshapeScore(pose, handshape(5))).toBe(1);
    expect(handshapeScore(pose, handshape(39))).toBeLessThan(0.5);
  });
});

describe('palm in a handshape rule', () => {
  const DEGREE = Math.PI / 180;
  const facingCamera = { ...handshape(5), palm: 'front' as const };

  it('accepts the shape with the palm the rule names', () => {
    expect(matchesHandshape(describeHandPose(handFor(facingCamera, { side: 'Left' })), facingCamera)).toBe(true);
  });

  it('rejects a shape with the wrong palm even when every finger is right', () => {
    const backOfHand = describeHandPose(handFor(facingCamera, { side: 'Left', yawRadians: 180 * DEGREE }));
    expect(handshapeScore(backOfHand, facingCamera)).toBe(0);
  });

  it('ignores the palm when the rule does not name one', () => {
    const backOfHand = describeHandPose(handFor(handshape(5), { side: 'Left', yawRadians: 180 * DEGREE }));
    expect(matchesHandshape(backOfHand, handshape(5))).toBe(true);
  });
});
