import { describe, expect, it } from 'vitest';
import { MAXIMUM_BATCH_SIZE, type ResearchEvent } from '../../src/domain/research/research-event.model';
import {
  acknowledge,
  enqueue,
  MAXIMUM_QUEUED_EVENTS,
  nextBatch,
  shouldDiscardBatch,
} from '../../src/domain/research/research-queue.model';

const eventNumber = (n: number): ResearchEvent => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  participantCode: 'K7M2QXAB',
  stage: 'hub',
  occurredAt: '2026-10-22T12:00:00.000Z',
  type: 'learn_video_played',
  slug: 'calor',
});

const events = (count: number, from = 0) => Array.from({ length: count }, (_, i) => eventNumber(from + i));

describe('research queue', () => {
  it('appends new events after the queued ones', () => {
    expect(enqueue(events(2), events(1, 2))).toEqual(events(3));
  });

  it('keeps only the newest events when the queue is full', () => {
    const queue = enqueue(events(MAXIMUM_QUEUED_EVENTS), events(1, MAXIMUM_QUEUED_EVENTS));
    expect(queue).toHaveLength(MAXIMUM_QUEUED_EVENTS);
    expect(queue[0]).toEqual(eventNumber(1));
  });

  it('sends the oldest events first, one batch at a time', () => {
    expect(nextBatch(events(120))).toEqual(events(MAXIMUM_BATCH_SIZE));
  });

  it('removes only the events that were sent', () => {
    expect(acknowledge(events(3), [eventNumber(1).id])).toEqual([eventNumber(0), eventNumber(2)]);
  });

  it.each([200, 204, 400, 413])('discards a batch answered with %i', (status) => {
    expect(shouldDiscardBatch(status)).toBe(true);
  });

  it.each([0, 401, 403, 404, 405, 408, 429, 500, 503])('keeps a batch answered with %i to send again', (status) => {
    expect(shouldDiscardBatch(status)).toBe(false);
  });
});
