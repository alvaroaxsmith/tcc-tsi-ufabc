import { beforeEach, describe, expect, it } from 'vitest';
import { SignChallengeService } from '../../src/application/services/sign-challenge.service';
import { SIGNING_WINDOW_MS } from '../../src/application/services/capture-requests.data';
import { SCIENCE_DECK } from '../../src/domain/glossary/science-deck.data';
import { HapticsFake } from '../support/haptics.fake';
import { seededRandom } from '../support/seeded-random.util';
import { SignCaptureFake } from '../support/sign-capture.fake';
import { briefVertebrateHold, solarSystemSign } from '../support/synthetic-sign.fixture';
import { EASY_PROFILE, NORMAL_PROFILE } from '../../src/domain/recognition/recognition-profile.model';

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

  it('captures every player at once during the signing window', async () => {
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

  it('tells the observer about every round played', async () => {
    const observed: string[] = [];
    const solarSystemOnly = SCIENCE_DECK.filter((term) => term.slug === 'sistema-solar');
    const observedService = new SignChallengeService(capture, haptics, solarSystemOnly, seededRandom(2), (round, term) =>
      observed.push(`${term.slug}:${round.evaluations[0]!.stars}`),
    );
    observedService.start(['Ana'], 6);
    observedService.revealCard();
    capture.willCapture([solarSystemSign()]);
    await observedService.playRound();
    expect(observed).toEqual(['sistema-solar:3']);
  });

  it('deals only the given cards', () => {
    const fullDeckService = new SignChallengeService(capture, haptics, SCIENCE_DECK, seededRandom(2));
    const challenge = fullDeckService.start(['Ana'], 2, ['calor', 'folha']);
    expect([...challenge.deck].sort()).toEqual(['calor', 'folha']);
  });

  it('captures with the window it was given', async () => {
    const solarSystemOnly = SCIENCE_DECK.filter((term) => term.slug === 'sistema-solar');
    const shortWindowService = new SignChallengeService(capture, haptics, solarSystemOnly, seededRandom(2), undefined, 5000);
    shortWindowService.start(['Ana'], 1);
    shortWindowService.revealCard();
    capture.willCapture([[]]);
    await shortWindowService.playRound();
    expect(capture.requests[0]).toMatchObject({ durationMs: 5000 });
  });

  it('deals every glossary term when the research asks for the whole deck', () => {
    const fullDeckService = new SignChallengeService(capture, haptics, SCIENCE_DECK, seededRandom(2));
    const allSlugs = SCIENCE_DECK.map((term) => term.slug);
    expect(fullDeckService.start(['Ana'], allSlugs.length, allSlugs).deck).toHaveLength(SCIENCE_DECK.length);
  });

  it('scores a round with the profile chosen at the start', async () => {
    const scoreWith = async (profile: typeof EASY_PROFILE) => {
      const fullDeckService = new SignChallengeService(capture, haptics, SCIENCE_DECK, seededRandom(2));
      fullDeckService.start(['Ana'], 1, ['vertebrado'], profile);
      fullDeckService.revealCard();
      capture.willCapture([briefVertebrateHold()]);
      return (await fullDeckService.playRound()).evaluations[0]!.handshape;
    };
    expect(await scoreWith(EASY_PROFILE)).toBe(true);
    expect(await scoreWith(NORMAL_PROFILE)).toBe(false);
  });
});
