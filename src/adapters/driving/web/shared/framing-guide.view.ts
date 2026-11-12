import { slotCentersX } from '../../../../domain/recognition/framing.model';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const VIEW_WIDTH = 400;
const VIEW_HEIGHT = 300;
const HEAD_CENTER_Y = 90;
const HEAD_RADIUS_X = 24;
const HEAD_RADIUS_Y = 31;
const SILHOUETTE_WIDTH = 170;

function svgElement(tag: string, attributes: Record<string, string | number>): SVGElement {
  const node = document.createElementNS(SVG_NAMESPACE, tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, String(value)));
  return node;
}

function silhouette(centerX: number, scale: number): SVGElement {
  const group = svgElement('g', { transform: `translate(${centerX} 0) scale(${scale})`, 'transform-origin': `0 ${HEAD_CENTER_Y}` });
  const shoulders = `M -85 ${VIEW_HEIGHT} C -85 175, -40 150, -18 145 L -12 ${HEAD_CENTER_Y + HEAD_RADIUS_Y} M 12 ${HEAD_CENTER_Y + HEAD_RADIUS_Y} L 18 145 C 40 150, 85 175, 85 ${VIEW_HEIGHT}`;
  group.append(
    svgElement('ellipse', { class: 'guide-line', cx: 0, cy: HEAD_CENTER_Y, rx: HEAD_RADIUS_X, ry: HEAD_RADIUS_Y }),
    svgElement('path', { class: 'guide-line', d: shoulders }),
    svgElement('rect', { class: 'guide-hands', x: -75, y: 155, width: 150, height: 110, rx: 18 }),
  );
  return group;
}

export function framingGuide(playerCount: number): SVGElement {
  const svg = svgElement('svg', { class: 'framing-guide', viewBox: `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const scale = Math.min(1, VIEW_WIDTH / playerCount / SILHOUETTE_WIDTH);
  slotCentersX(playerCount).forEach((fraction) => svg.append(silhouette(fraction * VIEW_WIDTH, scale)));
  return svg;
}
