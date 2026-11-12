import { beforeEach, describe, expect, it } from 'vitest';
import { JOIN_TIMEOUT_MS, OnlineRoomService, ROUND_TIMEOUT_MS } from '../../src/application/services/online-room.service';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { MAXIMUM_ONLINE_PLAYERS } from '../../src/domain/online/online-match.model';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { HapticsFake } from '../support/haptics.fake';
import { RoomHubFake } from '../support/room-hub.fake';
import { SchedulerFake } from '../support/scheduler.fake';
import { seededRandom } from '../support/seeded-random.util';
import { SignCaptureFake } from '../support/sign-capture.fake';
import { handFor } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, briefVertebrateHold, circlePath, recordFrames } from '../support/synthetic-sign.fixture';

const TERMS = SCIENCE_DECK.filter((term) => term.slug === 'sistema-solar' || term.slug === 'vertebrado');

const solarSystemSign = () =>
  recordFrames((progress) => [
    handFor(findHandshape(73)!, { wrist: circlePath(0.45, 0.62, 0.1)(progress), size: HAND_SIZE }),
    handFor(findHandshape(73)!, { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
  ]);

type Device = { service: OnlineRoomService; capture: SignCaptureFake; scheduler: SchedulerFake };

describe('OnlineRoomService', () => {
  let hub: RoomHubFake;
  let seed: number;

  const device = (peerId: string): Device => {
    const capture = new SignCaptureFake();
    const scheduler = new SchedulerFake();
    const service = new OnlineRoomService(hub.transportFor(peerId), capture, new HapticsFake(), TERMS, seededRandom(seed++), scheduler);
    return { service, capture, scheduler };
  };

  const hostAndGuest = () => {
    const host = device('host');
    const guest = device('guest');
    const code = host.service.createRoom('Ana');
    guest.service.joinRoom(code, 'Bia');
    return { host, guest, code };
  };

  const startRound = (host: Device) => {
    host.service.startGame(6, ['sistema-solar'], 'normal');
    host.service.revealNextCard();
  };

  beforeEach(() => {
    hub = new RoomHubFake();
    seed = 1;
  });

  describe('rooms', () => {
    it('creates a room with a shareable code and the host as first player', () => {
      const host = device('host');
      const code = host.service.createRoom('Ana');
      expect(code).toMatch(/^[A-Z2-9]{6}$/);
      expect(host.service.snapshot).toMatchObject({ role: 'host', status: 'connected', roomCode: code });
      expect(host.service.snapshot.match?.players.map((p) => p.nickname)).toEqual(['Ana']);
    });

    it('lets a guest join with the code and shows everyone in the lobby', () => {
      const { host, guest } = hostAndGuest();
      expect(guest.service.snapshot.status).toBe('connected');
      expect(guest.service.snapshot.match?.players.map((p) => p.nickname)).toEqual(['Ana', 'Bia']);
      expect(host.service.snapshot.match?.players).toHaveLength(2);
    });

    it('rejects a code with the wrong format before connecting', () => {
      expect(device('guest').service.joinRoom('abc', 'Bia')).toBe(false);
    });

    it('reports an unreachable room when nobody answers in time', () => {
      const guest = device('guest');
      guest.service.joinRoom('ABCDEF', 'Bia');
      expect(guest.scheduler.pendingDelays).toContain(JOIN_TIMEOUT_MS);
      guest.scheduler.runAll();
      expect(guest.service.snapshot.status).toBe('unreachable');
    });

    it('refuses guests after the game started', () => {
      const { host, code } = hostAndGuest();
      host.service.startGame(6, ['sistema-solar'], 'normal');
      const late = device('late');
      late.service.joinRoom(code, 'Caio');
      expect(late.service.snapshot).toMatchObject({ status: 'refused', refusal: 'alreadyStarted' });
    });

    it('refuses guests when the room is full', () => {
      const host = device('host');
      const code = host.service.createRoom('Ana');
      for (let i = 1; i < MAXIMUM_ONLINE_PLAYERS; i++) device(`p${i}`).service.joinRoom(code, `P${i}`);
      const late = device('late');
      late.service.joinRoom(code, 'Caio');
      expect(late.service.snapshot.refusal).toBe('full');
    });

    it('tells guests when the host leaves', () => {
      const { host, guest } = hostAndGuest();
      host.service.leave();
      expect(guest.service.snapshot.status).toBe('hostLeft');
    });

    it('ignores game states sent by someone who is not the host', () => {
      const { guest } = hostAndGuest();
      hub.deliverRaw('intruder', 'guest', { type: 'state', match: { hostId: 'intruder', players: [], round: 9, challenge: null, submitted: {} } });
      expect(guest.service.snapshot.match?.hostId).toBe('host');
    });
  });

  describe('rounds', () => {
    it('shows guests the host\'s difficulty while they wait in the lobby', () => {
      const host = device('host');
      const guest = device('guest');
      const code = host.service.createRoom('Ana', 'easy');
      guest.service.joinRoom(code, 'Bia');
      expect(guest.service.snapshot.match?.difficulty).toBe('easy');
    });

    it('lets a guest score with the host\'s difficulty', async () => {
      const { host, guest } = hostAndGuest();
      host.service.startGame(1, ['vertebrado'], 'easy');
      host.service.revealNextCard();
      guest.capture.willCapture([briefVertebrateHold()]);
      const evaluation = await guest.service.signCurrentCard();
      expect(evaluation?.handshape).toBe(true);
    });

    it('forgets the previous card\'s evaluation when a new card is revealed', async () => {
      const { host, guest } = hostAndGuest();
      host.service.startGame(2, ['sistema-solar', 'vertebrado'], 'normal');
      host.service.revealNextCard();
      host.capture.willCapture([solarSystemSign()]);
      guest.capture.willCapture([[]]);
      await host.service.signCurrentCard();
      await guest.service.signCurrentCard();
      host.service.nextCard();
      host.service.revealNextCard();
      expect(host.service.snapshot.lastEvaluation).toBeNull();
    });

    it('reveals the same card on every phone', () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      expect(guest.service.currentTerm()?.slug).toBe('sistema-solar');
      expect(guest.service.snapshot.match?.challenge?.phase).toBe('signing');
    });

    it('lets each phone recognize its own player and closes the round when everyone signed', async () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      host.capture.willCapture([solarSystemSign()]);
      guest.capture.willCapture([[]]);
      await host.service.signCurrentCard();
      expect(host.service.snapshot.match?.challenge?.phase).toBe('signing');
      await guest.service.signCurrentCard();
      const challenge = guest.service.snapshot.match?.challenge;
      expect(challenge?.phase).toBe('revealing');
      expect(challenge?.outcomes.map((o) => o.correct)).toEqual([true, false]);
    });

    it('sends only stars and verdicts over the network, never camera data', async () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      guest.capture.willCapture([solarSystemSign()]);
      await guest.service.signCurrentCard();
      const fromGuest = hub.delivered.filter((d) => d.from === 'guest').map((d) => d.message as { type: string });
      expect(new Set(fromGuest.map((m) => m.type))).toEqual(new Set(['hello', 'score']));
      const score = fromGuest.find((m) => m.type === 'score')!;
      expect(Object.keys(score).sort()).toEqual(['round', 'score', 'type']);
    });

    it('signs only once per round on each phone', async () => {
      const { host } = hostAndGuest();
      startRound(host);
      host.capture.willCapture([[]], [[]]);
      await host.service.signCurrentCard();
      expect(await host.service.signCurrentCard()).toBeNull();
      expect(host.capture.requests).toHaveLength(1);
    });

    it('closes the round after a timeout when a phone never answers', async () => {
      const { host } = hostAndGuest();
      startRound(host);
      expect(host.scheduler.pendingDelays).toContain(ROUND_TIMEOUT_MS);
      host.capture.willCapture([solarSystemSign()]);
      await host.service.signCurrentCard();
      host.scheduler.runAll();
      expect(host.service.snapshot.match?.challenge?.phase).toBe('revealing');
    });

    it('does not wait for a guest who leaves during the round', async () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      host.capture.willCapture([solarSystemSign()]);
      await host.service.signCurrentCard();
      guest.service.leave();
      expect(host.service.snapshot.match?.challenge?.phase).toBe('revealing');
    });

    it('lets only the host correct results and move on', async () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      host.scheduler.runAll();
      guest.service.toggleCorrect(0);
      expect(host.service.snapshot.match?.challenge?.outcomes[0]?.correct).toBe(false);
      host.service.toggleCorrect(1);
      expect(guest.service.snapshot.match?.challenge?.outcomes[1]?.correct).toBe(true);
      host.service.nextCard();
      expect(guest.service.snapshot.match?.challenge?.phase).toBe('finished');
    });

    it('returns everyone to the lobby to play again', () => {
      const { host, guest } = hostAndGuest();
      startRound(host);
      host.scheduler.runAll();
      host.service.nextCard();
      host.service.playAgain();
      expect(guest.service.snapshot.match?.challenge).toBeNull();
      expect(guest.service.snapshot.match?.players).toHaveLength(2);
    });
  });
});
