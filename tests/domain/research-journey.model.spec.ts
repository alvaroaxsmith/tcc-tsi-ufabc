import { describe, expect, it } from 'vitest';
import {
  beginStage,
  completeStage,
  dealSessionMatches,
  journeyStatus,
  parseResearchJourney,
  recordConsent,
  SESSION_MATCH_COUNT,
  startJourney,
  type ResearchJourney,
  type ResearchStage,
} from '../../src/domain/research/research-journey.model';
import { seededRandom } from '../support/seeded-random.util';

const T0 = Date.UTC(2026, 9, 30, 12);
const ELIGIBLE = { agreed: true, isAdult: true, knowsLibras: false };

const consented = () => recordConsent(startJourney('K7M2QXAB'), ELIGIBLE, T0);

const completeAll = (journey: ResearchJourney, stages: ResearchStage[]) =>
  stages.reduce((current, stage) => completeStage(beginStage(current, stage), stage, T0), journey);

describe('research journey', () => {
  it('asks for consent before anything else', () => {
    expect(journeyStatus(startJourney('K7M2QXAB'))).toEqual({ kind: 'needsConsent' });
  });

  it('stops the journey when consent is declined', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, agreed: false }, T0);
    expect(journeyStatus(journey)).toEqual({ kind: 'declined' });
  });

  it('stops the journey when the participant is a minor', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, isAdult: false }, T0);
    expect(journeyStatus(journey)).toEqual({ kind: 'ineligible' });
  });

  it('stops the journey when the participant already knows Libras', () => {
    const journey = recordConsent(startJourney('K7M2QXAB'), { ...ELIGIBLE, knowsLibras: true }, T0);
    expect(journeyStatus(journey)).toEqual({ kind: 'ineligible' });
  });

  it('opens the pre-test right after consent', () => {
    expect(journeyStatus(consented())).toEqual({ kind: 'ready', stage: 'pretest' });
  });

  it('opens the match right after the pre-test', () => {
    expect(journeyStatus(completeAll(consented(), ['pretest']))).toEqual({ kind: 'ready', stage: 'session' });
  });

  it('opens the post-test right after the match', () => {
    expect(journeyStatus(completeAll(consented(), ['pretest', 'session']))).toEqual({ kind: 'ready', stage: 'posttest' });
  });

  it('finishes after the post-test', () => {
    expect(journeyStatus(completeAll(consented(), ['pretest', 'session', 'posttest']))).toEqual({ kind: 'finished' });
  });

  it('counts every attempt at a stage', () => {
    const journey = beginStage(beginStage(consented(), 'pretest'), 'pretest');
    expect(journey.attempts.pretest).toBe(2);
    expect(journey.completedAt.pretest).toBeUndefined();
  });

  it('ignores completing a stage that is not current', () => {
    const journey = consented();
    expect(completeStage(journey, 'session', T0)).toBe(journey);
  });

  it('refuses to begin a stage that is not current', () => {
    expect(() => beginStage(consented(), 'posttest')).toThrow();
    expect(() => beginStage(startJourney('K7M2QXAB'), 'pretest')).toThrow();
  });

  it('deals the whole deck in one match', () => {
    const slugs = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    const matches = dealSessionMatches(slugs, seededRandom(3));
    expect(SESSION_MATCH_COUNT).toBe(1);
    expect(matches).toHaveLength(1);
    expect([...matches[0]!].sort()).toEqual(slugs);
  });

  it('restores a journey saved as JSON', () => {
    const journey = completeAll(consented(), ['pretest']);
    expect(parseResearchJourney(JSON.parse(JSON.stringify(journey)))).toEqual(journey);
  });

  it('refuses a journey saved with the old stages', () => {
    expect(parseResearchJourney({ ...consented(), completedAt: { session1: T0 } })).toBeNull();
  });

  it('refuses stored values that are not a journey', () => {
    expect(parseResearchJourney({})).toBeNull();
    expect(parseResearchJourney(null)).toBeNull();
    expect(parseResearchJourney({ ...consented(), participantCode: 'abc' })).toBeNull();
  });
});
