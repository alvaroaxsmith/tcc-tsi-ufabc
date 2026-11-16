import { circle, ellipse, group, line, openHand, path, rect, token, type Drawing } from './svg-shapes.util';

const VIEW_BOX = '0 0 64 64';
const illustration = (...nodes: Drawing['nodes']): Drawing => ({ viewBox: VIEW_BOX, nodes });

const tree = (x: number, height: number, crown: string) =>
  group([rect(x - 3, 60 - height, 6, height, 2, token('bark')), circle(x, 60 - height, height * 0.5, token(crown))]);

const vertebra = (y: number) => group([rect(18, y, 28, 8, 4, token('teal-deep')), rect(22, y + 8, 20, 3, 1.5, token('teal-soft'))]);

export const SCIENCE_ILLUSTRATIONS: Readonly<Record<string, Drawing>> = {
  celula: illustration(
    circle(32, 32, 27, token('teal-soft')),
    circle(32, 32, 27, 'none', { stroke: token('teal'), 'stroke-width': 4 }),
    circle(36, 29, 10, token('primary')),
    circle(39, 26, 3.5, token('lilac')),
    ellipse(18, 40, 6, 3.5, token('pink'), { transform: 'rotate(-30 18 40)' }),
    circle(22, 20, 3, token('sun')),
    circle(44, 46, 2.5, token('sun')),
  ),
  'sistema-solar': illustration(
    ellipse(32, 32, 29, 13, 'none', { stroke: token('lilac'), 'stroke-width': 3 }),
    circle(32, 32, 12, token('sun')),
    circle(56, 27, 7, token('primary')),
    circle(14, 42, 5, token('teal')),
  ),
  coracao: illustration(
    path('M32 55 C12 41 5 30 9 20 C13 10 26 9 32 19 C38 9 51 10 55 20 C59 30 52 41 32 55z', token('rose')),
    ellipse(20, 22, 5, 3, token('pink'), { transform: 'rotate(-35 20 22)' }),
  ),
  calor: illustration(
    rect(24, 6, 12, 38, 6, token('lilac')),
    rect(27.5, 20, 5, 26, 2.5, token('danger')),
    circle(30, 50, 9, token('danger')),
    line('M44 18 q4 4 0 8 q-4 4 0 8 M52 14 q4 4 0 8 q-4 4 0 8', token('sun-deep'), 3),
  ),
  folha: illustration(
    path('M10 54 C10 26 26 10 56 8 C54 38 38 54 10 54z', token('leaf')),
    line('M12 52 C26 38 38 26 50 14 M26 40 h10 M34 31 v-9', token('leaf-deep'), 3),
  ),
  'corpo-humano': illustration(
    circle(32, 12, 7, token('sun-deep')),
    rect(23, 21, 18, 22, 7, token('primary')),
    line('M23 26 L14 38 M41 26 L50 38', token('primary'), 5),
    line('M27 42 L25 58 M37 42 L39 58', token('sky'), 6),
  ),
  'floresta-tropical': illustration(tree(14, 24, 'leaf-deep'), tree(48, 28, 'teal'), tree(31, 36, 'leaf')),
  fotossintese: illustration(
    circle(50, 14, 8, token('sun')),
    line('M50 1 v3 M63 14 h-3 M59 5 l-2 2 M41 5 l2 2', token('sun'), 2.5),
    line('M24 50 V30', token('leaf-deep'), 3.5),
    path('M24 36 C14 36 9 28 10 20 C19 20 24 26 24 36z', token('leaf')),
    path('M24 32 C32 30 36 22 34 15 C27 17 23 24 24 32z', token('leaf')),
    path('M12 48 h24 l-3 12 h-18z', token('sun-deep')),
  ),
  vertebrado: illustration(vertebra(4), vertebra(16), vertebra(28), vertebra(40), rect(24, 52, 16, 8, 4, token('bone-deep'))),
  molecula: illustration(
    line('M32 32 L14 16 M32 32 L52 22 M32 32 L26 52', token('ink-soft'), 4),
    circle(32, 32, 10, token('primary')),
    circle(14, 16, 7, token('teal')),
    circle(52, 22, 7, token('rose')),
    circle(26, 52, 7, token('sun')),
  ),
};

export const NEUTRAL_CARD: Drawing = illustration(
  rect(14, 6, 36, 52, 8, token('primary-soft')),
  openHand(token('primary'), 'translate(32 34) scale(0.6)'),
);

export const illustrationFor = (slug: string): Drawing => SCIENCE_ILLUSTRATIONS[slug] ?? NEUTRAL_CARD;
