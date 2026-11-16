import { circle, group, openHand, rect, token, type Drawing } from './svg-shapes.util';

const card = (fill: string, className: string) => group([rect(31, 20, 58, 82, 13, fill)], { class: className });

export const LOGO: Drawing = {
  viewBox: '0 0 120 120',
  nodes: [
    card(token('teal'), 'logo-card-left'),
    card(token('sun'), 'logo-card-right'),
    group([rect(31, 20, 58, 82, 13, token('primary')), openHand(token('surface'), 'translate(60 64) scale(0.95)'), circle(80, 31, 5, token('pink'))], {
      class: 'logo-card-front',
    }),
  ],
};
