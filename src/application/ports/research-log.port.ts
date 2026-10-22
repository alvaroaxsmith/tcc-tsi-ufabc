import type { ResearchEvent } from '../../domain/research/research-event.model';

export interface ResearchLog {
  append(events: readonly ResearchEvent[]): void;
}
