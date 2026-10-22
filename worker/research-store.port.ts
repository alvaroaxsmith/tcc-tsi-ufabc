import type { ResearchEvent } from '../src/domain/research/research-event.model';

export type StoredResearchEvent = ResearchEvent & { receivedAt: string };

export interface ResearchEventStore {
  insert(events: readonly ResearchEvent[], receivedAt: string): Promise<void>;
  all(): Promise<StoredResearchEvent[]>;
}
