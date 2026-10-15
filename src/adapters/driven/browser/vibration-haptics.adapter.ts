import type { Haptics } from '../../../application/ports/haptics.port';

const CELEBRATION_PATTERN_MS = [80, 60, 80, 60, 160];
const WARNING_PATTERN_MS = [250];

const vibrate = (pattern: number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
};

export class VibrationHapticsAdapter implements Haptics {
  celebrate(): void {
    vibrate(CELEBRATION_PATTERN_MS);
  }

  warn(): void {
    vibrate(WARNING_PATTERN_MS);
  }
}
