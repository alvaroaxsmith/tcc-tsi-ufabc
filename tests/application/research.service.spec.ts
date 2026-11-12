import { beforeEach, describe, expect, it } from 'vitest';
import { RESEARCH_SIGNING_WINDOW_MS } from '../../src/application/services/capture-requests.data';
import { ResearchService } from '../../src/application/services/research.service';
import type { PlayedRound } from '../../src/application/services/sign-challenge.service';
import { startChallenge } from '../../src/domain/challenge/sign-challenge.model';
import { findTerm, type GlossaryTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { evaluateSign } from '../../src/domain/recognition/sign-evaluator.service';
import { MAXIMUM_RESPONSE_MS, parseResearchEvent } from '../../src/domain/research/research-event.model';
import { JourneyStoreFake } from '../support/journey-store.fake';
import { ResearchLogFake } from '../support/research-log.fake';
import { seededRandom } from '../support/seeded-random.util';
import { SignCaptureFake } from '../support/sign-capture.fake';
import { briefVertebrateHold, solarSystemSign } from '../support/synthetic-sign.fixture';

const T0 = Date.UTC(2026, 9, 22, 12);
const CODE = 'K7M2QXAB';
const ELIGIBLE = { agreed: true, isAdult: true, knowsLibras: false };
const solarSystem = findTerm(SCIENCE_DECK, 'sistema-solar')!;

const roundWithStars = (term: GlossaryTerm, stars: number): PlayedRound => ({
  challenge: startChallenge([term.slug], ['Você'], 1, seededRandom(1)),
  evaluations: [{ ...evaluateSign([], term), stars }],
  performance: { framesPerSecond: 15, averageInferenceMs: 20 },
});

describe('ResearchService', () => {
  let store: JourneyStoreFake;
  let log: ResearchLogFake;
  let capture: SignCaptureFake;
  let time: number;
  let idCounter: number;

  const createService = () =>
    new ResearchService(
      store,
      log,
      capture,
      SCIENCE_DECK,
      seededRandom(5),
      () => time,
      () => `00000000-0000-4000-8000-${String(++idCounter).padStart(12, '0')}`,
    );

  const consentedService = () => {
    const service = createService();
    service.open(CODE);
    service.consent(ELIGIBLE);
    return service;
  };

  beforeEach(() => {
    store = new JourneyStoreFake();
    log = new ResearchLogFake();
    capture = new SignCaptureFake();
    time = T0;
    idCounter = 0;
  });

  it('rejects an invalid participant link', () => {
    expect(createService().open('abc')).toBeNull();
    expect(log.events).toEqual([]);
    expect(store.journeys.size).toBe(0);
  });

  it('exposes the normalized participant code', () => {
    const service = createService();
    service.open('k7m2-qxab');
    expect(service.participantCode).toBe(CODE);
  });

  it('resumes a saved journey for the same code', () => {
    consentedService();
    expect(createService().open(CODE.toLowerCase())).toEqual({ kind: 'ready', stage: 'pretest' });
  });

  it('sends nothing when the participant is a minor', () => {
    const service = createService();
    service.open(CODE);
    expect(service.consent({ ...ELIGIBLE, isAdult: false })).toEqual({ kind: 'ineligible' });
    expect(log.events).toEqual([]);
  });

  it('sends nothing when consent is declined', () => {
    const service = createService();
    service.open(CODE);
    expect(service.consent({ ...ELIGIBLE, agreed: false })).toEqual({ kind: 'declined' });
    expect(log.events).toEqual([]);
  });

  it('records consent with the terms version', () => {
    consentedService();
    expect(log.events).toEqual([
      {
        id: '00000000-0000-4000-8000-000000000001',
        participantCode: CODE,
        stage: 'consent',
        occurredAt: new Date(T0).toISOString(),
        type: 'consent_given',
        termsVersion: 'v2',
      },
    ]);
  });

  it('starts the pre-test with production before reception', () => {
    const run = consentedService().beginStage();
    expect(run).toEqual({ stage: 'pretest', attempt: 1, steps: ['production', 'reception'] });
    expect(log.ofType('session_started')).toMatchObject([{ stage: 'pretest', attempt: 1 }]);
  });

  it('restarts an interrupted stage as a new attempt', () => {
    consentedService().beginStage();
    const resumed = createService();
    resumed.open(CODE);
    expect(resumed.beginStage().attempt).toBe(2);
  });

  it('restarts an interrupted match as a new attempt', () => {
    const service = consentedService();
    service.beginStage();
    service.completeStage();
    service.beginStage();
    const resumed = createService();
    resumed.open(CODE);
    expect(resumed.beginStage()).toMatchObject({ stage: 'session', attempt: 2 });
  });

  it('finishes after the post-test', () => {
    const service = consentedService();
    for (let stage = 0; stage < 2; stage++) {
      service.beginStage();
      service.completeStage();
    }
    service.beginStage();
    expect(service.completeStage()).toEqual({ kind: 'finished' });
  });

  it('tags every stage event with its attempt', () => {
    consentedService().beginStage();
    const resumed = createService();
    resumed.open(CODE);
    resumed.beginStage();
    const question = resumed.receptionTest()[0]!;
    resumed.answerReception(question, question.slug, 900);
    expect(log.ofType('reception_answered')).toMatchObject([{ attempt: 2 }]);
  });

  it('scores production without revealing it', async () => {
    const service = consentedService();
    service.beginStage();
    capture.willCapture([solarSystemSign()]);
    await expect(service.scoreProduction(solarSystem)).resolves.toBeUndefined();
    expect(capture.requests[0]).toMatchObject({ playerCount: 1, durationMs: RESEARCH_SIGNING_WINDOW_MS });
    expect(log.ofType('production_scored')).toMatchObject([
      { stage: 'pretest', slug: 'sistema-solar', stars: 3, handshape: true, location: true, movement: true, attempt: 1 },
    ]);
    expect(log.ofType('capture_performance')).toMatchObject([{ framesPerSecond: 15, averageInferenceMs: 20, attempt: 1 }]);
  });

  it('keeps evaluating with the normal profile', async () => {
    const service = consentedService();
    service.beginStage();
    capture.willCapture([briefVertebrateHold()]);
    await service.scoreProduction(findTerm(SCIENCE_DECK, 'vertebrado')!);
    expect(log.ofType('production_scored')).toMatchObject([{ handshape: false }]);
  });

  it('asks production terms covering the whole deck', () => {
    const service = consentedService();
    service.beginStage();
    expect(service.productionTerms().map((term) => term.slug).sort()).toEqual(SCIENCE_DECK.map((term) => term.slug).sort());
  });

  it('checks reception answers', () => {
    const service = consentedService();
    service.beginStage();
    const question = service.receptionTest()[0]!;
    const wrong = question.options.find((option) => option !== question.slug)!;
    service.answerReception(question, wrong, 2300);
    expect(log.ofType('reception_answered')).toMatchObject([{ slug: question.slug, chosenSlug: wrong, correct: false, responseMs: 2300 }]);
  });

  it('keeps a reception answer given after a very long pause', () => {
    const service = consentedService();
    service.beginStage();
    const question = service.receptionTest()[0]!;
    service.answerReception(question, question.slug, 25 * 60 * 1000);
    const [answer] = log.ofType('reception_answered');
    expect(parseResearchEvent(answer)).not.toBeNull();
    expect(answer!.responseMs).toBe(MAXIMUM_RESPONSE_MS);
  });

  it('deals one match covering the whole deck', () => {
    const decks = consentedService().sessionDecks();
    expect(decks).toHaveLength(1);
    expect(decks.flat().sort()).toEqual(SCIENCE_DECK.map((term) => term.slug).sort());
  });

  it('numbers the cards played in a session', () => {
    const service = consentedService();
    service.beginStage();
    service.recordCardAttempt(roundWithStars(solarSystem, 2), solarSystem);
    service.recordCardAttempt(roundWithStars(solarSystem, 0), solarSystem);
    service.recordCardAttempt(roundWithStars(solarSystem, 3), solarSystem);
    expect(log.ofType('card_attempted').map(({ cardNumber, stars }) => ({ cardNumber, stars }))).toEqual([
      { cardNumber: 1, stars: 2 },
      { cardNumber: 2, stars: 0 },
      { cardNumber: 3, stars: 3 },
    ]);
  });

  it('logs only the questionnaire items that were answered correctly', () => {
    const service = consentedService();
    service.beginStage();
    service.answerQuestionnaire({ sus01: 4, sus02: 9, helped: '  Os vídeos  ', hindered: '   ' });
    expect(log.ofType('questionnaire_answered').map(({ itemId, answer }) => ({ itemId, answer }))).toEqual([
      { itemId: 'sus01', answer: 4 },
      { itemId: 'helped', answer: 'Os vídeos' },
    ]);
  });

  it('completes the stage and opens the next one', () => {
    const service = consentedService();
    service.beginStage();
    expect(service.completeStage()).toEqual({ kind: 'ready', stage: 'session' });
    expect(log.ofType('session_ended')).toMatchObject([{ stage: 'pretest', attempt: 1 }]);
  });
});
