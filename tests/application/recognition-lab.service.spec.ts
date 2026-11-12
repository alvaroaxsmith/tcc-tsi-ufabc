import { describe, expect, it } from 'vitest';
import { RecognitionLabService } from '../../src/application/services/recognition-lab.service';
import { findTerm } from '../../src/domain/glossary/glossary-term.model';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { openHand } from '../support/synthetic-hand.fixture';
import { HAND_SIZE, briefVertebrateHold, circlePath, recordFrames } from '../support/synthetic-sign.fixture';
import { EASY_PROFILE, NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';
import { SignCaptureFake } from '../support/sign-capture.fake';

describe('RecognitionLabService', () => {
  it('analyzes a single signer and reports performance', async () => {
    const frames = recordFrames((progress) => [openHand({ wrist: circlePath(0.5, 0.6, 0.1)(progress), size: HAND_SIZE })]);
    const capture = new SignCaptureFake().willCapture([frames]);
    const analysis = await new RecognitionLabService(capture).analyze(findTerm(SCIENCE_DECK, 'calor')!, NORMAL_PROFILE);
    expect(capture.requests[0]!.playerCount).toBe(1);
    expect(analysis.evaluation.detectedMovements).toContain('circular');
    expect(analysis.performance.framesPerSecond).toBeGreaterThan(0);
  });

  it('analyzes with the given profile', async () => {
    const capture = new SignCaptureFake().willCapture([briefVertebrateHold()]);
    const analysis = await new RecognitionLabService(capture).analyze(findTerm(SCIENCE_DECK, 'vertebrado')!, EASY_PROFILE);
    expect(analysis.evaluation.handshape).toBe(true);
  });
});
