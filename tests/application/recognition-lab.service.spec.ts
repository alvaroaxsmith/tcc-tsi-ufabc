import { describe, expect, it } from 'vitest';
import { LAB_ATTEMPT_MS, LAB_COUNTDOWN_SECONDS } from '../../src/application/services/capture-requests.data';
import { RecognitionLabService } from '../../src/application/services/recognition-lab.service';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { openHand } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, briefVertebrateHold, circlePath, recordFrames } from '../support/synthetic-sign.fixture';
import { SignCaptureFake } from '../support/sign-capture.fake';

const term = (slug: string) => findTerm(SCIENCE_DECK, slug)!;
const service = (capture: SignCaptureFake) => new RecognitionLabService(capture);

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
});
