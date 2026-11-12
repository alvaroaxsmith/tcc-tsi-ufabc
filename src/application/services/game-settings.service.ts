import type { Deck } from '../../domain/decks/deck.model';
import { activeTerms, parseGameSettings, toggleDeck, type GameSettings } from '../../domain/decks/game-settings.model';
import type { GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import { profileFor, type Difficulty, type RecognitionProfile } from '../../domain/recognition/recognition-profile.model';
import type { SettingsStore } from '../ports/settings-store.port';

export class GameSettingsService {
  private state: GameSettings;

  constructor(
    private readonly store: SettingsStore,
    private readonly decks: readonly Deck[],
  ) {
    this.state = parseGameSettings(store.load(), decks);
  }

  get settings(): GameSettings {
    return this.state;
  }

  toggleDeck(deckId: string): GameSettings {
    return this.save(toggleDeck(this.state, deckId, this.decks));
  }

  setDifficulty(difficulty: Difficulty): GameSettings {
    return this.save({ ...this.state, difficulty });
  }

  activeTerms(): GlossaryTerm[] {
    return activeTerms(this.state, this.decks);
  }

  profile(): RecognitionProfile {
    return profileFor(this.state.difficulty);
  }

  private save(settings: GameSettings): GameSettings {
    this.state = settings;
    this.store.save(settings);
    return settings;
  }
}
