import type { ResearchEvent } from '../src/domain/research/research-event.model';
import type { ResearchEventStore, StoredResearchEvent } from './research-store.port';

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

type EventRow = {
  id: string;
  participant_code: string;
  stage: string;
  type: string;
  occurred_at: string;
  received_at: string;
  payload: string;
};

const INSERT_EVENT =
  'INSERT OR IGNORE INTO research_events (id, participant_code, stage, type, occurred_at, received_at, payload) VALUES (?, ?, ?, ?, ?, ?, ?)';
const SELECT_EVENTS =
  'SELECT id, participant_code, stage, type, occurred_at, received_at, payload FROM research_events ORDER BY participant_code, occurred_at, id';

function payloadOf(event: ResearchEvent): string {
  const { id: _id, participantCode: _code, stage: _stage, type: _type, occurredAt: _occurred, ...payload } = event;
  return JSON.stringify(payload);
}

const eventOf = (row: EventRow): StoredResearchEvent =>
  ({
    id: row.id,
    participantCode: row.participant_code,
    stage: row.stage,
    type: row.type,
    occurredAt: row.occurred_at,
    receivedAt: row.received_at,
    ...JSON.parse(row.payload),
  }) as StoredResearchEvent;

export class D1ResearchStore implements ResearchEventStore {
  constructor(private readonly database: D1Database) {}

  async insert(events: readonly ResearchEvent[], receivedAt: string): Promise<void> {
    if (events.length === 0) return;
    const statements = events.map((event) =>
      this.database
        .prepare(INSERT_EVENT)
        .bind(event.id, event.participantCode, event.stage, event.type, event.occurredAt, receivedAt, payloadOf(event)),
    );
    await this.database.batch(statements);
  }

  async all(): Promise<StoredResearchEvent[]> {
    const { results } = await this.database.prepare(SELECT_EVENTS).all<EventRow>();
    return results.map(eventOf);
  }
}
