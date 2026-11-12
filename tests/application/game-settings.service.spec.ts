import { beforeEach, describe, expect, it } from 'vitest';
import { GameSettingsService } from '../../src/application/services/game-settings.service';
import { DECKS } from '../../src/domain/decks/deck-catalog.data';
import { EASY_PROFILE, NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import { ALPHABET_DECK } from '../../src/domain/glossary/alphabet-deck.data';
import { SettingsStoreFake } from '../support/settings-store.fake';

describe('GameSettingsService', () => {
  let store: SettingsStoreFake;

  beforeEach(() => {
    store = new SettingsStoreFake();
  });

  it('loads the saved settings', () => {
    store.saved = { activeDeckIds: ['science'], difficulty: 'normal' };
    expect(new GameSettingsService(store, DECKS).settings.difficulty).toBe('normal');
  });

  it('saves every change', () => {
    const service = new GameSettingsService(store, DECKS);
    service.setDifficulty('normal');
    expect(store.saved).toEqual({ activeDeckIds: ['alphabet'], difficulty: 'normal' });
  });

  it('follows the difficulty when choosing the recognition profile', () => {
    const service = new GameSettingsService(store, DECKS);
    expect(service.profile()).toBe(EASY_PROFILE);
    service.setDifficulty('normal');
    expect(service.profile()).toBe(NORMAL_PROFILE);
  });

  it('plays the terms of the active decks', () => {
    expect(new GameSettingsService(store, DECKS).activeTerms()).toEqual([...ALPHABET_DECK]);
  });
});
