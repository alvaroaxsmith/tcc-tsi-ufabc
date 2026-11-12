import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { openMojiImage } from './openmoji.view';

export const termSymbol = (term: GlossaryTerm, className: string): HTMLElement =>
  term.glyph !== undefined
    ? element('span', { class: `${className} term-glyph`, 'aria-hidden': 'true' }, [term.glyph])
    : openMojiImage(term.openMojiCode ?? '', '', className);
