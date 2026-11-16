import { MAXIMUM_PLAYERS, type ChallengePlayer, type SignChallenge } from '../../../../domain/challenge/sign-challenge.model';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { MAXIMUM_STARS } from '../../../../domain/recognition/sign-evaluator.service';
import { button, element, replaceChildren } from '../shared/dom.util';
import { svgDrawing } from '../shared/svg-drawing.view';
import { UI_ICONS } from '../shared/ui-icons.data';
import { TEXT } from '../shared/pt-br-text.data';
import type { SignFeedback } from '../../../../domain/recognition/sign-feedback.model';
import { flippingCard, playingCard } from '../shared/playing-card.view';
import { signVideo } from '../shared/sign-video.view';
import { feedbackList } from '../shared/sign-feedback.view';
import { MessageView, screenHeader } from '../shared/screen-header.view';
import { signHints, sourceCredit } from '../shared/sign-hints.view';

export type SignChallengeViewHandlers = {
  choosePlayerCount(count: number): void;
  start(): void;
  flipCard(): void;
  toggleCorrect(playerIndex: number): void;
  nextCard(): void;
  playAgain(): void;
};

export type FinishedAction = { label: string; run(): void };

const REVEAL_FEEDBACK_LIMIT = 2;

const PLAYER_COUNT_OPTIONS = Array.from({ length: MAXIMUM_PLAYERS }, (_, i) => i + 1);

const starRow = (stars: number) =>
  element('span', { class: 'stars', 'aria-label': TEXT.challenge.starsLabel(stars) }, [
    ...Array.from({ length: MAXIMUM_STARS }, (_, i) =>
      element('span', { class: i < stars ? 'star is-on' : 'star', style: `--star-index: ${i}`, 'aria-hidden': 'true' }, [i < stars ? '★' : '☆']),
    ),
  ]);

const CELEBRATION_PIECES = 4;

const celebration = (): HTMLElement =>
  element(
    'span',
    { class: 'celebration', 'aria-hidden': 'true' },
    Array.from({ length: CELEBRATION_PIECES }, (_, i) => element('span', { class: `celebration-piece piece-${i}` })),
  );

const verdict = (correct: boolean): HTMLElement =>
  element('span', { class: 'result-verdict' }, [
    svgDrawing(correct ? UI_ICONS.check : UI_ICONS.cross, 'verdict-icon'),
    correct ? TEXT.challenge.correct : TEXT.challenge.wrong,
    correct && celebration(),
  ]);

export class SignChallengeView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly content = element('div', { class: 'challenge-content' });
  private shownOutcomes = new Set<string>();
  private shownCardIndex: number | null = null;

  constructor(
    private readonly cameraPanel: HTMLElement,
    private readonly handlers: SignChallengeViewHandlers,
  ) {
    this.root = element('main', { class: 'screen challenge-screen' }, [screenHeader(TEXT.challenge.title, undefined, 'play'), this.message.root, this.content]);
  }

  showSetup(selectedPlayerCount: number, canChoosePlayers = true, summary?: HTMLElement): void {
    const options = PLAYER_COUNT_OPTIONS.map((count) =>
      button(String(count), `player-count player-${count - 1} ${count === selectedPlayerCount ? 'is-selected' : ''}`, () => this.handlers.choosePlayerCount(count), {
        'aria-pressed': String(count === selectedPlayerCount),
      }),
    );
    replaceChildren(this.content, [
      element('section', { class: 'card-panel setup' }, [
        canChoosePlayers && element('h2', {}, [TEXT.challenge.howManyPlayers]),
        canChoosePlayers && element('div', { class: 'player-count-options' }, options),
        summary,
        element('p', { class: 'setup-hint' }, [TEXT.challenge.positioning]),
        this.cameraPanel,
        button(TEXT.challenge.start, 'button is-primary is-large', () => this.handlers.start()),
      ]),
    ]);
  }

  showWaiting(challenge: SignChallenge, canControl = true): void {
    replaceChildren(this.content, [
      this.scoreboard(challenge.players),
      element('section', { class: 'deck-area' }, [
        element('p', { class: 'card-counter' }, [TEXT.challenge.cardCounter(challenge.cardIndex + 1, challenge.deck.length)]),
        button([element('span', { class: 'deck-pile-mark' }, ['?'])], 'deck-pile', () => this.handlers.flipCard(), {
          'aria-label': TEXT.challenge.flipCard,
          disabled: !canControl,
        }),
        canControl
          ? button(TEXT.challenge.flipCard, 'button is-primary is-large', () => this.handlers.flipCard())
          : this.waitingNote(TEXT.online.waitingHostCard),
      ]),
    ]);
  }

  showWaitingForOthers(challenge: SignChallenge, term: GlossaryTerm): void {
    replaceChildren(this.content, [
      this.scoreboard(challenge.players),
      element('section', { class: 'signing-area' }, [playingCard(term), this.waitingNote(TEXT.online.waitingOthers)]),
    ]);
  }

  showSigning(challenge: SignChallenge, term: GlossaryTerm): void {
    this.forgetShownOutcomes();
    replaceChildren(this.content, [
      this.scoreboard(challenge.players),
      element('section', { class: 'signing-area' }, [
        flippingCard(term),
        element('p', { class: 'signing-call' }, [TEXT.challenge.signNow]),
        this.cameraPanel,
      ]),
    ]);
  }

  showReveal(
    challenge: SignChallenge,
    term: GlossaryTerm,
    variationIndex: number,
    canControl = true,
    feedback: readonly (readonly SignFeedback[])[] = [],
  ): void {
    const variation = term.variations[variationIndex] ?? term.variations[0]!;
    const isLastCard = challenge.cardIndex + 1 >= challenge.deck.length;
    replaceChildren(this.content, [
      this.scoreboard(challenge.players),
      element('section', { class: 'reveal-area card-panel' }, [
        element('h2', {}, [TEXT.challenge.resultsTitle]),
        element('div', { class: 'reveal-sign' }, [playingCard(term), signVideo(term, variation)]),
        signHints(variation),
        sourceCredit(variation),
        element('ol', { class: 'round-results' }, challenge.players.map((player, index) => this.resultRow(challenge, player, index, canControl, feedback[index] ?? []))),
        canControl
          ? button(isLastCard ? TEXT.challenge.seeResults : TEXT.challenge.nextCard, 'button is-primary is-large', () => this.handlers.nextCard())
          : this.waitingNote(TEXT.online.waitingHostNext),
      ]),
    ]);
  }

  showFinished(challenge: SignChallenge, winners: ChallengePlayer[], canControl = true, action?: FinishedAction): void {
    const names = winners.map((player) => player.name).join(' e ');
    const ranking = [...challenge.players].sort((a, b) => b.score - a.score);
    replaceChildren(this.content, [
      element('section', { class: 'finished card-panel' }, [
        svgDrawing(UI_ICONS.trophy, 'finished-trophy'),
        element('h2', {}, [winners.length > 1 ? TEXT.challenge.tie(names) : TEXT.challenge.winner(names)]),
        element(
          'ol',
          { class: 'final-scores' },
          ranking.map((player) =>
            element('li', {}, [
              element('span', {}, [player.name, element('small', {}, [TEXT.challenge.bestStreak(player.bestStreak)])]),
              element('strong', {}, [TEXT.challenge.score(player.score)]),
            ]),
          ),
        ),
        canControl ? this.finishedButton(action) : this.waitingNote(TEXT.online.waitingHostNext),
      ]),
    ]);
  }

  private finishedButton(action?: FinishedAction): HTMLButtonElement {
    return action
      ? button(action.label, 'button is-primary is-large', () => action.run())
      : button(TEXT.challenge.playAgain, 'button is-primary is-large', () => this.handlers.playAgain());
  }

  private waitingNote(text: string): HTMLElement {
    return element('p', { class: 'waiting-note', role: 'status' }, [text]);
  }

  private scoreboard(players: ChallengePlayer[]): HTMLElement {
    return element(
      'ol',
      { class: 'scoreboard' },
      players.map((player, index) =>
        element('li', { class: `score player-${index}` }, [
          element('span', { class: 'score-name' }, [player.name]),
          element('strong', { class: 'score-points' }, [String(player.score)]),
          player.streak > 1 && element('span', { class: 'score-streak' }, [svgDrawing(UI_ICONS.flame, 'streak-icon'), String(player.streak)]),
        ]),
      ),
    );
  }

  private resultRow(
    challenge: SignChallenge,
    player: ChallengePlayer,
    index: number,
    canControl: boolean,
    feedback: readonly SignFeedback[],
  ): HTMLLIElement {
    const outcome = challenge.outcomes[index]!;
    const entering = this.isNewOutcome(challenge, index);
    return element('li', { class: `result-row player-${index} ${outcome.correct ? 'is-correct' : 'is-wrong'} ${entering ? 'is-entering' : ''}` }, [
      element('span', { class: 'result-name' }, [player.name]),
      starRow(outcome.stars),
      verdict(outcome.correct),
      element('span', { class: 'result-points' }, [TEXT.challenge.points(outcome.points)]),
      outcome.streak > 1 && element('span', { class: 'result-streak' }, [TEXT.challenge.streak(outcome.streak)]),
      canControl &&
        button(TEXT.challenge.fixResult, 'button is-quiet result-fix', () => this.handlers.toggleCorrect(index), {
          'aria-pressed': String(outcome.refereeAdjusted),
        }),
      outcome.stars < MAXIMUM_STARS && feedback.length > 0 && element('div', { class: 'result-feedback' }, [feedbackList(feedback, REVEAL_FEEDBACK_LIMIT)]),
    ]);
  }

  private isNewOutcome(challenge: SignChallenge, index: number): boolean {
    if (this.shownCardIndex !== challenge.cardIndex) this.forgetShownOutcomes();
    this.shownCardIndex = challenge.cardIndex;
    const { stars, correct } = challenge.outcomes[index]!;
    const key = `${index}:${stars}:${correct}`;
    const isNew = !this.shownOutcomes.has(key);
    this.shownOutcomes.add(key);
    return isNew;
  }

  private forgetShownOutcomes(): void {
    this.shownOutcomes = new Set();
    this.shownCardIndex = null;
  }
}
