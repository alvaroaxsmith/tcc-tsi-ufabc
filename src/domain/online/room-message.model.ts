import { DIFFICULTIES, type Difficulty } from '../recognition/recognition-profile.model';
import { MAXIMUM_STARS } from '../recognition/sign-evaluator.service';
import type { RoundScore } from '../challenge/sign-challenge.model';
import type { JoinRefusal, OnlineMatch } from './online-match.model';

export type RoomMessage =
  | { type: 'hello'; nickname: string }
  | { type: 'state'; match: OnlineMatch }
  | { type: 'score'; round: number; score: RoundScore }
  | { type: 'refused'; reason: JoinRefusal };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isScore = (value: unknown): value is RoundScore =>
  isObject(value) &&
  Number.isInteger(value.stars) &&
  (value.stars as number) >= 0 &&
  (value.stars as number) <= MAXIMUM_STARS &&
  typeof value.correct === 'boolean';

const isMatch = (value: unknown): value is OnlineMatch =>
  isObject(value) &&
  typeof value.hostId === 'string' &&
  Array.isArray(value.players) &&
  typeof value.round === 'number' &&
  DIFFICULTIES.includes(value.difficulty as Difficulty);

export function parseRoomMessage(value: unknown): RoomMessage | null {
  if (!isObject(value)) return null;
  switch (value.type) {
    case 'hello':
      return typeof value.nickname === 'string' ? { type: 'hello', nickname: value.nickname } : null;
    case 'state':
      return isMatch(value.match) ? { type: 'state', match: value.match } : null;
    case 'score':
      return Number.isInteger(value.round) && isScore(value.score)
        ? { type: 'score', round: value.round as number, score: { stars: value.score.stars, correct: value.score.correct } }
        : null;
    case 'refused':
      return value.reason === 'full' || value.reason === 'alreadyStarted' ? { type: 'refused', reason: value.reason } : null;
    default:
      return null;
  }
}
