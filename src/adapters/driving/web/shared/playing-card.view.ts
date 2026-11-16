import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { LOGO } from './logo.data';
import { svgDrawing } from './svg-drawing.view';
import { termSymbol } from './term-symbol.view';

export const playingCard = (term: GlossaryTerm, className = ''): HTMLElement =>
  element('div', { class: `playing-card ${className}` }, [
    termSymbol(term, 'playing-card-symbol'),
    element('span', { class: 'playing-card-word' }, [term.word]),
  ]);

export const flippingCard = (term: GlossaryTerm): HTMLElement =>
  element('div', { class: 'flip-card' }, [
    element('div', { class: 'flip-card-inner' }, [
      element('div', { class: 'card-back', 'aria-hidden': 'true' }, [svgDrawing(LOGO, 'card-back-logo')]),
      playingCard(term, 'card-front'),
    ]),
  ]);
