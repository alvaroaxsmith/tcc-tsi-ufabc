import { describe, expect, it } from 'vitest';
import { UI_ICONS } from '../../src/adapters/driving/web/shared/ui-icons.data';
import { undeclaredPaints } from '../support/style-tokens.fixture';

describe('interface icons', () => {
  it('has every icon the screens use', () => {
    expect(Object.keys(UI_ICONS).sort()).toEqual(
      ['back', 'cameraOff', 'check', 'cross', 'decks', 'flame', 'lab', 'learn', 'online', 'play', 'trophy'].sort(),
    );
  });

  it.each(Object.entries(UI_ICONS))('paints the %s icon only with declared color tokens', (_, drawing) => {
    expect(undeclaredPaints(drawing)).toEqual([]);
  });
});
