import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { termSymbol } from './term-symbol.view';

export const playingCard = (term: GlossaryTerm, className = ''): HTMLElement =>
  element('div', { class: `playing-card ${className}` }, [
    termSymbol(term, 'playing-card-symbol'),
    element('span', { class: 'playing-card-word' }, [term.word]),
  ]);
