import type { GameSettings } from '../../domain/decks/game-settings.model';

export interface SettingsStore {
  load(): unknown;
  save(settings: GameSettings): void;
}
