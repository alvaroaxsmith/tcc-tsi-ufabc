import type { ResearchLog } from '../../../application/ports/research-log.port';
import { parseResearchEvent, type ResearchEvent } from '../../../domain/research/research-event.model';
import { acknowledge, enqueue, nextBatch, shouldDiscardBatch } from '../../../domain/research/research-queue.model';

const QUEUE_KEY = 'science-signs.research.queue';
const RETRY_DELAY_MS = 30_000;
const NETWORK_FAILURE_STATUS = 0;

export class HttpResearchLog implements ResearchLog {
  private isFlushing = false;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly endpoint = '/api/research/events') {
    window.addEventListener('online', () => void this.flush());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void this.flush();
    });
    if (this.loadQueue().length > 0) void this.flush();
  }

  append(events: readonly ResearchEvent[]): void {
    this.saveQueue(enqueue(this.loadQueue(), events));
    if (!this.retryTimer) void this.flush();
  }

  private async flush(): Promise<void> {
    if (this.isFlushing) return;
    this.isFlushing = true;
    try {
      await this.sendQueuedBatches();
    } finally {
      this.isFlushing = false;
    }
  }

  private async sendQueuedBatches(): Promise<void> {
    for (let batch = nextBatch(this.loadQueue()); batch.length > 0; batch = nextBatch(this.loadQueue())) {
      const status = await this.send(batch);
      if (!shouldDiscardBatch(status)) return this.scheduleRetry();
      this.saveQueue(
        acknowledge(
          this.loadQueue(),
          batch.map((event) => event.id),
        ),
      );
    }
  }

  private async send(batch: readonly ResearchEvent[]): Promise<number> {
    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(batch),
      });
      return response.status;
    } catch {
      return NETWORK_FAILURE_STATUS;
    }
  }

  private scheduleRetry(): void {
    if (this.retryTimer) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.flush();
    }, RETRY_DELAY_MS);
  }

  private loadQueue(): ResearchEvent[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]');
      return Array.isArray(stored) ? stored.map(parseResearchEvent).filter((event): event is ResearchEvent => event !== null) : [];
    } catch {
      return [];
    }
  }

  private saveQueue(queue: readonly ResearchEvent[]): void {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error(error);
    }
  }
}
