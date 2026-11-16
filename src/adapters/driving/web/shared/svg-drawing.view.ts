import type { Drawing, SvgNode } from './svg-shapes.util';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const PAINT_ATTRIBUTES = new Set(['fill', 'stroke']);

function svgNode(node: SvgNode): SVGElement {
  const element = document.createElementNS(SVG_NAMESPACE, node.tag);
  for (const [name, value] of Object.entries(node.attributes)) {
    if (PAINT_ATTRIBUTES.has(name)) element.style.setProperty(name, String(value));
    else element.setAttribute(name, String(value));
  }
  element.append(...(node.children ?? []).map(svgNode));
  return element;
}

export function svgDrawing(drawing: Drawing, className: string, label?: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('viewBox', drawing.viewBox);
  svg.setAttribute('class', className);
  if (label === undefined) {
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
  } else {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  }
  svg.append(...drawing.nodes.map(svgNode));
  return svg;
}
