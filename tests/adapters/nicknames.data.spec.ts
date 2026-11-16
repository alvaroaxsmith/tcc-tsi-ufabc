import { describe, expect, it } from 'vitest';
import { nicknameInitial } from '../../src/adapters/driving/web/shared/nicknames.data';

describe('nickname initial', () => {
  it('takes the first letter in upper case', () => {
    expect(nicknameInitial('onça Veloz')).toBe('O');
  });

  it('ignores leading spaces', () => {
    expect(nicknameInitial('  tatu')).toBe('T');
  });

  it('keeps a whole emoji instead of half of it', () => {
    expect(nicknameInitial('🦜 Arara')).toBe('🦜');
  });

  it('shows a question mark for an empty nickname', () => {
    expect(nicknameInitial('   ')).toBe('?');
  });
});
