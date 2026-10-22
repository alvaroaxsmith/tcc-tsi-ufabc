import { shuffle } from '../shared/shuffle.util';
import { normalizeParticipantCode } from './participant-code.model';

export type ResearchStage = 'pretest' | 'session1' | 'session2' | 'session3' | 'posttest' | 'retention';

export const RESEARCH_STAGES: readonly ResearchStage[] = ['pretest', 'session1', 'session2', 'session3', 'posttest', 'retention'];

export type StageStep = 'production' | 'reception' | 'play' | 'questionnaire';

export const STAGE_STEPS: Readonly<Record<ResearchStage, readonly StageStep[]>> = {
  pretest: ['production', 'reception'],
  session1: ['play'],
  session2: ['play'],
  session3: ['play'],
  posttest: ['production', 'reception', 'questionnaire'],
  retention: ['production', 'reception'],
};

export const MINIMUM_GAP_BETWEEN_SESSIONS_MS = 20 * 60 * 60 * 1000;
export const RETENTION_DELAY_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_MATCH_COUNT = 2;

const WAIT_AFTER_PREVIOUS_STAGE_MS: Readonly<Record<ResearchStage, number>> = {
  pretest: 0,
  session1: 0,
  session2: MINIMUM_GAP_BETWEEN_SESSIONS_MS,
  session3: MINIMUM_GAP_BETWEEN_SESSIONS_MS,
  posttest: 0,
  retention: RETENTION_DELAY_MS,
};

export type ConsentAnswers = { agreed: boolean; isAdult: boolean; knowsLibras: boolean };

export type ResearchJourney = {
  participantCode: string;
  consentedAt: number | null;
  refusal: 'declined' | 'ineligible' | null;
  attempts: Partial<Record<ResearchStage, number>>;
  completedAt: Partial<Record<ResearchStage, number>>;
};

export type JourneyStatus =
  | { kind: 'needsConsent' }
  | { kind: 'declined' }
  | { kind: 'ineligible' }
  | { kind: 'ready'; stage: ResearchStage }
  | { kind: 'waiting'; stage: ResearchStage; availableAt: number }
  | { kind: 'finished' };

export const startJourney = (participantCode: string): ResearchJourney => ({
  participantCode,
  consentedAt: null,
  refusal: null,
  attempts: {},
  completedAt: {},
});

function refusalFor(answers: ConsentAnswers): ResearchJourney['refusal'] {
  if (!answers.agreed) return 'declined';
  return answers.isAdult && !answers.knowsLibras ? null : 'ineligible';
}

export function recordConsent(journey: ResearchJourney, answers: ConsentAnswers, now: number): ResearchJourney {
  const refusal = refusalFor(answers);
  return { ...journey, refusal, consentedAt: refusal ? null : now };
}

function currentStage(journey: ResearchJourney): ResearchStage | null {
  if (journey.refusal || journey.consentedAt === null) return null;
  return RESEARCH_STAGES.find((stage) => journey.completedAt[stage] === undefined) ?? null;
}

function availableAt(journey: ResearchJourney, stage: ResearchStage): number {
  const previous = RESEARCH_STAGES[RESEARCH_STAGES.indexOf(stage) - 1];
  const previousEnd = previous ? journey.completedAt[previous] : journey.consentedAt;
  return (previousEnd ?? 0) + WAIT_AFTER_PREVIOUS_STAGE_MS[stage];
}

export function journeyStatus(journey: ResearchJourney, now: number): JourneyStatus {
  if (journey.refusal) return { kind: journey.refusal };
  if (journey.consentedAt === null) return { kind: 'needsConsent' };
  const stage = currentStage(journey);
  if (!stage) return { kind: 'finished' };
  const opensAt = availableAt(journey, stage);
  return now >= opensAt ? { kind: 'ready', stage } : { kind: 'waiting', stage, availableAt: opensAt };
}

const TEST_STAGES: readonly ResearchStage[] = ['pretest', 'posttest', 'retention'];

export function canReviewSigns(status: JourneyStatus): boolean {
  if (status.kind === 'waiting') return true;
  return status.kind === 'ready' && !TEST_STAGES.includes(status.stage);
}

export function beginStage(journey: ResearchJourney, stage: ResearchStage): ResearchJourney {
  if (currentStage(journey) !== stage) throw new Error(`The stage ${stage} is not the current one`);
  return { ...journey, attempts: { ...journey.attempts, [stage]: (journey.attempts[stage] ?? 0) + 1 } };
}

export function completeStage(journey: ResearchJourney, stage: ResearchStage, now: number): ResearchJourney {
  if (currentStage(journey) !== stage) return journey;
  return { ...journey, completedAt: { ...journey.completedAt, [stage]: now } };
}

export function dealSessionMatches(slugs: readonly string[], random: () => number): string[][] {
  const shuffled = shuffle(slugs, random);
  const perMatch = Math.ceil(shuffled.length / SESSION_MATCH_COUNT);
  return Array.from({ length: SESSION_MATCH_COUNT }, (_, index) => shuffled.slice(index * perMatch, (index + 1) * perMatch));
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isTimeOrNull = (value: unknown): value is number | null => value === null || Number.isFinite(value);

function stageNumbers(value: unknown): Partial<Record<ResearchStage, number>> | null {
  if (!isObject(value)) return null;
  const entries = Object.entries(value);
  const isValid = entries.every(([stage, number]) => RESEARCH_STAGES.includes(stage as ResearchStage) && Number.isFinite(number));
  return isValid ? (Object.fromEntries(entries) as Partial<Record<ResearchStage, number>>) : null;
}

export function parseResearchJourney(value: unknown): ResearchJourney | null {
  if (!isObject(value) || typeof value.participantCode !== 'string') return null;
  const participantCode = normalizeParticipantCode(value.participantCode);
  const refusal = value.refusal === 'declined' || value.refusal === 'ineligible' ? value.refusal : null;
  const attempts = stageNumbers(value.attempts);
  const completedAt = stageNumbers(value.completedAt);
  if (!participantCode || !isTimeOrNull(value.consentedAt) || !attempts || !completedAt) return null;
  return { participantCode, consentedAt: value.consentedAt, refusal, attempts, completedAt };
}
