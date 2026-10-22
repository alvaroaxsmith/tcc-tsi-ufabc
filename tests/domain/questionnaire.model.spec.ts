import { describe, expect, it } from 'vitest';
import {
  isQuestionnaireComplete,
  isValidAnswer,
  OPEN_TEXT_ITEM_IDS,
  OPEN_TEXT_MAXIMUM_LENGTH,
  QUESTIONNAIRE_ITEM_IDS,
  type QuestionnaireAnswers,
} from '../../src/domain/research/questionnaire.model';

const agreementIds = QUESTIONNAIRE_ITEM_IDS.filter((id) => !OPEN_TEXT_ITEM_IDS.includes(id));

describe('questionnaire', () => {
  it('has fourteen agreement items and two open questions', () => {
    expect(agreementIds).toHaveLength(14);
    expect(OPEN_TEXT_ITEM_IDS).toEqual(['helped', 'hindered']);
  });

  it('accepts agreement answers from 1 to 5 only', () => {
    expect(isValidAnswer('sus01', 1)).toBe(true);
    expect(isValidAnswer('sus01', 5)).toBe(true);
    for (const invalid of [0, 6, 2.5, '3']) expect(isValidAnswer('sus01', invalid)).toBe(false);
  });

  it('accepts open answers up to the length limit', () => {
    expect(isValidAnswer('helped', 'As dicas de mão')).toBe(true);
    expect(isValidAnswer('helped', 'x'.repeat(OPEN_TEXT_MAXIMUM_LENGTH))).toBe(true);
    expect(isValidAnswer('helped', 'x'.repeat(OPEN_TEXT_MAXIMUM_LENGTH + 1))).toBe(false);
    expect(isValidAnswer('helped', '')).toBe(false);
    expect(isValidAnswer('helped', 3)).toBe(false);
  });

  it('is complete once every agreement item is answered, with open questions optional', () => {
    const answers: QuestionnaireAnswers = Object.fromEntries(agreementIds.map((id) => [id, 3]));
    expect(isQuestionnaireComplete(answers)).toBe(true);
    const { sus05: _, ...missingOne } = answers;
    expect(isQuestionnaireComplete(missingOne)).toBe(false);
  });
});
