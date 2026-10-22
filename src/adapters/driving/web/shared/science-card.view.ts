import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { openMojiImage } from './openmoji.view';

export const scienceCard = (term: GlossaryTerm, className = ''): HTMLElement =>
  element('div', { class: `science-card ${className}` }, [
    openMojiImage(term.openMojiCode, '', 'science-card-symbol'),
    element('span', { class: 'science-card-word' }, [term.word]),
  ]);
