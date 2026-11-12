import type { SettingsStore } from '../../src/application/ports/settings-store.port';
import type { GameSettings } from '../../src/domain/decks/game-settings.model';

export class SettingsStoreFake implements SettingsStore {
  saved: unknown = null;

  load(): unknown {
    return this.saved;
  }

  save(settings: GameSettings): void {
    this.saved = settings;
  }
}
