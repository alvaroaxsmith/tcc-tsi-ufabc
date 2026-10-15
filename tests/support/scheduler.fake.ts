import type { CancelScheduled, Scheduler } from '../../src/application/ports/scheduler.port';

export class SchedulerFake implements Scheduler {
  private pending: { callback: () => void; delayMs: number }[] = [];

  schedule(callback: () => void, delayMs: number): CancelScheduled {
    const task = { callback, delayMs };
    this.pending.push(task);
    return () => {
      this.pending = this.pending.filter((other) => other !== task);
    };
  }

  get pendingDelays(): number[] {
    return this.pending.map((task) => task.delayMs);
  }

  runAll(): void {
    const tasks = this.pending;
    this.pending = [];
    tasks.forEach((task) => task.callback());
  }
}
