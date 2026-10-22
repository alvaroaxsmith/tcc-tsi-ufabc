import { describe, expect, it } from 'vitest';
import { shuffle } from '../../src/domain/shared/shuffle.util';
import { seededRandom } from '../support/seeded-random.util';

describe('shuffle', () => {
  const items = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('keeps every item in a new array without changing the original', () => {
    const shuffled = shuffle(items, seededRandom(1));
    expect(shuffled).not.toBe(items);
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  it('gives the same order for the same seed', () => {
    expect(shuffle(items, seededRandom(7))).toEqual(shuffle(items, seededRandom(7)));
  });
});
