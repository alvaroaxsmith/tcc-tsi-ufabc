export const QUESTIONNAIRE_ITEM_IDS = [
  'sus01',
  'sus02',
  'sus03',
  'sus04',
  'sus05',
  'sus06',
  'sus07',
  'sus08',
  'sus09',
  'sus10',
  'fun',
  'playAgain',
  'perceivedLearning',
  'fairStars',
  'helped',
  'hindered',
] as const;

export type QuestionnaireItemId = (typeof QUESTIONNAIRE_ITEM_IDS)[number];

export const OPEN_TEXT_ITEM_IDS: readonly QuestionnaireItemId[] = ['helped', 'hindered'];
export const AGREEMENT_MINIMUM = 1;
export const AGREEMENT_MAXIMUM = 5;
export const OPEN_TEXT_MAXIMUM_LENGTH = 1000;

export type QuestionnaireAnswers = Partial<Record<QuestionnaireItemId, number | string>>;

export const isQuestionnaireItemId = (value: unknown): value is QuestionnaireItemId =>
  QUESTIONNAIRE_ITEM_IDS.includes(value as QuestionnaireItemId);

export const isOpenTextItem = (itemId: QuestionnaireItemId): boolean => OPEN_TEXT_ITEM_IDS.includes(itemId);

const isAgreement = (answer: unknown): boolean =>
  Number.isInteger(answer) && (answer as number) >= AGREEMENT_MINIMUM && (answer as number) <= AGREEMENT_MAXIMUM;

const isOpenText = (answer: unknown): boolean =>
  typeof answer === 'string' && answer.length > 0 && answer.length <= OPEN_TEXT_MAXIMUM_LENGTH;

export const isValidAnswer = (itemId: QuestionnaireItemId, answer: unknown): boolean =>
  isOpenTextItem(itemId) ? isOpenText(answer) : isAgreement(answer);

export const isQuestionnaireComplete = (answers: QuestionnaireAnswers): boolean =>
  QUESTIONNAIRE_ITEM_IDS.filter((itemId) => !isOpenTextItem(itemId)).every((itemId) => isValidAnswer(itemId, answers[itemId]));
