import type { ResearchLog } from '../../src/application/ports/research-log.port';
import type { ResearchEvent } from '../../src/domain/research/research-event.model';

export class ResearchLogFake implements ResearchLog {
  readonly events: ResearchEvent[] = [];

  append(events: readonly ResearchEvent[]): void {
    this.events.push(...events);
  }

  ofType<T extends ResearchEvent['type']>(type: T): Extract<ResearchEvent, { type: T }>[] {
    return this.events.filter((event): event is Extract<ResearchEvent, { type: T }> => event.type === type);
  }
}
