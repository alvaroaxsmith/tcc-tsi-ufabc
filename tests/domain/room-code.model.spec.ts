import { describe, expect, it } from 'vitest';
import { generateRoomCode, normalizeRoomCode, ROOM_CODE_LENGTH } from '../../src/domain/online/room-code.model';
import { seededRandom } from '../support/seeded-random.util';

describe('generateRoomCode', () => {
  it('creates a code of fixed length without ambiguous characters', () => {
    const code = generateRoomCode(seededRandom(3));
    expect(code).toHaveLength(ROOM_CODE_LENGTH);
    expect(code).not.toMatch(/[01IO]/);
  });

  it('creates different codes for different random sources', () => {
    expect(generateRoomCode(seededRandom(1))).not.toBe(generateRoomCode(seededRandom(2)));
  });
});

describe('normalizeRoomCode', () => {
  it('accepts lower case, spaces and dashes typed by people', () => {
    const code = generateRoomCode(seededRandom(5));
    const typed = `${code.slice(0, 3).toLowerCase()} - ${code.slice(3)}`;
    expect(normalizeRoomCode(typed)).toBe(code);
  });

  it('rejects codes with the wrong length or characters', () => {
    expect(normalizeRoomCode('ABC')).toBeNull();
    expect(normalizeRoomCode('ABCDE0')).toBeNull();
  });
});
