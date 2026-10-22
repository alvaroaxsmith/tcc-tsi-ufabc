import { describe, expect, it } from 'vitest';
import { buildReceptionTest, RECEPTION_OPTION_COUNT } from '../../src/domain/research/reception-test.model';
import { seededRandom } from '../support/seeded-random.util';

const SLUGS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];

describe('buildReceptionTest', () => {
  const test = buildReceptionTest(SLUGS, seededRandom(4));

  it('asks about every term once in a shuffled order', () => {
    expect(test.map((question) => question.slug).sort()).toEqual(SLUGS);
    expect(test.map((question) => question.slug)).not.toEqual(SLUGS);
  });

  it('offers four distinct options including the right one', () => {
    for (const question of test) {
      expect(question.options).toHaveLength(RECEPTION_OPTION_COUNT);
      expect(new Set(question.options).size).toBe(RECEPTION_OPTION_COUNT);
      expect(question.options).toContain(question.slug);
    }
  });

  it('draws the wrong options from the deck', () => {
    expect(test.flatMap((question) => question.options).every((option) => SLUGS.includes(option))).toBe(true);
  });

  it('places the right option in different positions', () => {
    const positions = new Set(test.map((question) => question.options.indexOf(question.slug)));
    expect(positions.size).toBeGreaterThanOrEqual(2);
  });
});
