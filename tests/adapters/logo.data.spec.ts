import { describe, expect, it } from 'vitest';
import { LOGO } from '../../src/adapters/driving/web/shared/logo.data';
import { undeclaredPaints } from '../support/style-tokens.fixture';

describe('logo', () => {
  it('paints only with declared color tokens', () => {
    expect(undeclaredPaints(LOGO)).toEqual([]);
  });

  it('has the three named cards of the fan', () => {
    const classes = LOGO.nodes.map((node) => node.attributes.class);
    expect(classes).toEqual(expect.arrayContaining(['logo-card-left', 'logo-card-right', 'logo-card-front']));
  });
});
