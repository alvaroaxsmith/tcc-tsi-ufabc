import {
  AGREEMENT_MAXIMUM,
  AGREEMENT_MINIMUM,
  isOpenTextItem,
  isQuestionnaireComplete,
  OPEN_TEXT_MAXIMUM_LENGTH,
  QUESTIONNAIRE_ITEM_IDS,
  type QuestionnaireAnswers,
  type QuestionnaireItemId,
} from '../../../../domain/research/questionnaire.model';
import { button, element } from '../shared/dom.util';
import { AGREEMENT_LABELS, QUESTIONNAIRE_ITEMS_TEXT, QUESTIONNAIRE_TEXT } from './questionnaire-text.data';

const AGREEMENT_VALUES = Array.from({ length: AGREEMENT_MAXIMUM - AGREEMENT_MINIMUM + 1 }, (_, i) => AGREEMENT_MINIMUM + i);

export function questionnaireView(submit: (answers: QuestionnaireAnswers) => void): HTMLElement {
  const answers: QuestionnaireAnswers = {};
  const send = button(QUESTIONNAIRE_TEXT.submit, 'button is-primary is-large', () => submit({ ...answers }));
  send.disabled = true;
  const answer = (itemId: QuestionnaireItemId, value: number | string) => {
    answers[itemId] = value;
    send.disabled = !isQuestionnaireComplete(answers);
  };
  return element('section', { class: 'card-panel research-test questionnaire' }, [
    element('h2', {}, [QUESTIONNAIRE_TEXT.title]),
    element('p', { class: 'setup-hint' }, [QUESTIONNAIRE_TEXT.intro]),
    ...QUESTIONNAIRE_ITEM_IDS.map((itemId) => (isOpenTextItem(itemId) ? openItem(itemId, answer) : agreementItem(itemId, answer))),
    send,
  ]);
}

type Answer = (itemId: QuestionnaireItemId, value: number | string) => void;

function agreementItem(itemId: QuestionnaireItemId, answer: Answer): HTMLElement {
  const choices = AGREEMENT_VALUES.map((value, index) => {
    const input = element('input', { type: 'radio', name: itemId, value, id: `${itemId}-${value}` });
    input.addEventListener('change', () => answer(itemId, value));
    return element('label', { for: `${itemId}-${value}`, class: 'agreement-choice' }, [
      input,
      element('span', { class: 'agreement-value' }, [String(value)]),
      element('span', { class: 'agreement-label' }, [AGREEMENT_LABELS[index]!]),
    ]);
  });
  return element('fieldset', { class: 'questionnaire-item' }, [
    element('legend', {}, [QUESTIONNAIRE_ITEMS_TEXT[itemId]]),
    element('div', { class: 'agreement-scale' }, choices),
  ]);
}

function openItem(itemId: QuestionnaireItemId, answer: Answer): HTMLElement {
  const input = element('textarea', { id: itemId, class: 'text-input', maxlength: OPEN_TEXT_MAXIMUM_LENGTH, rows: 3 });
  input.addEventListener('input', () => answer(itemId, input.value));
  return element('div', { class: 'questionnaire-item' }, [
    element('label', { for: itemId, class: 'field-label' }, [QUESTIONNAIRE_ITEMS_TEXT[itemId], ' ', QUESTIONNAIRE_TEXT.optional]),
    input,
  ]);
}
