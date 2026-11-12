import type { SettingsStore } from '../../../application/ports/settings-store.port';
import type { GameSettings } from '../../../domain/decks/game-settings.model';

const SETTINGS_KEY = 'science-signs.settings';

export class LocalStorageSettingsStore implements SettingsStore {
  load(): unknown {
    try {
      return JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null');
    } catch {
      return null;
    }
  }

  save(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error(error);
    }
  }
}
