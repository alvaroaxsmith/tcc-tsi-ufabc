import { describe, expect, it } from 'vitest';
import {
  MAXIMUM_BATCH_SIZE,
  parseResearchBatch,
  parseResearchEvent,
  type ResearchEvent,
  type ResearchEventBody,
} from '../../src/domain/research/research-event.model';

const BASE = {
  id: '0b6f4c1e-5d1a-4f7e-9a0c-1d2e3f4a5b6c',
  participantCode: 'K7M2QXAB',
  stage: 'pretest',
  occurredAt: '2026-10-22T12:00:00.000Z',
} as const;

const event = (body: ResearchEventBody): ResearchEvent => ({ ...BASE, ...body });

const VALID_BODIES: ResearchEventBody[] = [
  { type: 'consent_given', termsVersion: 'v2' },
  { type: 'session_started', attempt: 1 },
  { type: 'session_ended', attempt: 2 },
  { type: 'reception_answered', slug: 'celula', chosenSlug: 'folha', correct: false, responseMs: 2300, attempt: 1 },
  { type: 'production_scored', slug: 'celula', stars: 2, handshape: true, location: true, movement: false, attempt: 1 },
  { type: 'card_attempted', slug: 'coracao', stars: 3, cardNumber: 4, attempt: 1 },
  { type: 'questionnaire_answered', itemId: 'sus03', answer: 4, attempt: 1 },
  { type: 'questionnaire_answered', itemId: 'helped', answer: 'Os vídeos', attempt: 1 },
  { type: 'capture_performance', framesPerSecond: 14.5, averageInferenceMs: 21.2, attempt: 1 },
];

describe('parseResearchEvent', () => {
  it.each(VALID_BODIES)('accepts a valid $type event', (body) => {
    expect(parseResearchEvent(event(body))).toEqual(event(body));
  });

  it('rejects a stage event without its attempt', () => {
    expect(
      parseResearchEvent({ ...BASE, type: 'reception_answered', slug: 'calor', chosenSlug: 'calor', correct: true, responseMs: 900 }),
    ).toBeNull();
  });

  it('drops fields it does not know', () => {
    const valid = event({ type: 'session_started', attempt: 1 });
    expect(parseResearchEvent({ ...valid, extra: 'x' })).toEqual(valid);
  });

  it.each([
    ['an unknown type', { type: 'clicked' }],
    ['an unknown slug', { type: 'card_attempted', slug: 'agua', stars: 1, cardNumber: 1 }],
    ['a learning video event', { type: 'learn_video_played', slug: 'calor' }],
    ['too many stars', { type: 'card_attempted', slug: 'calor', stars: 4, cardNumber: 1 }],
    ['a negative response time', { type: 'reception_answered', slug: 'calor', chosenSlug: 'calor', correct: true, responseMs: -1 }],
    ['an answer invalid for its item', { type: 'questionnaire_answered', itemId: 'sus01', answer: 9 }],
    ['an unknown questionnaire item', { type: 'questionnaire_answered', itemId: 'age', answer: 3 }],
  ])('rejects %s', (_, body) => {
    expect(parseResearchEvent({ ...BASE, ...body })).toBeNull();
  });

  it.each([
    ['a malformed participant code', { participantCode: 'abc' }],
    ['an id that is not a UUID', { id: '42' }],
    ['an unparseable date', { occurredAt: 'yesterday' }],
    ['an unknown stage', { stage: 'session4' }],
    ['an old session stage', { stage: 'session1' }],
    ['the old hub stage', { stage: 'hub' }],
  ])('rejects %s', (_, override) => {
    expect(parseResearchEvent({ ...event({ type: 'session_started', attempt: 1 }), ...override })).toBeNull();
  });
});

describe('parseResearchBatch', () => {
  const valid = event({ type: 'session_started', attempt: 1 });

  it('rejects anything that is not a list', () => {
    expect(parseResearchBatch({ events: [valid] })).toBeNull();
  });

  it('rejects batches larger than the limit', () => {
    expect(parseResearchBatch(Array.from({ length: MAXIMUM_BATCH_SIZE + 1 }, () => valid))).toBeNull();
  });

  it('keeps the valid events of a batch and drops the invalid ones', () => {
    expect(parseResearchBatch([valid, { type: 'clicked' }])).toEqual([valid]);
  });
});
