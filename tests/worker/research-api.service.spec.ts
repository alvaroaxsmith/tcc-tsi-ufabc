import { beforeEach, describe, expect, it } from 'vitest';
import type { ResearchEvent } from '../../src/domain/research/research-event.model';
import { handleResearchRequest, MAXIMUM_BODY_BYTES } from '../../worker/research-api.service';
import { ResearchStoreFake } from '../support/research-store.fake';

const ORIGIN = 'https://science-signs.example';
const TOKEN = 'secret-token-for-tests';
const RECEIVED = new Date('2026-10-22T12:00:05.000Z');

const EVENT: ResearchEvent = {
  id: '0b6f4c1e-5d1a-4f7e-9a0c-1d2e3f4a5b6c',
  participantCode: 'K7M2QXAB',
  stage: 'pretest',
  occurredAt: '2026-10-22T12:00:00.000Z',
  type: 'session_started',
  attempt: 1,
};

const post = (body: string) => new Request(`${ORIGIN}/api/research/events`, { method: 'POST', body });
const exportWith = (authorization?: string) =>
  new Request(`${ORIGIN}/api/research/export`, { headers: authorization ? { authorization } : {} });

describe('handleResearchRequest', () => {
  let store: ResearchStoreFake;
  const handle = (request: Request, token: string | undefined = TOKEN) => handleResearchRequest(request, store, token, () => RECEIVED);

  beforeEach(() => {
    store = new ResearchStoreFake();
  });

  it('stores a valid batch', async () => {
    const response = await handle(post(JSON.stringify([EVENT])));
    expect(response.status).toBe(204);
    expect(store.stored).toEqual([{ ...EVENT, receivedAt: RECEIVED.toISOString() }]);
  });

  it.each([
    ['invalid JSON', '{'],
    ['an object', JSON.stringify({ events: [EVENT] })],
    ['too many events', JSON.stringify(Array.from({ length: 51 }, () => EVENT))],
  ])('rejects %s', async (_, body) => {
    expect((await handle(post(body))).status).toBe(400);
    expect(store.stored).toEqual([]);
  });

  it('rejects an oversized body', async () => {
    const response = await handle(post(' '.repeat(MAXIMUM_BODY_BYTES + 1)));
    expect(response.status).toBe(413);
  });

  it('refuses export with the wrong token', async () => {
    expect((await handle(exportWith('Bearer wrong'))).status).toBe(401);
    expect((await handle(exportWith())).status).toBe(401);
  });

  it('refuses export when no token is configured', async () => {
    expect((await handleResearchRequest(exportWith('Bearer '), store, undefined, () => RECEIVED)).status).toBe(503);
    expect((await handle(exportWith(`Bearer ${TOKEN}`), '')).status).toBe(503);
  });

  it('exports every event as CSV', async () => {
    await handle(post(JSON.stringify([EVENT])));
    const response = await handle(exportWith(`Bearer ${TOKEN}`));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('content-disposition')).toMatch(/^attachment; filename=/);
    expect(await response.text()).toContain(EVENT.id);
  });

  it('answers 404 for other paths and 405 for the wrong method', async () => {
    expect((await handle(new Request(`${ORIGIN}/api/other`))).status).toBe(404);
    expect((await handle(new Request(`${ORIGIN}/api/research/events`))).status).toBe(405);
    expect((await handle(new Request(`${ORIGIN}/api/research/export`, { method: 'POST' }))).status).toBe(405);
  });
});
