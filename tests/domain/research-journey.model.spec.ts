import { describe, expect, it } from 'vitest';
import {
  beginStage,
  canReviewSigns,
  completeStage,
  dealSessionMatches,
  journeyStatus,
  MINIMUM_GAP_BETWEEN_SESSIONS_MS,
  parseResearchJourney,
  recordConsent,
  RETENTION_DELAY_MS,
  SESSION_MATCH_COUNT,
  startJourney,
  type ResearchJourney,
  type ResearchStage,
} from '../../src/domain/research/research-journey.model';
import { seededRandom } from '../support/seeded-random.util';

const T0 = Date.UTC(2026, 9, 22, 12);
const HOUR = 60 * 60 * 1000;
const ELIGIBLE = { agreed: true, isAdult: true, knowsLibras: false };

const consented = () => recordConsent(startJourney('K7M2QXAB'), ELIGIBLE, T0);

const completeAll = (journey: ResearchJourney, stages: ResearchStage[], at: number) =>
  stages.reduce((current, stage) => completeStage(beginStage(current, stage), stage, at), journey);

describe('research journey', () => {
  it('asks for consent before anything else', () => {
    expect(journeyStatus(startJourney('K7M2QXAB'), T0)).toEqual({ kind: 'needsConsent' });
  });

  it('stops the journey when consent is declined', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, agreed: false }, T0);
    expect(journeyStatus(journey, T0)).toEqual({ kind: 'declined' });
  });

  it('stops the journey when the participant is a minor', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, isAdult: false }, T0);
    expect(journeyStatus(journey, T0)).toEqual({ kind: 'ineligible' });
  });

  it('stops the journey when the participant already knows Libras', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, knowsLibras: true }, T0);
    expect(journeyStatus(journey, T0)).toEqual({ kind: 'ineligible' });
  });

  it('opens the pre-test right after consent', () => {
    expect(journeyStatus(consented(), T0)).toEqual({ kind: 'ready', stage: 'pretest' });
  });

  it('opens the first session right after the pre-test', () => {
    expect(journeyStatus(completeAll(consented(), ['pretest'], T0), T0)).toEqual({ kind: 'ready', stage: 'session1' });
  });

  it('waits 20 hours between sessions', () => {
    const journey = completeAll(consented(), ['pretest', 'session1'], T0);
    expect(journeyStatus(journey, T0 + 19 * HOUR)).toEqual({
      kind: 'waiting',
      stage: 'session2',
      availableAt: T0 + MINIMUM_GAP_BETWEEN_SESSIONS_MS,
    });
    expect(journeyStatus(journey, T0 + 20 * HOUR)).toEqual({ kind: 'ready', stage: 'session2' });
  });

  it('opens the post-test right after the third session', () => {
    const journey = completeAll(consented(), ['pretest', 'session1', 'session2', 'session3'], T0);
    expect(journeyStatus(journey, T0)).toEqual({ kind: 'ready', stage: 'posttest' });
  });

  it('waits 7 days for the retention test and then finishes', () => {
    const journey = completeAll(consented(), ['pretest', 'session1', 'session2', 'session3', 'posttest'], T0);
    expect(journeyStatus(journey, T0 + RETENTION_DELAY_MS - 1)).toMatchObject({ kind: 'waiting', stage: 'retention' });
    const finished = completeAll(journey, ['retention'], T0 + RETENTION_DELAY_MS);
    expect(journeyStatus(finished, T0 + RETENTION_DELAY_MS)).toEqual({ kind: 'finished' });
  });

  it('counts every attempt at a stage', () => {
    const journey = beginStage(beginStage(consented(), 'pretest'), 'pretest');
    expect(journey.attempts.pretest).toBe(2);
    expect(journey.completedAt.pretest).toBeUndefined();
  });

  it('ignores completing a stage that is not ready', () => {
    const journey = consented();
    expect(completeStage(journey, 'session1', T0)).toBe(journey);
  });

  it('refuses to begin a stage that is not ready', () => {
    expect(() => beginStage(consented(), 'session2')).toThrow();
    expect(() => beginStage(startJourney('K7M2QXAB'), 'pretest')).toThrow();
  });

  it('offers the signs for review only between stages and before play sessions', () => {
    expect(canReviewSigns({ kind: 'ready', stage: 'pretest' })).toBe(false);
    expect(canReviewSigns({ kind: 'ready', stage: 'session2' })).toBe(true);
    expect(canReviewSigns({ kind: 'ready', stage: 'posttest' })).toBe(false);
    expect(canReviewSigns({ kind: 'ready', stage: 'retention' })).toBe(false);
    expect(canReviewSigns({ kind: 'waiting', stage: 'retention', availableAt: T0 })).toBe(true);
    expect(canReviewSigns({ kind: 'needsConsent' })).toBe(false);
    expect(canReviewSigns({ kind: 'finished' })).toBe(false);
  });

  it('deals every term once across the session matches', () => {
    const slugs = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    const matches = dealSessionMatches(slugs, seededRandom(3));
    expect(matches).toHaveLength(SESSION_MATCH_COUNT);
    expect(matches.map((match) => match.length)).toEqual([5, 5]);
    expect(matches.flat().sort()).toEqual(slugs);
  });

  it('restores a journey saved as JSON', () => {
    const journey = completeAll(consented(), ['pretest'], T0);
    expect(parseResearchJourney(JSON.parse(JSON.stringify(journey)))).toEqual(journey);
  });

  it('refuses stored values that are not a journey', () => {
    expect(parseResearchJourney({})).toBeNull();
    expect(parseResearchJourney(null)).toBeNull();
    expect(parseResearchJourney({ ...consented(), participantCode: 'abc' })).toBeNull();
  });
});
