import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { element } from './dom.util';
import { illustrationFor } from './science-illustrations.data';
import { svgDrawing } from './svg-drawing.view';

export const termSymbol = (term: GlossaryTerm, className: string): Element =>
  term.glyph !== undefined
    ? element('span', { class: `${className} term-glyph`, 'aria-hidden': 'true' }, [term.glyph])
    : svgDrawing(illustrationFor(term.slug), className);
