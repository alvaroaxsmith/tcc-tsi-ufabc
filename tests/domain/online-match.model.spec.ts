import { describe, expect, it } from 'vitest';
import {
  MAXIMUM_ONLINE_PLAYERS,
  advanceMatch,
  backToLobby,
  closeRound,
  createMatch,
  isRoundComplete,
  joinMatch,
  joinRefusal,
  leaveMatch,
  revealNextCard,
  sanitizeNickname,
  startMatch,
  submitScore,
  toggleMatchResult,
  type OnlineMatch,
} from '../../src/domain/online/online-match.model';
import { seededRandom } from '../support/seeded-random.util';

const SLUGS = ['a', 'b', 'c', 'd'];
const hit = { stars: 3, correct: true };

const lobby = (): OnlineMatch => joinMatch(createMatch('host', 'Ana'), 'guest', 'Bia');
const signing = (): OnlineMatch => revealNextCard(startMatch(lobby(), SLUGS, 2, 'normal', seededRandom(1)));

describe('lobby', () => {
  it('starts with the host as the first player', () => {
    expect(createMatch('host', 'Ana').players).toEqual([{ id: 'host', nickname: 'Ana', connected: true }]);
  });

  it('adds guests in the order they arrive', () => {
    expect(lobby().players.map((p) => p.nickname)).toEqual(['Ana', 'Bia']);
  });

  it('refuses guests when the room is full', () => {
    let match = createMatch('host', 'Ana');
    for (let i = 1; i < MAXIMUM_ONLINE_PLAYERS; i++) match = joinMatch(match, `p${i}`, `P${i}`);
    expect(joinRefusal(match, 'late')).toBe('full');
    expect(joinMatch(match, 'late', 'Late').players).toHaveLength(MAXIMUM_ONLINE_PLAYERS);
  });

  it('refuses new guests after the game started', () => {
    expect(joinRefusal(startMatch(lobby(), SLUGS, 2, 'normal', seededRandom(1)), 'late')).toBe('alreadyStarted');
  });

  it('removes a guest who leaves the lobby', () => {
    expect(leaveMatch(lobby(), 'guest').players.map((p) => p.id)).toEqual(['host']);
  });

  it('keeps a guest who leaves during the game, marked as disconnected', () => {
    const match = leaveMatch(signing(), 'guest');
    expect(match.players.find((p) => p.id === 'guest')?.connected).toBe(false);
  });
});

describe('sanitizeNickname', () => {
  it('trims, collapses spaces and limits the length', () => {
    expect(sanitizeNickname('  Coruja    Sábia  ', 'X')).toBe('Coruja Sábia');
    expect(sanitizeNickname('a'.repeat(50), 'X')).toHaveLength(20);
  });

  it('falls back when the nickname is empty', () => {
    expect(sanitizeNickname('   ', 'Jogador 2')).toBe('Jogador 2');
  });
});

describe('rounds', () => {
  it('uses every player in the challenge', () => {
    expect(startMatch(lobby(), SLUGS, 2, 'normal', seededRandom(1)).challenge?.players.map((p) => p.name)).toEqual(['Ana', 'Bia']);
  });

  it('numbers each revealed card as a new round', () => {
    expect(signing().round).toBe(1);
  });

  it('completes the round when every connected player submitted', () => {
    let match = submitScore(signing(), 'host', 1, hit);
    expect(isRoundComplete(match)).toBe(false);
    match = submitScore(match, 'guest', 1, hit);
    expect(isRoundComplete(match)).toBe(true);
  });

  it('does not wait for a player who disconnected', () => {
    const match = submitScore(leaveMatch(signing(), 'guest'), 'host', 1, hit);
    expect(isRoundComplete(match)).toBe(true);
  });

  it('ignores scores for an old round, from strangers or sent twice', () => {
    let match = submitScore(signing(), 'host', 0, hit);
    match = submitScore(match, 'stranger', 1, hit);
    expect(match.submitted).toEqual({});
    match = submitScore(match, 'host', 1, hit);
    expect(submitScore(match, 'host', 1, { stars: 0, correct: false }).submitted.host).toEqual(hit);
  });

  it('scores missing players as misses when the round closes', () => {
    const match = closeRound(submitScore(signing(), 'host', 1, hit));
    expect(match.challenge?.phase).toBe('revealing');
    expect(match.challenge?.players.map((p) => p.score)).toEqual([3, 0]);
  });

  it('lets the host correct a result and move to the next card', () => {
    const revealed = closeRound(submitScore(signing(), 'host', 1, hit));
    expect(toggleMatchResult(revealed, 1).challenge?.outcomes[1]?.correct).toBe(true);
    expect(advanceMatch(revealed).challenge?.phase).toBe('waitingCard');
  });

  it('returns to the lobby with only the connected players', () => {
    const match = backToLobby(leaveMatch(signing(), 'guest'));
    expect(match.challenge).toBeNull();
    expect(match.players.map((p) => p.id)).toEqual(['host']);
  });

  it('starts the match with the host\'s cards and difficulty', () => {
    const match = startMatch(lobby(), SLUGS, 2, 'easy', seededRandom(1));
    expect(match.difficulty).toBe('easy');
    expect(match.challenge!.deck.every((slug) => SLUGS.includes(slug))).toBe(true);
  });
});
