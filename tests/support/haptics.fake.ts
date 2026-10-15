import type { Haptics } from '../../src/application/ports/haptics.port';

export class HapticsFake implements Haptics {
  readonly events: Array<'celebrate' | 'warn'> = [];

  celebrate(): void {
    this.events.push('celebrate');
  }

  warn(): void {
    this.events.push('warn');
  }
}
