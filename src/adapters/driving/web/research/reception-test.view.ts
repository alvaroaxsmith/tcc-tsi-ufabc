import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { openMojiImage } from '../shared/openmoji.view';
import { RESEARCH_TEXT } from './research-text.data';
import { receptionClip } from './reception-clip.view';

const optionButton = (term: GlossaryTerm, choose: () => void): HTMLButtonElement =>
  button(
    [openMojiImage(term.openMojiCode, '', 'reception-option-symbol'), element('span', {}, [term.word])],
    'reception-option',
    choose,
  );

export class ReceptionTestView {
  readonly root: HTMLElement;
  private readonly content = element('div', { class: 'reception-question' });

  constructor() {
    this.root = element('section', { class: 'card-panel research-test' }, [
      element('h2', {}, [RESEARCH_TEXT.reception.title]),
      element('p', { class: 'setup-hint' }, [RESEARCH_TEXT.reception.intro]),
      this.content,
    ]);
  }

  showQuestion(term: GlossaryTerm, options: readonly GlossaryTerm[], position: number, total: number, choose: (slug: string) => void): void {
    replaceChildren(this.content, [
      element('p', { class: 'card-counter' }, [RESEARCH_TEXT.progress(position, total)]),
      receptionClip(term),
      element('p', { class: 'signing-call' }, [RESEARCH_TEXT.reception.question]),
      element(
        'div',
        { class: 'reception-options' },
        options.map((option) => optionButton(option, () => choose(option.slug))),
      ),
    ]);
  }
}
