import type { ResearchJourney } from '../../domain/research/research-journey.model';

export interface JourneyStore {
  load(participantCode: string): ResearchJourney | null;
  save(journey: ResearchJourney): void;
}
