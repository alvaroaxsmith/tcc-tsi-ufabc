import { describe, expect, it } from 'vitest';
import {
  MAXIMUM_DECK_SIZE,
  REFEREE_ACCEPTED_MINIMUM_STARS,
  currentCard,
  nextCard,
  pointsFor,
  recordRound,
  revealCard,
  startChallenge,
  toggleCorrect,
  winners,
  type RoundScore,
  type SignChallenge,
} from '../../src/domain/challenge/sign-challenge.model';
import { seededRandom } from '../support/seeded-random.util';

const SLUGS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const hit: RoundScore = { stars: 3, correct: true };
const partial: RoundScore = { stars: 2, correct: false };
const miss: RoundScore = { stars: 0, correct: false };

const newChallenge = (deckSize = 3, players = ['Ana', 'Bia']) => startChallenge(SLUGS, players, deckSize, seededRandom(4));

function playRound(state: SignChallenge, scores: RoundScore[]): SignChallenge {
  return recordRound(revealCard(state), scores);
}

describe('startChallenge', () => {
  it('draws a short deck of distinct cards', () => {
    const challenge = newChallenge(4);
    expect(challenge.deck).toHaveLength(4);
    expect(new Set(challenge.deck).size).toBe(4);
  });

  it('never deals more than the maximum deck size or the available cards', () => {
    expect(newChallenge(50).deck).toHaveLength(MAXIMUM_DECK_SIZE);
    expect(startChallenge(['a', 'b'], ['Ana'], 6, seededRandom(1)).deck).toHaveLength(2);
  });

  it('starts waiting for the first card with zeroed scores', () => {
    const challenge = newChallenge();
    expect(challenge.phase).toBe('waitingCard');
    expect(challenge.players.every((p) => p.score === 0 && p.streak === 0)).toBe(true);
  });

  it('requires at least one player', () => {
    expect(() => startChallenge(SLUGS, [], 3, seededRandom(1))).toThrow();
  });
});

describe('revealCard', () => {
  it('turns the top card and opens the signing window', () => {
    const challenge = revealCard(newChallenge());
    expect(challenge.phase).toBe('signing');
    expect(currentCard(challenge)).toBe(challenge.deck[0]);
  });

  it('does nothing outside the waiting phase', () => {
    const signing = revealCard(newChallenge());
    expect(revealCard(signing)).toBe(signing);
  });
});

describe('pointsFor', () => {
  it('gives one point per star and a growing bonus for consecutive hits', () => {
    expect(pointsFor(3, true, 1)).toBe(3);
    expect(pointsFor(3, true, 2)).toBe(4);
    expect(pointsFor(3, true, 3)).toBe(5);
  });

  it('gives only the stars when the sign was not accepted', () => {
    expect(pointsFor(2, false, 0)).toBe(2);
  });
});

describe('recordRound', () => {
  it('scores every player and shows the reveal', () => {
    const challenge = playRound(newChallenge(), [hit, partial]);
    expect(challenge.phase).toBe('revealing');
    expect(challenge.players.map((p) => p.score)).toEqual([3, 2]);
  });

  it('grows the streak on a hit and resets it on a miss', () => {
    let challenge = playRound(newChallenge(), [hit, hit]);
    challenge = playRound(nextCard(challenge), [hit, miss]);
    expect(challenge.players.map((p) => p.streak)).toEqual([2, 0]);
    expect(challenge.players[0]!.score).toBe(3 + 4);
    expect(challenge.players[0]!.bestStreak).toBe(2);
  });

  it('treats missing scores as misses', () => {
    expect(playRound(newChallenge(), [hit]).players[1]!.score).toBe(0);
  });
});

describe('toggleCorrect', () => {
  it('lets a referee accept a sign the camera missed, worth at least two stars', () => {
    const challenge = toggleCorrect(playRound(newChallenge(), [hit, miss]), 1);
    expect(challenge.outcomes[1]!).toMatchObject({ correct: true, refereeAdjusted: true, stars: REFEREE_ACCEPTED_MINIMUM_STARS });
    expect(challenge.players[1]!.score).toBe(REFEREE_ACCEPTED_MINIMUM_STARS);
    expect(challenge.players[1]!.streak).toBe(1);
  });

  it('lets a referee reject a sign the camera accepted by mistake, worth no points', () => {
    const challenge = toggleCorrect(playRound(newChallenge(), [hit, miss]), 0);
    expect(challenge.outcomes[0]!).toMatchObject({ correct: false, stars: 0, points: 0 });
    expect(challenge.players[0]!.streak).toBe(0);
  });

  it('recomputes the score from the start of the round when toggled twice', () => {
    const scored = playRound(newChallenge(), [hit, partial]);
    expect(toggleCorrect(toggleCorrect(scored, 0), 0).players).toEqual(scored.players);
  });

  it('does nothing outside the reveal', () => {
    const challenge = newChallenge();
    expect(toggleCorrect(challenge, 0)).toBe(challenge);
  });
});

describe('nextCard', () => {
  it('moves to the next card', () => {
    const challenge = nextCard(playRound(newChallenge(), [hit, hit]));
    expect(challenge.phase).toBe('waitingCard');
    expect(challenge.cardIndex).toBe(1);
  });

  it('finishes after the last card', () => {
    let challenge = newChallenge(2);
    challenge = nextCard(playRound(challenge, [hit, miss]));
    challenge = nextCard(playRound(challenge, [hit, miss]));
    expect(challenge.phase).toBe('finished');
    expect(currentCard(challenge)).toBeNull();
  });
});

describe('winners', () => {
  it('returns every player tied at the top', () => {
    const challenge = playRound(newChallenge(), [hit, hit]);
    expect(winners(challenge).map((p) => p.name)).toEqual(['Ana', 'Bia']);
  });
});
