import { describe, expect, it } from 'vitest';
import { EASY_PROFILE, NORMAL_PROFILE, profileFor } from '../../src/domain/recognition/recognition-profile.model';

describe('recognition profile', () => {
  it('maps each difficulty to its profile', () => {
    expect(profileFor('easy')).toBe(EASY_PROFILE);
    expect(profileFor('normal')).toBe(NORMAL_PROFILE);
  });

  it('keeps today\'s rules as the normal profile', () => {
    expect(NORMAL_PROFILE).toEqual({ handshapeMatchThreshold: 0.85, handshapeHoldMs: 450 });
  });

  it('is more lenient on easy', () => {
    expect(EASY_PROFILE).toEqual({ handshapeMatchThreshold: 0.75, handshapeHoldMs: 250 });
  });
});
