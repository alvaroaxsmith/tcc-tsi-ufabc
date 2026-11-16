import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/adapters/driving/web/shared/color-contrast.util';

describe('contrastRatio', () => {
  it('gives 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('gives 1 for a color on itself', () => {
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
  });

  it('is the same in both directions', () => {
    expect(contrastRatio('#5b3df5', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#5b3df5'), 10);
    expect(Math.round(contrastRatio('#5b3df5', '#ffffff') * 10) / 10).toBe(6.1);
  });
});
