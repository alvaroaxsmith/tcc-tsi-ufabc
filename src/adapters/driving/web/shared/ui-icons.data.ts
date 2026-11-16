import { circle, group, line, path, rect, token, type Drawing } from './svg-shapes.util';

export type UiIcon = 'online' | 'play' | 'learn' | 'lab' | 'decks' | 'trophy' | 'flame' | 'cameraOff' | 'check' | 'cross' | 'back';

const VIEW_BOX = '0 0 48 48';
const icon = (...nodes: Drawing['nodes']): Drawing => ({ viewBox: VIEW_BOX, nodes });

export const UI_ICONS: Readonly<Record<UiIcon, Drawing>> = {
  online: icon(
    rect(5, 12, 16, 28, 4, token('sky')),
    rect(27, 12, 16, 28, 4, token('sun')),
    rect(10, 34, 6, 2.5, 1.25, token('surface')),
    rect(32, 34, 6, 2.5, 1.25, token('surface')),
    line('M17 7 q7 -5 14 0', token('teal'), 3.5),
    line('M21 22 h6', token('teal'), 3.5),
  ),
  play: icon(
    rect(11, 5, 26, 38, 6, token('primary')),
    rect(14, 8, 20, 32, 4, token('primary-soft')),
    path('M24 13 l3.2 6.4 7 1 -5 4.9 1.2 7 -6.4 -3.4 -6.4 3.4 1.2 -7 -5 -4.9 7 -1z', token('sun')),
  ),
  learn: icon(
    path('M4 11 q10 -4 20 2 v27 q-10 -5 -20 -1z', token('lilac')),
    path('M44 11 q-10 -4 -20 2 v27 q10 -5 20 -1z', token('primary')),
    line('M30 20 h8 M30 26 h8', token('primary-soft'), 2.5),
  ),
  lab: icon(
    rect(19, 4, 10, 4, 2, token('teal-deep')),
    path('M20 8 h8 v11 l11 18 q3 6 -4 6 h-22 q-7 0 -4 -6 l11 -18z', token('teal-soft')),
    path('M13 32 h22 l4 5 q3 6 -4 6 h-22 q-7 0 -4 -6z', token('teal')),
    circle(21, 36, 2.2, token('surface')),
    circle(28, 33, 1.6, token('surface')),
  ),
  decks: icon(
    rect(13, 4, 24, 32, 5, token('teal'), { transform: 'rotate(-10 25 20)' }),
    rect(11, 10, 26, 34, 5, token('primary')),
    line('M16 30 h16', token('primary-soft'), 3),
    circle(27, 30, 4, token('sun')),
    line('M16 19 h16', token('primary-soft'), 3),
    circle(20, 19, 4, token('sun')),
  ),
  trophy: icon(
    line('M14 12 h-5 q0 9 8 10 M34 12 h5 q0 9 -8 10', token('sun-deep'), 3),
    path('M13 6 h22 v10 q0 12 -11 12 q-11 0 -11 -12z', token('sun')),
    rect(21, 27, 6, 8, 2, token('sun-deep')),
    rect(13, 35, 22, 7, 3, token('primary')),
  ),
  flame: icon(
    path('M24 4 q4 9 10 14 q6 6 6 13 q0 13 -16 13 q-16 0 -16 -13 q0 -8 7 -13 q1 6 5 7 q-1 -11 4 -21z', token('sun-deep')),
    path('M24 22 q8 7 8 13 q0 7 -8 7 q-8 0 -8 -7 q0 -5 4 -8 q1 4 3 4 q-1 -5 1 -9z', token('sun')),
  ),
  cameraOff: icon(
    rect(4, 14, 32, 24, 6, token('ink-soft')),
    path('M36 22 l8 -5 v18 l-8 -5z', token('ink-soft')),
    circle(20, 26, 7, token('surface')),
    line('M6 6 L42 42', token('danger'), 4),
  ),
  check: icon(circle(24, 24, 20, token('success')), line('M14 25 l7 7 l13 -15', token('surface'), 4.5)),
  cross: icon(circle(24, 24, 20, token('danger')), line('M16 16 L32 32 M32 16 L16 32', token('surface'), 4.5)),
  back: { viewBox: VIEW_BOX, nodes: [group([line('M28 12 L16 24 L28 36 M17 24 H36', 'currentColor', 4.5)])] },
};
