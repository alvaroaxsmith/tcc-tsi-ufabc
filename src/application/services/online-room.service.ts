import { currentCard } from '../../domain/challenge/sign-challenge.model';
import { findTerm, type GlossaryTerm } from '../../domain/glossary/glossary-term.model';
import {
  advanceMatch,
  backToLobby,
  closeRound,
  createMatch,
  isRoundComplete,
  isSigning,
  joinMatch,
  joinRefusal,
  leaveMatch,
  revealNextCard,
  sanitizeNickname,
  startMatch,
  submitScore,
  toggleMatchResult,
  type JoinRefusal,
  type OnlineMatch,
} from '../../domain/online/online-match.model';
import { generateRoomCode, normalizeRoomCode } from '../../domain/online/room-code.model';
import { parseRoomMessage, type RoomMessage } from '../../domain/online/room-message.model';
import { profileFor, type Difficulty } from '../../domain/recognition/recognition-profile.model';
import { evaluateSign, type SignEvaluation } from '../../domain/recognition/sign-evaluator.service';
import type { Haptics } from '../ports/haptics.port';
import type { RoomConnection, RoomTransport } from '../ports/room-transport.port';
import type { CancelScheduled, Scheduler } from '../ports/scheduler.port';
import type { CaptureProgressListener, SignCapture } from '../ports/sign-capture.port';
import { SIGNING_COUNTDOWN_SECONDS, SIGNING_WINDOW_MS } from './capture-requests.data';

export type OnlineRole = 'host' | 'guest';

export type OnlineStatus = 'idle' | 'connecting' | 'connected' | 'refused' | 'unreachable' | 'hostLeft';

export type OnlineRoomSnapshot = {
  role: OnlineRole | null;
  status: OnlineStatus;
  roomCode: string | null;
  selfId: string | null;
  match: OnlineMatch | null;
  refusal: JoinRefusal | null;
  hasSignedThisRound: boolean;
  lastEvaluation: SignEvaluation | null;
};

export type OnlineRoomListener = (snapshot: OnlineRoomSnapshot) => void;

export const ROUND_TIMEOUT_MS = SIGNING_WINDOW_MS + 6000;
export const JOIN_TIMEOUT_MS = 20000;
const FALLBACK_NICKNAME = 'Jogador';
const SOLO = 1;

export class OnlineRoomService {
  private connection: RoomConnection | null = null;
  private role: OnlineRole | null = null;
  private status: OnlineStatus = 'idle';
  private roomCode: string | null = null;
  private match: OnlineMatch | null = null;
  private refusal: JoinRefusal | null = null;
  private signedRound = 0;
  private lastEvaluation: SignEvaluation | null = null;
  private lastEvaluationRound = -1;
  private nickname = FALLBACK_NICKNAME;
  private cancelTimer: CancelScheduled | null = null;
  private readonly listeners = new Set<OnlineRoomListener>();

  constructor(
    private readonly transport: RoomTransport,
    private readonly capture: SignCapture,
    private readonly haptics: Haptics,
    private readonly terms: readonly GlossaryTerm[],
    private readonly random: () => number,
    private readonly scheduler: Scheduler,
  ) {}

  get snapshot(): OnlineRoomSnapshot {
    return {
      role: this.role,
      status: this.status,
      roomCode: this.roomCode,
      selfId: this.connection?.selfId ?? null,
      match: this.match,
      refusal: this.refusal,
      hasSignedThisRound: this.match !== null && this.signedRound === this.match.round,
      lastEvaluation: this.match && this.lastEvaluationRound === this.match.round ? this.lastEvaluation : null,
    };
  }

  subscribe(listener: OnlineRoomListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  createRoom(nickname: string, difficulty: Difficulty = 'normal'): string {
    this.leave();
    this.role = 'host';
    this.nickname = sanitizeNickname(nickname, FALLBACK_NICKNAME);
    this.roomCode = generateRoomCode(this.random);
    this.connection = this.transport.join(this.roomCode, this.roomEvents());
    this.match = createMatch(this.connection.selfId, this.nickname, difficulty);
    this.status = 'connected';
    this.notify();
    return this.roomCode;
  }

  joinRoom(typedCode: string, nickname: string): boolean {
    const code = normalizeRoomCode(typedCode);
    if (!code) return false;
    this.leave();
    this.role = 'guest';
    this.nickname = sanitizeNickname(nickname, FALLBACK_NICKNAME);
    this.roomCode = code;
    this.status = 'connecting';
    this.connection = this.transport.join(code, this.roomEvents());
    this.send({ type: 'hello', nickname: this.nickname });
    this.startTimer(() => this.giveUpJoining(), JOIN_TIMEOUT_MS);
    this.notify();
    return true;
  }

  currentTerm(): GlossaryTerm | null {
    const slug = this.match?.challenge ? currentCard(this.match.challenge) : null;
    return slug ? (findTerm(this.terms, slug) ?? null) : null;
  }

  startGame(deckSize: number, cardSlugs: readonly string[], difficulty: Difficulty): void {
    this.updateAsHost((match) => startMatch(match, cardSlugs, deckSize, difficulty, this.random));
  }

  revealNextCard(): void {
    this.updateAsHost(revealNextCard);
    if (this.match && isSigning(this.match)) this.startTimer(() => this.closeRoundAsHost(), ROUND_TIMEOUT_MS);
  }

  async signCurrentCard(onProgress?: CaptureProgressListener): Promise<SignEvaluation | null> {
    const term = this.currentTerm();
    const match = this.match;
    if (!term || !match || !isSigning(match) || this.signedRound === match.round) return null;
    this.signedRound = match.round;
    this.notify();
    const captured = await this.capture.captureRound(
      { playerCount: SOLO, countdownSeconds: SIGNING_COUNTDOWN_SECONDS, durationMs: SIGNING_WINDOW_MS },
      onProgress,
    );
    const evaluation = evaluateSign(captured.players[0] ?? [], term, profileFor(match.difficulty));
    this.lastEvaluation = evaluation;
    this.lastEvaluationRound = match.round;
    if (evaluation.correct) this.haptics.celebrate();
    else this.haptics.warn();
    this.submitOwnScore(match.round, { stars: evaluation.stars, correct: evaluation.correct });
    this.notify();
    return evaluation;
  }

  toggleCorrect(playerIndex: number): void {
    this.updateAsHost((match) => toggleMatchResult(match, playerIndex));
  }

  nextCard(): void {
    this.updateAsHost(advanceMatch);
  }

  playAgain(): void {
    this.updateAsHost(backToLobby);
  }

  leave(): void {
    this.stopTimer();
    this.connection?.leave();
    this.connection = null;
    this.role = null;
    this.status = 'idle';
    this.roomCode = null;
    this.match = null;
    this.refusal = null;
    this.signedRound = 0;
    this.lastEvaluation = null;
  }

  private roomEvents() {
    return {
      onPeerJoin: (peerId: string) => this.handlePeerJoin(peerId),
      onPeerLeave: (peerId: string) => this.handlePeerLeave(peerId),
      onMessage: (message: unknown, peerId: string) => this.handleMessage(message, peerId),
    };
  }

  private handlePeerJoin(peerId: string): void {
    if (this.role === 'guest' && this.status === 'connecting') this.send({ type: 'hello', nickname: this.nickname }, peerId);
  }

  private handlePeerLeave(peerId: string): void {
    if (!this.match) return;
    if (this.role === 'guest' && peerId === this.match.hostId) {
      this.status = 'hostLeft';
      this.notify();
      return;
    }
    if (this.role === 'host') {
      this.updateAsHost((match) => leaveMatch(match, peerId));
      this.closeRoundIfComplete();
    }
  }

  private handleMessage(raw: unknown, peerId: string): void {
    const message = parseRoomMessage(raw);
    if (!message) return;
    if (this.role === 'host') this.handleMessageAsHost(message, peerId);
    else if (this.role === 'guest') this.handleMessageAsGuest(message, peerId);
  }

  private handleMessageAsHost(message: RoomMessage, peerId: string): void {
    if (!this.match) return;
    if (message.type === 'hello') {
      const refusal = joinRefusal(this.match, peerId);
      if (refusal) return this.send({ type: 'refused', reason: refusal }, peerId);
      const nickname = sanitizeNickname(message.nickname, `${FALLBACK_NICKNAME} ${this.match.players.length + 1}`);
      this.updateAsHost((match) => joinMatch(match, peerId, nickname));
    }
    if (message.type === 'score') {
      this.match = submitScore(this.match, peerId, message.round, message.score);
      this.closeRoundIfComplete();
    }
  }

  private handleMessageAsGuest(message: RoomMessage, peerId: string): void {
    if (message.type === 'refused') {
      this.status = 'refused';
      this.refusal = message.reason;
      this.stopTimer();
      this.notify();
      return;
    }
    if (this.status === 'refused' || message.type !== 'state' || message.match.hostId !== peerId) return;
    if (this.match && this.match.hostId !== peerId) return;
    this.stopTimer();
    this.match = message.match;
    this.status = 'connected';
    this.notify();
  }

  private submitOwnScore(round: number, score: { stars: number; correct: boolean }): void {
    if (!this.connection || !this.match) return;
    if (this.role === 'host') {
      this.match = submitScore(this.match, this.connection.selfId, round, score);
      this.closeRoundIfComplete();
      return;
    }
    this.send({ type: 'score', round, score }, this.match.hostId);
  }

  private closeRoundIfComplete(): void {
    if (this.role === 'host' && this.match && isRoundComplete(this.match)) this.closeRoundAsHost();
  }

  private closeRoundAsHost(): void {
    this.stopTimer();
    this.updateAsHost(closeRound);
  }

  private giveUpJoining(): void {
    if (this.status !== 'connecting') return;
    this.status = 'unreachable';
    this.notify();
  }

  private updateAsHost(update: (match: OnlineMatch) => OnlineMatch): void {
    if (this.role !== 'host' || !this.match) return;
    this.match = update(this.match);
    this.send({ type: 'state', match: this.match });
    this.notify();
  }

  private send(message: RoomMessage, peerId?: string): void {
    this.connection?.send(message, peerId);
  }

  private startTimer(callback: () => void, delayMs: number): void {
    this.stopTimer();
    this.cancelTimer = this.scheduler.schedule(callback, delayMs);
  }

  private stopTimer(): void {
    this.cancelTimer?.();
    this.cancelTimer = null;
  }

  private notify(): void {
    const snapshot = this.snapshot;
    this.listeners.forEach((listener) => listener(snapshot));
  }
}
