import type { ConsentAnswers } from '../../../../domain/research/research-journey.model';
import { button, element } from '../shared/dom.util';
import { RESEARCH_TEXT } from './research-text.data';

export type ConsentViewHandlers = {
  submit(answers: ConsentAnswers): void;
  decline(): void;
};

function checkbox(id: string, label: string): { field: HTMLElement; input: HTMLInputElement } {
  const input = element('input', { type: 'checkbox', id, class: 'consent-checkbox' });
  return { input, field: element('label', { for: id, class: 'consent-option' }, [input, element('span', {}, [label])]) };
}

export function consentView(participantCode: string, handlers: ConsentViewHandlers): HTMLElement {
  const text = RESEARCH_TEXT.consent;
  const agree = checkbox('consent-agree', text.agree);
  const adult = checkbox('consent-adult', text.adult);
  const knowsLibras = checkbox('consent-libras', text.knowsLibras);
  const submit = button(text.continue, 'button is-primary is-large', () =>
    handlers.submit({ agreed: agree.input.checked, isAdult: adult.input.checked, knowsLibras: knowsLibras.input.checked }),
  );
  submit.disabled = true;
  agree.input.addEventListener('change', () => (submit.disabled = !agree.input.checked));
  return element('section', { class: 'card-panel consent' }, [
    element('h2', {}, [text.title]),
    ...text.paragraphs.map((paragraph) => element('p', {}, [paragraph])),
    element('p', { class: 'field-hint' }, [text.yourCode(participantCode)]),
    agree.field,
    adult.field,
    knowsLibras.field,
    submit,
    button(text.decline, 'button is-quiet', () => handlers.decline()),
  ]);
}
