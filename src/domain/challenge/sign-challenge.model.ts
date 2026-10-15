export type ChallengePlayer = { name: string; score: number; streak: number; bestStreak: number };

export type RoundScore = { stars: number; correct: boolean };

export type RoundOutcome = RoundScore & { detected: RoundScore; refereeAdjusted: boolean; points: number; streak: number };

export type ChallengePhase = 'waitingCard' | 'signing' | 'revealing' | 'finished';

export type SignChallenge = {
  deck: string[];
  cardIndex: number;
  players: ChallengePlayer[];
  playersBeforeRound: ChallengePlayer[];
  outcomes: RoundOutcome[];
  phase: ChallengePhase;
};

export const DEFAULT_DECK_SIZE = 6;
export const MAXIMUM_DECK_SIZE = 8;
export const MAXIMUM_PLAYERS = 4;
const STREAK_BONUS_PER_CARD = 1;
export const REFEREE_ACCEPTED_MINIMUM_STARS = 2;
export const NO_SCORE: RoundScore = { stars: 0, correct: false };

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
}

export function startChallenge(
  cardSlugs: readonly string[],
  playerNames: readonly string[],
  deckSize: number,
  random: () => number,
  maximumPlayers = MAXIMUM_PLAYERS,
): SignChallenge {
  if (playerNames.length === 0) throw new Error('A sign challenge needs at least one player');
  const players = playerNames.slice(0, maximumPlayers).map((name) => ({ name, score: 0, streak: 0, bestStreak: 0 }));
  return {
    deck: shuffle(cardSlugs, random).slice(0, Math.min(deckSize, MAXIMUM_DECK_SIZE)),
    cardIndex: 0,
    players,
    playersBeforeRound: players,
    outcomes: [],
    phase: 'waitingCard',
  };
}

export const currentCard = (challenge: SignChallenge): string | null =>
  challenge.phase === 'finished' ? null : (challenge.deck[challenge.cardIndex] ?? null);

export function revealCard(challenge: SignChallenge): SignChallenge {
  if (challenge.phase !== 'waitingCard') return challenge;
  return { ...challenge, phase: 'signing', playersBeforeRound: challenge.players, outcomes: [] };
}

export const pointsFor = (stars: number, correct: boolean, streak: number): number =>
  stars + (correct ? STREAK_BONUS_PER_CARD * (streak - 1) : 0);

function refereeDecision(detected: RoundScore, refereeAdjusted: boolean): RoundScore {
  if (!refereeAdjusted) return detected;
  const correct = !detected.correct;
  return { correct, stars: correct ? Math.max(detected.stars, REFEREE_ACCEPTED_MINIMUM_STARS) : 0 };
}

function applyOutcome(player: ChallengePlayer, detected: RoundScore, refereeAdjusted: boolean) {
  const score = refereeDecision(detected, refereeAdjusted);
  const streak = score.correct ? player.streak + 1 : 0;
  const points = pointsFor(score.stars, score.correct, streak);
  const outcome: RoundOutcome = { ...score, detected, refereeAdjusted, points, streak };
  const updated: ChallengePlayer = {
    ...player,
    score: player.score + points,
    streak,
    bestStreak: Math.max(player.bestStreak, streak),
  };
  return { outcome, updated };
}

function scoreRound(challenge: SignChallenge, detected: RoundScore[], adjusted: boolean[]): SignChallenge {
  const results = challenge.playersBeforeRound.map((player, index) =>
    applyOutcome(player, detected[index] ?? NO_SCORE, adjusted[index] ?? false),
  );
  return {
    ...challenge,
    players: results.map((result) => result.updated),
    outcomes: results.map((result) => result.outcome),
    phase: 'revealing',
  };
}

export function recordRound(challenge: SignChallenge, detected: RoundScore[]): SignChallenge {
  if (challenge.phase !== 'signing') return challenge;
  return scoreRound(challenge, detected, []);
}

export function toggleCorrect(challenge: SignChallenge, playerIndex: number): SignChallenge {
  const outcome = challenge.outcomes[playerIndex];
  if (challenge.phase !== 'revealing' || !outcome) return challenge;
  const detected = challenge.outcomes.map((o) => o.detected);
  const adjusted = challenge.outcomes.map((o, index) => (index === playerIndex ? !o.refereeAdjusted : o.refereeAdjusted));
  return scoreRound(challenge, detected, adjusted);
}

export function nextCard(challenge: SignChallenge): SignChallenge {
  if (challenge.phase !== 'revealing') return challenge;
  const cardIndex = challenge.cardIndex + 1;
  const isOver = cardIndex >= challenge.deck.length;
  return { ...challenge, cardIndex, outcomes: [], phase: isOver ? 'finished' : 'waitingCard' };
}

export function winners(challenge: SignChallenge): ChallengePlayer[] {
  const best = Math.max(...challenge.players.map((player) => player.score));
  return challenge.players.filter((player) => player.score === best);
}
