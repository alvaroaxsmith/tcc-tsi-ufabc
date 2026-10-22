import { describe, expect, it } from 'vitest';
import {
  generateParticipantCode,
  normalizeParticipantCode,
  PARTICIPANT_CODE_LENGTH,
} from '../../src/domain/research/participant-code.model';
import { seededRandom } from '../support/seeded-random.util';

describe('participant code', () => {
  it('creates codes of eight unambiguous characters', () => {
    const code = generateParticipantCode(seededRandom(2));
    expect(code).toHaveLength(PARTICIPANT_CODE_LENGTH);
    expect(normalizeParticipantCode(code)).toBe(code);
  });

  it('normalizes a code pasted with lower case, spaces and dashes', () => {
    expect(normalizeParticipantCode('k7m2 qx-ab')).toBe('K7M2QXAB');
  });

  it('rejects room-sized codes and ambiguous characters', () => {
    expect(normalizeParticipantCode('K7M2QX')).toBeNull();
    expect(normalizeParticipantCode('K7M2QXA0')).toBeNull();
    expect(normalizeParticipantCode('K7M2QXAO')).toBeNull();
  });
});
