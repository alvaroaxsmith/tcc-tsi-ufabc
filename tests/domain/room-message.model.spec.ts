import { describe, expect, it } from 'vitest';
import { createMatch } from '../../src/domain/online/online-match.model';
import { parseRoomMessage } from '../../src/domain/online/room-message.model';

describe('parseRoomMessage', () => {
  it('accepts well-formed messages', () => {
    expect(parseRoomMessage({ type: 'hello', nickname: 'Bia' })).toEqual({ type: 'hello', nickname: 'Bia' });
    expect(parseRoomMessage({ type: 'score', round: 2, score: { stars: 3, correct: true } })).toEqual({
      type: 'score',
      round: 2,
      score: { stars: 3, correct: true },
    });
    expect(parseRoomMessage({ type: 'state', match: createMatch('h', 'Ana') })?.type).toBe('state');
    expect(parseRoomMessage({ type: 'refused', reason: 'full' })).toEqual({ type: 'refused', reason: 'full' });
  });

  it('rejects a state without a valid difficulty', () => {
    const { difficulty: _, ...withoutDifficulty } = createMatch('h', 'Ana');
    expect(parseRoomMessage({ type: 'state', match: withoutDifficulty })).toBeNull();
    expect(parseRoomMessage({ type: 'state', match: { ...createMatch('h', 'Ana'), difficulty: 'hard' } })).toBeNull();
  });

  it('rejects scores that a cheating peer could invent', () => {
    expect(parseRoomMessage({ type: 'score', round: 1, score: { stars: 99, correct: true } })).toBeNull();
    expect(parseRoomMessage({ type: 'score', round: 1, score: { stars: 1.5, correct: true } })).toBeNull();
    expect(parseRoomMessage({ type: 'score', round: '1', score: { stars: 1, correct: true } })).toBeNull();
  });

  it('drops extra fields from scores', () => {
    const parsed = parseRoomMessage({ type: 'score', round: 1, score: { stars: 1, correct: false, points: 1000 } });
    expect(parsed).toEqual({ type: 'score', round: 1, score: { stars: 1, correct: false } });
  });

  it('rejects unknown or malformed messages', () => {
    expect(parseRoomMessage(null)).toBeNull();
    expect(parseRoomMessage('hello')).toBeNull();
    expect(parseRoomMessage({ type: 'unknown' })).toBeNull();
    expect(parseRoomMessage({ type: 'hello', nickname: 42 })).toBeNull();
  });
});
