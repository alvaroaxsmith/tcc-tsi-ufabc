import { describe, expect, it } from 'vitest';
import { generateShortCode, normalizeShortCode } from '../../src/domain/shared/short-code.model';
import { seededRandom } from '../support/seeded-random.util';

describe('generateShortCode', () => {
  it('creates a code of the requested length without ambiguous characters', () => {
    expect(generateShortCode(8, seededRandom(1))).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
  });
});

describe('normalizeShortCode', () => {
  it('accepts lower case, spaces and dashes typed by people', () => {
    expect(normalizeShortCode('ab c-d', 4)).toBe('ABCD');
  });

  it('rejects ambiguous characters and the wrong length', () => {
    expect(normalizeShortCode('AB0D', 4)).toBeNull();
    expect(normalizeShortCode('ABCDE', 4)).toBeNull();
  });
});
