import { MAXIMUM_BATCH_SIZE, type ResearchEvent } from './research-event.model';

export const MAXIMUM_QUEUED_EVENTS = 5000;
const RETRYABLE_STATUSES: readonly number[] = [408, 429];
const HTTP_OK_MINIMUM = 200;
const HTTP_SERVER_ERROR_MINIMUM = 500;

export const enqueue = (queue: readonly ResearchEvent[], events: readonly ResearchEvent[]): ResearchEvent[] =>
  [...queue, ...events].slice(-MAXIMUM_QUEUED_EVENTS);

export const nextBatch = (queue: readonly ResearchEvent[]): ResearchEvent[] => queue.slice(0, MAXIMUM_BATCH_SIZE);

export function acknowledge(queue: readonly ResearchEvent[], sentIds: readonly string[]): ResearchEvent[] {
  const sent = new Set(sentIds);
  return queue.filter((event) => !sent.has(event.id));
}

export const shouldDiscardBatch = (httpStatus: number): boolean =>
  httpStatus >= HTTP_OK_MINIMUM && httpStatus < HTTP_SERVER_ERROR_MINIMUM && !RETRYABLE_STATUSES.includes(httpStatus);
