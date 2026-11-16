import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/adapters/driving/web/shared/color-contrast.util';
import { CONTRAST_PAIRS } from '../../src/adapters/driving/web/shared/contrast-pairs.data';
import { declaredTokens } from '../support/style-tokens.fixture';

describe('contrast of the color tokens', () => {
  const tokens = declaredTokens();

  it.each(CONTRAST_PAIRS.map((pair) => [`${pair.foreground} on ${pair.background} (${pair.use})`, pair] as const))('%s', (_, pair) => {
    const foreground = tokens.get(pair.foreground);
    const background = tokens.get(pair.background);
    expect(foreground, pair.foreground).toBeDefined();
    expect(background, pair.background).toBeDefined();
    expect(contrastRatio(foreground!, background!)).toBeGreaterThanOrEqual(pair.minimum);
  });
});
