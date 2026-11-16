export type SvgTag = 'g' | 'path' | 'rect' | 'circle' | 'ellipse';

export type SvgAttributes = Record<string, string | number>;

export type SvgNode = { tag: SvgTag; attributes: SvgAttributes; children?: readonly SvgNode[] };

export type Drawing = { viewBox: string; nodes: readonly SvgNode[] };

export const token = (name: string): string => `var(--${name})`;

export const rect = (x: number, y: number, width: number, height: number, radius: number, fill: string, extra: SvgAttributes = {}): SvgNode => ({
  tag: 'rect',
  attributes: { x, y, width, height, rx: radius, fill, ...extra },
});

export const circle = (cx: number, cy: number, r: number, fill: string, extra: SvgAttributes = {}): SvgNode => ({
  tag: 'circle',
  attributes: { cx, cy, r, fill, ...extra },
});

export const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra: SvgAttributes = {}): SvgNode => ({
  tag: 'ellipse',
  attributes: { cx, cy, rx, ry, fill, ...extra },
});

export const path = (d: string, fill: string, extra: SvgAttributes = {}): SvgNode => ({ tag: 'path', attributes: { d, fill, ...extra } });

export const line = (d: string, stroke: string, width: number): SvgNode =>
  path(d, 'none', { stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

export const group = (children: readonly SvgNode[], attributes: SvgAttributes = {}): SvgNode => ({ tag: 'g', attributes, children });

export function openHand(fill: string, transform: string): SvgNode {
  return group(
    [
      rect(-15, -24, 8, 26, 4, fill, { transform: 'rotate(-8 -11 2)' }),
      rect(-5, -29, 8, 30, 4, fill),
      rect(5, -26, 8, 28, 4, fill, { transform: 'rotate(6 9 2)' }),
      rect(14, -17, 7, 22, 3.5, fill, { transform: 'rotate(14 17 5)' }),
      rect(-27, -2, 8, 20, 4, fill, { transform: 'rotate(-48 -23 8)' }),
      rect(-17, -4, 36, 30, 13, fill),
    ],
    { transform },
  );
}
