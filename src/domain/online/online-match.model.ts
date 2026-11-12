import {
  NO_SCORE,
  nextCard,
  recordRound,
  revealCard,
  startChallenge,
  toggleCorrect,
  type RoundScore,
  type SignChallenge,
} from '../challenge/sign-challenge.model';
import type { Difficulty } from '../recognition/recognition-profile.model';

export type MatchPlayer = { id: string; nickname: string; connected: boolean };

export type OnlineMatch = {
  hostId: string;
  players: MatchPlayer[];
  challenge: SignChallenge | null;
  round: number;
  submitted: Record<string, RoundScore>;
  difficulty: Difficulty;
};

export type JoinRefusal = 'full' | 'alreadyStarted';

export const MAXIMUM_ONLINE_PLAYERS = 8;

const NICKNAME_MAXIMUM_LENGTH = 20;

export const sanitizeNickname = (nickname: string, fallback: string): string =>
  nickname.replace(/\s+/g, ' ').trim().slice(0, NICKNAME_MAXIMUM_LENGTH) || fallback;

export function createMatch(hostId: string, hostNickname: string, difficulty: Difficulty = 'normal'): OnlineMatch {
  return {
    hostId,
    players: [{ id: hostId, nickname: hostNickname, connected: true }],
    challenge: null,
    round: 0,
    submitted: {},
    difficulty,
  };
}

export const isInLobby = (match: OnlineMatch): boolean => match.challenge === null;

export function joinRefusal(match: OnlineMatch, playerId: string): JoinRefusal | null {
  if (match.players.some((player) => player.id === playerId)) return null;
  if (!isInLobby(match)) return 'alreadyStarted';
  if (match.players.length >= MAXIMUM_ONLINE_PLAYERS) return 'full';
  return null;
}

export function joinMatch(match: OnlineMatch, playerId: string, nickname: string): OnlineMatch {
  if (joinRefusal(match, playerId)) return match;
  const known = match.players.some((player) => player.id === playerId);
  const players = known
    ? match.players.map((player) => (player.id === playerId ? { ...player, nickname, connected: true } : player))
    : [...match.players, { id: playerId, nickname, connected: true }];
  return { ...match, players };
}

export function leaveMatch(match: OnlineMatch, playerId: string): OnlineMatch {
  if (isInLobby(match)) return { ...match, players: match.players.filter((player) => player.id !== playerId) };
  return { ...match, players: match.players.map((player) => (player.id === playerId ? { ...player, connected: false } : player)) };
}

export function startMatch(
  match: OnlineMatch,
  cardSlugs: readonly string[],
  deckSize: number,
  difficulty: Difficulty,
  random: () => number,
): OnlineMatch {
  if (!isInLobby(match)) return match;
  const nicknames = match.players.map((player) => player.nickname);
  const challenge = startChallenge(cardSlugs, nicknames, deckSize, random, MAXIMUM_ONLINE_PLAYERS);
  return { ...match, challenge, round: 0, submitted: {}, difficulty };
}

function withChallenge(match: OnlineMatch, update: (challenge: SignChallenge) => SignChallenge): OnlineMatch {
  return match.challenge ? { ...match, challenge: update(match.challenge) } : match;
}

export function revealNextCard(match: OnlineMatch): OnlineMatch {
  if (match.challenge?.phase !== 'waitingCard') return match;
  return { ...withChallenge(match, revealCard), round: match.round + 1, submitted: {} };
}

export const isSigning = (match: OnlineMatch): boolean => match.challenge?.phase === 'signing';

export function submitScore(match: OnlineMatch, playerId: string, round: number, score: RoundScore): OnlineMatch {
  const isPlayer = match.players.some((player) => player.id === playerId);
  if (!isSigning(match) || round !== match.round || !isPlayer || playerId in match.submitted) return match;
  return { ...match, submitted: { ...match.submitted, [playerId]: score } };
}

export const isRoundComplete = (match: OnlineMatch): boolean =>
  isSigning(match) && match.players.filter((player) => player.connected).every((player) => player.id in match.submitted);

export function closeRound(match: OnlineMatch): OnlineMatch {
  if (!isSigning(match)) return match;
  const scores = match.players.map((player) => match.submitted[player.id] ?? NO_SCORE);
  return withChallenge(match, (challenge) => recordRound(challenge, scores));
}

export const toggleMatchResult = (match: OnlineMatch, playerIndex: number): OnlineMatch =>
  withChallenge(match, (challenge) => toggleCorrect(challenge, playerIndex));

export const advanceMatch = (match: OnlineMatch): OnlineMatch => withChallenge(match, nextCard);

export const backToLobby = (match: OnlineMatch): OnlineMatch => ({
  ...match,
  players: match.players.filter((player) => player.connected),
  challenge: null,
  round: 0,
  submitted: {},
});
