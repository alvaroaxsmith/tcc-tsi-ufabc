import type { ResearchEvent } from '../../src/domain/research/research-event.model';
import type { ResearchEventStore, StoredResearchEvent } from '../../worker/research-store.port';

export class ResearchStoreFake implements ResearchEventStore {
  readonly stored: StoredResearchEvent[] = [];

  async insert(events: readonly ResearchEvent[], receivedAt: string): Promise<void> {
    this.stored.push(...events.map((event) => ({ ...event, receivedAt })));
  }

  async all(): Promise<StoredResearchEvent[]> {
    return this.stored;
  }
}
