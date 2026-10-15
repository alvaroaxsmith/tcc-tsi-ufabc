export type CancelScheduled = () => void;

export interface Scheduler {
  schedule(callback: () => void, delayMs: number): CancelScheduled;
}
