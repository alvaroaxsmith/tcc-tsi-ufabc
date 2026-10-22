import type { JourneyStore } from '../../../application/ports/journey-store.port';
import { parseResearchJourney, type ResearchJourney } from '../../../domain/research/research-journey.model';

const KEY_PREFIX = 'science-signs.research.journey.';

export class LocalStorageJourneyStore implements JourneyStore {
  load(participantCode: string): ResearchJourney | null {
    try {
      const stored = localStorage.getItem(`${KEY_PREFIX}${participantCode}`);
      return stored ? parseResearchJourney(JSON.parse(stored)) : null;
    } catch {
      return null;
    }
  }

  save(journey: ResearchJourney): void {
    try {
      localStorage.setItem(`${KEY_PREFIX}${journey.participantCode}`, JSON.stringify(journey));
    } catch (error) {
      console.error(error);
    }
  }
}
