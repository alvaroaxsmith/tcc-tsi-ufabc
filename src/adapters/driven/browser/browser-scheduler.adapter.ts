import type { CancelScheduled, Scheduler } from '../../../application/ports/scheduler.port';

export class BrowserSchedulerAdapter implements Scheduler {
  schedule(callback: () => void, delayMs: number): CancelScheduled {
    const handle = window.setTimeout(callback, delayMs);
    return () => window.clearTimeout(handle);
  }
}
