import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { termSymbol } from './term-symbol.view';

export const scienceCard = (term: GlossaryTerm, className = ''): HTMLElement =>
  element('div', { class: `science-card ${className}` }, [
    termSymbol(term, 'science-card-symbol'),
    element('span', { class: 'science-card-word' }, [term.word]),
  ]);
