import { beforeEach, describe, expect, it } from 'vitest';
import { SignChallengeService } from '../../src/application/services/sign-challenge.service';
import { SIGNING_WINDOW_MS } from '../../src/application/services/capture-requests.data';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { HapticsFake } from '../support/haptics.fake';
import { seededRandom } from '../support/seeded-random.util';
import { SignCaptureFake } from '../support/sign-capture.fake';
import { handFor } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, circlePath, recordFrames } from '../support/synthetic-sign.fixture';

const solarSystemSign = () =>
  recordFrames((progress) => [
    handFor(findHandshape(73)!, { wrist: circlePath(0.45, 0.62, 0.1)(progress), size: HAND_SIZE }),
    handFor(findHandshape(73)!, { wrist: { x: 0.62, y: 0.68 }, size: HAND_SIZE, side: 'Left' }),
  ]);

describe('SignChallengeService', () => {
  let capture: SignCaptureFake;
  let haptics: HapticsFake;
  let service: SignChallengeService;

  beforeEach(() => {
    capture = new SignCaptureFake();
    haptics = new HapticsFake();
    const solarSystemOnly = SCIENCE_DECK.filter((term) => term.slug === 'sistema-solar');
    service = new SignChallengeService(capture, haptics, solarSystemOnly, seededRandom(2));
    service.start(['Ana', 'Bia'], 6);
  });

  it('deals a deck from the glossary terms', () => {
    expect(service.challenge.deck).toEqual(['sistema-solar']);
    expect(service.currentTerm()?.word).toBe('Sistema Solar');
  });

  it('captures every player at once during the five-second window', async () => {
    service.revealCard();
    capture.willCapture([solarSystemSign(), []]);
    await service.playRound();
    expect(capture.requests[0]).toMatchObject({ playerCount: 2, durationMs: SIGNING_WINDOW_MS });
  });

  it('scores each player by the parameters they got right', async () => {
    service.revealCard();
    capture.willCapture([solarSystemSign(), []]);
    const round = await service.playRound();
    expect(round.evaluations.map((e) => e.correct)).toEqual([true, false]);
    expect(round.challenge.players[0]!.score).toBe(3);
    expect(round.challenge.players[1]!.score).toBe(0);
    expect(haptics.events).toEqual(['celebrate']);
  });

  it('warns when nobody got the sign', async () => {
    service.revealCard();
    capture.willCapture([[], []]);
    await service.playRound();
    expect(haptics.events).toEqual(['warn']);
  });

  it('refuses to capture before the card is revealed', async () => {
    await expect(service.playRound()).rejects.toThrow();
  });

  it('lets a referee fix a result and then moves on', async () => {
    service.revealCard();
    capture.willCapture([[], []]);
    await service.playRound();
    expect(service.toggleCorrect(1).outcomes[1]!.correct).toBe(true);
    expect(service.nextCard().phase).toBe('finished');
  });

  it('opens the reveal without stars when the camera cannot be used, so a referee can score by touch', () => {
    service.revealCard();
    const challenge = service.scoreWithoutCamera();
    expect(challenge.phase).toBe('revealing');
    expect(challenge.outcomes.every((outcome) => outcome.stars === 0)).toBe(true);
  });
});
