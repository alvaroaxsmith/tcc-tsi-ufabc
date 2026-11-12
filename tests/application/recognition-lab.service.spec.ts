import { describe, expect, it } from 'vitest';
import { LAB_ATTEMPT_MS, LAB_COUNTDOWN_SECONDS } from '../../src/application/services/capture-requests.data';
import { RecognitionLabService } from '../../src/application/services/recognition-lab.service';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import { NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import type { LivePractice } from '../../src/application/services/recognition-lab.service';
import type { PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import { handFor, openHand } from '../support/synthetic-hand.fixture';
import { FACE, HAND_SIZE, briefVertebrateHold, circlePath, recordFrames, solarSystemSign } from '../support/synthetic-sign.fixture';
import { SignCaptureFake } from '../support/sign-capture.fake';

const term = (slug: string) => findTerm(SCIENCE_DECK, slug)!;
let time = 0;
const service = (capture: SignCaptureFake) => new RecognitionLabService(capture, () => time);

describe('RecognitionLabService', () => {
  it('records a 5-second attempt after the countdown', async () => {
    const capture = new SignCaptureFake().willCapture([[]]);
    await service(capture).analyze(term('calor'));
    expect(capture.requests[0]).toEqual({ playerCount: 1, countdownSeconds: LAB_COUNTDOWN_SECONDS, durationMs: LAB_ATTEMPT_MS });
    expect(LAB_ATTEMPT_MS).toBe(5000);
  });

  it('analyzes a single signer and reports performance', async () => {
    const frames = recordFrames((progress) => [openHand({ wrist: circlePath(0.5, 0.6, 0.1)(progress), size: HAND_SIZE })]);
    const capture = new SignCaptureFake().willCapture([frames]);
    const analysis = await service(capture).analyze(term('calor'));
    expect(analysis.normal.detectedMovements).toContain('circular');
    expect(analysis.performance.framesPerSecond).toBeGreaterThan(0);
  });

  it('scores the same attempt on Easy and Normal', async () => {
    const capture = new SignCaptureFake().willCapture([briefVertebrateHold()]);
    const analysis = await service(capture).analyze(term('vertebrado'));
    expect(analysis.easy.handshape).toBe(true);
    expect(analysis.normal.handshape).toBe(false);
  });

  describe('practice', () => {
    const play = (capture: SignCaptureFake, frames: PlayerFrame[]) =>
      frames.forEach((frame) => {
        time = frame.timestampMs;
        capture.emit(frame);
      });

    const heldThenOpen = (): PlayerFrame[] =>
      Array.from({ length: 61 }, (_, index) => {
        const timestampMs = index * 66;
        const wrist = { x: 0.5, y: 0.65 };
        const hand = timestampMs < 1000 ? handFor(findHandshape(43)!, { wrist, size: HAND_SIZE }) : openHand({ wrist, size: HAND_SIZE });
        return { timestampMs, face: FACE, hands: [hand] };
      });

    it('re-evaluates only the last three seconds', () => {
      const capture = new SignCaptureFake();
      const updates: LivePractice[] = [];
      service(capture).practice(term('vertebrado'), NORMAL_PROFILE, (update) => updates.push(update));
      play(capture, heldThenOpen());
      expect(updates.some((update) => update.evaluation.handshape)).toBe(true);
      expect(updates.at(-1)!.evaluation.handshape).toBe(false);
    });

    it('celebrates when all three parameters light up', () => {
      const capture = new SignCaptureFake();
      const updates: LivePractice[] = [];
      service(capture).practice(term('sistema-solar'), NORMAL_PROFILE, (update) => updates.push(update));
      play(capture, solarSystemSign());
      expect(updates.at(-1)).toMatchObject({ isCorrect: true, feedback: [] });
    });

    it('stops updating after it is stopped', () => {
      const capture = new SignCaptureFake();
      const updates: LivePractice[] = [];
      const stop = service(capture).practice(term('sistema-solar'), NORMAL_PROFILE, (update) => updates.push(update));
      stop();
      play(capture, solarSystemSign());
      expect(updates).toEqual([]);
      expect(capture.watcherCount).toBe(0);
    });

    it('updates at most every 250 ms', () => {
      const capture = new SignCaptureFake();
      let count = 0;
      service(capture).practice(term('sistema-solar'), NORMAL_PROFILE, () => count++);
      play(capture, solarSystemSign());
      const spanMs = solarSystemSign().at(-1)!.timestampMs;
      expect(count).toBeLessThanOrEqual(Math.floor(spanMs / 250) + 1);
      expect(count).toBeGreaterThan(1);
    });
  });

  it('reports when the hands cannot be tracked', () => {
    const capture = new SignCaptureFake();
    const updates: unknown[] = [];
    const errors: unknown[] = [];
    service(capture).practice(term('vertebrado'), NORMAL_PROFILE, (update) => updates.push(update), (error) => errors.push(error));
    capture.failWatching(new Error('model failed'));
    expect(errors).toHaveLength(1);
    expect(updates).toEqual([]);
  });
});
