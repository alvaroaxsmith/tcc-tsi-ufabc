import { shuffle } from '../../domain/shared/shuffle.util';
import type { GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import { normalizeParticipantCode } from '../../domain/research/participant-code.model';
import {
  isOpenTextItem,
  isValidAnswer,
  QUESTIONNAIRE_ITEM_IDS,
  type QuestionnaireAnswers,
} from '../../domain/research/questionnaire.model';
import { buildReceptionTest, type ReceptionQuestion } from '../../domain/research/reception-test.model';
import {
  CONSENT_TERMS_VERSION,
  MAXIMUM_RESPONSE_MS,
  type EventStage,
  type ResearchEvent,
  type ResearchEventBody,
} from '../../domain/research/research-event.model';
import {
  beginStage,
  completeStage,
  dealSessionMatches,
  journeyStatus,
  recordConsent,
  STAGE_STEPS,
  startJourney,
  type ConsentAnswers,
  type JourneyStatus,
  type ResearchJourney,
  type ResearchStage,
  type StageStep,
} from '../../domain/research/research-journey.model';
import { evaluateSign } from '../../domain/recognition/sign-evaluator.service';
import type { JourneyStore } from '../ports/journey-store.port';
import type { ResearchLog } from '../ports/research-log.port';
import type { CaptureProgressListener, CapturePerformance, SignCapture } from '../ports/sign-capture.port';
import { SIGNING_COUNTDOWN_SECONDS, SIGNING_WINDOW_MS } from './capture-requests.data';
import type { PlayedRound } from './sign-challenge.service';

export type StageRun = { stage: ResearchStage; attempt: number; steps: readonly StageStep[] };

const PRODUCTION_PLAYER_COUNT = 1;

export class ResearchService {
  private state: ResearchJourney | null = null;
  private run: StageRun | null = null;
  private cardsPlayed = 0;

  constructor(
    private readonly store: JourneyStore,
    private readonly log: ResearchLog,
    private readonly capture: SignCapture,
    private readonly terms: readonly GlossaryTerm[],
    private readonly random: () => number,
    private readonly now: () => number,
    private readonly newId: () => string,
  ) {}

  open(rawCode: string): JourneyStatus | null {
    const participantCode = normalizeParticipantCode(rawCode);
    if (!participantCode) return null;
    this.save(this.store.load(participantCode) ?? startJourney(participantCode));
    return this.status();
  }

  get participantCode(): string {
    return this.journey.participantCode;
  }

  status(): JourneyStatus {
    return journeyStatus(this.journey, this.now());
  }

  consent(answers: ConsentAnswers): JourneyStatus {
    if (this.status().kind !== 'needsConsent') return this.status();
    this.save(recordConsent(this.journey, answers, this.now()));
    if (this.journey.consentedAt !== null) this.record('consent', { type: 'consent_given', termsVersion: CONSENT_TERMS_VERSION });
    return this.status();
  }

  beginStage(): StageRun {
    const status = this.status();
    if (status.kind !== 'ready') throw new Error('No research stage is ready to begin');
    this.save(beginStage(this.journey, status.stage));
    this.run = { stage: status.stage, attempt: this.journey.attempts[status.stage]!, steps: STAGE_STEPS[status.stage] };
    this.cardsPlayed = 0;
    this.recordInStage({ type: 'session_started', attempt: this.run.attempt });
    return this.run;
  }

  productionTerms(): GlossaryTerm[] {
    return shuffle(this.terms, this.random);
  }

  async scoreProduction(term: GlossaryTerm, onProgress?: CaptureProgressListener): Promise<void> {
    const captured = await this.capture.captureRound(
      { playerCount: PRODUCTION_PLAYER_COUNT, countdownSeconds: SIGNING_COUNTDOWN_SECONDS, durationMs: SIGNING_WINDOW_MS },
      onProgress,
    );
    const { stars, handshape, location, movement } = evaluateSign(captured.players[0] ?? [], term);
    this.recordInStage({ type: 'production_scored', slug: term.slug, stars, handshape, location, movement });
    this.recordPerformance(captured.performance);
  }

  receptionTest(): ReceptionQuestion[] {
    return buildReceptionTest(
      this.terms.map((term) => term.slug),
      this.random,
    );
  }

  answerReception(question: ReceptionQuestion, chosenSlug: string, responseMs: number): void {
    const correct = chosenSlug === question.slug;
    const cappedMs = Math.min(Math.round(responseMs), MAXIMUM_RESPONSE_MS);
    this.recordInStage({ type: 'reception_answered', slug: question.slug, chosenSlug, correct, responseMs: cappedMs });
  }

  sessionDecks(): string[][] {
    return dealSessionMatches(
      this.terms.map((term) => term.slug),
      this.random,
    );
  }

  recordCardAttempt(round: PlayedRound, term: GlossaryTerm): void {
    this.cardsPlayed += 1;
    const stars = round.evaluations[0]?.stars ?? 0;
    this.recordInStage({ type: 'card_attempted', slug: term.slug, stars, cardNumber: this.cardsPlayed });
    this.recordPerformance(round.performance);
  }

  answerQuestionnaire(answers: QuestionnaireAnswers): void {
    for (const itemId of QUESTIONNAIRE_ITEM_IDS) {
      const raw = answers[itemId];
      const answer = isOpenTextItem(itemId) && typeof raw === 'string' ? raw.trim() : raw;
      if (isValidAnswer(itemId, answer)) this.recordInStage({ type: 'questionnaire_answered', itemId, answer: answer as number | string });
    }
  }

  completeStage(): JourneyStatus {
    const run = this.currentRun;
    this.recordInStage({ type: 'session_ended', attempt: run.attempt });
    this.save(completeStage(this.journey, run.stage, this.now()));
    this.run = null;
    return this.status();
  }

  recordVideoPlayed(slug: string): void {
    this.record('hub', { type: 'learn_video_played', slug });
  }

  private get journey(): ResearchJourney {
    if (!this.state) throw new Error('The research journey has not been opened');
    return this.state;
  }

  private get currentRun(): StageRun {
    if (!this.run) throw new Error('No research stage is running');
    return this.run;
  }

  private save(journey: ResearchJourney): void {
    this.state = journey;
    this.store.save(journey);
  }

  private recordPerformance({ framesPerSecond, averageInferenceMs }: CapturePerformance): void {
    this.recordInStage({ type: 'capture_performance', framesPerSecond, averageInferenceMs });
  }

  private recordInStage(body: ResearchEventBody): void {
    this.record(this.currentRun.stage, body);
  }

  private record(stage: EventStage, body: ResearchEventBody): void {
    const event = {
      id: this.newId(),
      participantCode: this.journey.participantCode,
      stage,
      occurredAt: new Date(this.now()).toISOString(),
      ...body,
    } as ResearchEvent;
    this.log.append([event]);
  }
}
