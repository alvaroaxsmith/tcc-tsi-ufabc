import { SCIENCE_DECK } from '../glossary/science-deck.data';
import { MAXIMUM_STARS } from '../recognition/sign-evaluator.service';
import { normalizeParticipantCode } from './participant-code.model';
import { isQuestionnaireItemId, isValidAnswer, type QuestionnaireItemId } from './questionnaire.model';
import { RESEARCH_STAGES, type ResearchStage } from './research-journey.model';

export const CONSENT_TERMS_VERSION = 'v2';
export const MAXIMUM_BATCH_SIZE = 50;
export const MAXIMUM_RESPONSE_MS = 600_000;
const MAXIMUM_TERMS_VERSION_LENGTH = 20;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type EventStage = 'consent' | ResearchStage;

export type StageEventBody =
  | { type: 'reception_answered'; slug: string; chosenSlug: string; correct: boolean; responseMs: number }
  | { type: 'production_scored'; slug: string; stars: number; handshape: boolean; location: boolean; movement: boolean }
  | { type: 'card_attempted'; slug: string; stars: number; cardNumber: number }
  | { type: 'questionnaire_answered'; itemId: QuestionnaireItemId; answer: number | string }
  | { type: 'capture_performance'; framesPerSecond: number; averageInferenceMs: number };

export type ResearchEventBody =
  | { type: 'consent_given'; termsVersion: string }
  | { type: 'session_started'; attempt: number }
  | { type: 'session_ended'; attempt: number }
  | (StageEventBody & { attempt: number });

type EventEnvelope = { id: string; participantCode: string; stage: EventStage; occurredAt: string };

export type ResearchEvent = EventEnvelope & ResearchEventBody;

type Fields = Record<string, unknown>;

const EVENT_STAGES: readonly string[] = ['consent', ...RESEARCH_STAGES];
const DECK_SLUGS: readonly string[] = SCIENCE_DECK.map((term) => term.slug);

const isObject = (value: unknown): value is Fields => typeof value === 'object' && value !== null;
const isSlug = (value: unknown): value is string => DECK_SLUGS.includes(value as string);
const isPositiveInteger = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0;
const isNonNegativeNumber = (value: unknown): value is number => Number.isFinite(value) && (value as number) >= 0;
const isStars = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAXIMUM_STARS;
const isResponseMs = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAXIMUM_RESPONSE_MS;
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

function parseEnvelope(value: Fields): EventEnvelope | null {
  const participantCode = typeof value.participantCode === 'string' ? normalizeParticipantCode(value.participantCode) : null;
  const isValid =
    typeof value.id === 'string' &&
    UUID_PATTERN.test(value.id) &&
    participantCode === value.participantCode &&
    EVENT_STAGES.includes(value.stage as string) &&
    typeof value.occurredAt === 'string' &&
    !Number.isNaN(Date.parse(value.occurredAt));
  return isValid
    ? { id: value.id as string, participantCode: participantCode!, stage: value.stage as EventStage, occurredAt: value.occurredAt as string }
    : null;
}

function parseQuestionnaireAnswer(value: Fields): StageEventBody | null {
  const { itemId, answer } = value;
  if (!isQuestionnaireItemId(itemId) || !isValidAnswer(itemId, answer)) return null;
  return { type: 'questionnaire_answered', itemId, answer: answer as number | string };
}

function parseJourneyBody(fields: Fields): ResearchEventBody | null {
  switch (fields.type) {
    case 'consent_given':
      return typeof fields.termsVersion === 'string' && fields.termsVersion.length > 0 && fields.termsVersion.length <= MAXIMUM_TERMS_VERSION_LENGTH
        ? { type: fields.type, termsVersion: fields.termsVersion }
        : null;
    case 'session_started':
    case 'session_ended':
      return isPositiveInteger(fields.attempt) ? { type: fields.type, attempt: fields.attempt } : null;
    default:
      return null;
  }
}

function parseBody(fields: Fields): ResearchEventBody | null {
  const stageBody = parseStageBody(fields);
  if (!stageBody) return parseJourneyBody(fields);
  return isPositiveInteger(fields.attempt) ? { ...stageBody, attempt: fields.attempt } : null;
}

function parseStageBody(fields: Fields): StageEventBody | null {
  switch (fields.type) {
    case 'reception_answered':
      return isSlug(fields.slug) && isSlug(fields.chosenSlug) && isBoolean(fields.correct) && isResponseMs(fields.responseMs)
        ? { type: fields.type, slug: fields.slug, chosenSlug: fields.chosenSlug, correct: fields.correct, responseMs: fields.responseMs }
        : null;
    case 'production_scored':
      return isSlug(fields.slug) && isStars(fields.stars) && isBoolean(fields.handshape) && isBoolean(fields.location) && isBoolean(fields.movement)
        ? { type: fields.type, slug: fields.slug, stars: fields.stars, handshape: fields.handshape, location: fields.location, movement: fields.movement }
        : null;
    case 'card_attempted':
      return isSlug(fields.slug) && isStars(fields.stars) && isPositiveInteger(fields.cardNumber)
        ? { type: fields.type, slug: fields.slug, stars: fields.stars, cardNumber: fields.cardNumber }
        : null;
    case 'questionnaire_answered':
      return parseQuestionnaireAnswer(fields);
    case 'capture_performance':
      return isNonNegativeNumber(fields.framesPerSecond) && isNonNegativeNumber(fields.averageInferenceMs)
        ? { type: fields.type, framesPerSecond: fields.framesPerSecond, averageInferenceMs: fields.averageInferenceMs }
        : null;
    default:
      return null;
  }
}

export function parseResearchEvent(value: unknown): ResearchEvent | null {
  if (!isObject(value)) return null;
  const envelope = parseEnvelope(value);
  const body = parseBody(value);
  return envelope && body ? { ...envelope, ...body } : null;
}

export function parseResearchBatch(value: unknown): ResearchEvent[] | null {
  if (!Array.isArray(value) || value.length > MAXIMUM_BATCH_SIZE) return null;
  return value.map(parseResearchEvent).filter((event): event is ResearchEvent => event !== null);
}
