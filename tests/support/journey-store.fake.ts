import type { JourneyStore } from '../../src/application/ports/journey-store.port';
import type { ResearchJourney } from '../../src/domain/research/research-journey.model';

export class JourneyStoreFake implements JourneyStore {
  readonly journeys = new Map<string, ResearchJourney>();

  load(participantCode: string): ResearchJourney | null {
    return this.journeys.get(participantCode) ?? null;
  }

  save(journey: ResearchJourney): void {
    this.journeys.set(journey.participantCode, journey);
  }
}
