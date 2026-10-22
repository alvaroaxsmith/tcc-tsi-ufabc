import { describe, expect, it } from 'vitest';
import type { ResearchEvent } from '../../src/domain/research/research-event.model';
import { D1ResearchStore, type D1Database, type D1PreparedStatement } from '../../worker/d1-research-store.adapter';

class RecordingD1 implements D1Database {
  readonly prepared: string[] = [];
  readonly batches: D1PreparedStatement[][] = [];

  prepare(sql: string): D1PreparedStatement {
    this.prepared.push(sql);
    const statement: D1PreparedStatement = {
      bind: () => statement,
      all: async <T>() => ({ results: [] as T[] }),
    };
    return statement;
  }

  async batch(statements: D1PreparedStatement[]): Promise<unknown[]> {
    this.batches.push(statements);
    return [];
  }
}

const eventWithId = (n: number): ResearchEvent => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  participantCode: 'K7M2QXAB',
  stage: 'hub',
  occurredAt: '2026-10-22T12:00:00.000Z',
  type: 'learn_video_played',
  slug: 'calor',
});

describe('D1ResearchStore', () => {
  it('ignores events already stored', async () => {
    const database = new RecordingD1();
    await new D1ResearchStore(database).insert([eventWithId(1)], '2026-10-22T12:00:05.000Z');
    expect(database.prepared[0]).toMatch(/^INSERT OR IGNORE INTO research_events/);
  });

  it('inserts a batch in one call', async () => {
    const database = new RecordingD1();
    await new D1ResearchStore(database).insert([eventWithId(1), eventWithId(2), eventWithId(3)], '2026-10-22T12:00:05.000Z');
    expect(database.batches).toHaveLength(1);
    expect(database.batches[0]).toHaveLength(3);
  });

  it('skips the call for an empty batch', async () => {
    const database = new RecordingD1();
    await new D1ResearchStore(database).insert([], '2026-10-22T12:00:05.000Z');
    expect(database.batches).toEqual([]);
  });
});
