import type { LabAnalysis, LivePractice } from '../../../../application/services/recognition-lab.service';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { EASY_PROFILE, NORMAL_PROFILE, type RecognitionProfile } from '../../../../domain/recognition/recognition-profile.model';
import type { SignEvaluation } from '../../../../domain/recognition/sign-evaluator.service';
import { DIFFICULTY_TEXT } from '../decks/deck-text.data';
import { button, element, replaceChildren } from '../shared/dom.util';
import { MOVEMENT_NAMES, REGION_NAMES, TEXT } from '../shared/pt-br-text.data';
import { MessageView, screenHeader } from '../shared/screen-header.view';
import { feedbackList } from '../shared/sign-feedback.view';
import { signHints } from '../shared/sign-hints.view';
import { svgDrawing } from '../shared/svg-drawing.view';
import { UI_ICONS } from '../shared/ui-icons.data';

export type RecognitionLabViewHandlers = {
  chooseTerm(slug: string): void;
  analyze(): void;
  practiceAgain(): void;
};

const PERCENT = 100;
const LIVE_FEEDBACK_LIMIT = 3;

const listOrNothing = (items: string[]) => (items.length === 0 ? TEXT.lab.nothing : items.join(', '));

const chip = (label: string): HTMLElement => element('span', { class: 'live-chip' }, [label]);

function setChip(chipElement: HTMLElement, label: string, isOk: boolean): void {
  if (chipElement.classList.contains('is-ok') === isOk && chipElement.childNodes.length > 0) return;
  chipElement.classList.toggle('is-ok', isOk);
  chipElement.replaceChildren(...(isOk ? [svgDrawing(UI_ICONS.check, 'chip-icon'), label] : [label]));
}

export class RecognitionLabView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly handChip = chip(TEXT.hints.hand);
  private readonly placeChip = chip(TEXT.hints.place);
  private readonly movementChip = chip(TEXT.hints.movement);
  private readonly chips = element('div', { class: 'live-chips', 'aria-live': 'polite' }, [this.handChip, this.placeChip, this.movementChip]);
  private readonly banner = element('p', { class: 'live-banner', hidden: true }, [svgDrawing(UI_ICONS.check, 'verdict-icon'), TEXT.lab.correctNow]);
  private readonly liveFeedback = element('div', { class: 'live-feedback' });
  private readonly expected = element('div', { class: 'lab-expected' });
  private readonly result = element('section', { class: 'card-panel lab-result', hidden: true });
  private readonly analyzeButton: HTMLButtonElement;

  constructor(
    cameraPanel: HTMLElement,
    terms: readonly GlossaryTerm[],
    private readonly handlers: RecognitionLabViewHandlers,
  ) {
    const select = element(
      'select',
      { class: 'term-select', 'aria-label': TEXT.lab.chooseTerm },
      terms.map((term) => element('option', { value: term.slug }, [term.word])),
    );
    select.addEventListener('change', () => handlers.chooseTerm(select.value));
    this.analyzeButton = button(TEXT.lab.analyze, 'button is-primary is-large', () => handlers.analyze());
    this.root = element('main', { class: 'screen lab-screen' }, [
      screenHeader(TEXT.lab.title, TEXT.lab.intro, 'lab'),
      element('label', { class: 'term-picker' }, [TEXT.lab.chooseTerm, select]),
      element('div', { class: 'sticky-camera lab-camera' }, [
        element('div', { class: 'lab-camera-frame' }, [cameraPanel, this.chips, this.banner]),
        this.liveFeedback,
      ]),
      this.analyzeButton,
      this.message.root,
      this.result,
      element('details', { class: 'card-panel lab-how' }, [element('summary', {}, [TEXT.lab.howItIs]), this.expected]),
    ]);
    this.showLive(null);
  }

  showExpected(term: GlossaryTerm): void {
    replaceChildren(
      this.expected,
      term.variations.map((variation, index) =>
        element('div', { class: 'lab-variation' }, [element('h3', {}, [TEXT.hints.variation(index + 1, term.variations.length)]), signHints(variation)]),
      ),
    );
  }

  showLive(practice: LivePractice | null): void {
    const evaluation = practice?.evaluation;
    setChip(this.handChip, TEXT.hints.hand, evaluation?.handshape ?? false);
    setChip(this.placeChip, TEXT.hints.place, evaluation?.location ?? false);
    setChip(this.movementChip, TEXT.hints.movement, evaluation?.movement ?? false);
    const showBanner = practice?.isCorrect ?? false;
    if (this.banner.hidden === showBanner) this.banner.hidden = !showBanner;
    replaceChildren(this.liveFeedback, [practice && !practice.isCorrect && feedbackList(practice.feedback, LIVE_FEEDBACK_LIMIT)]);
  }

  setBusy(busy: boolean): void {
    this.root.querySelectorAll('button, select').forEach((node) => ((node as HTMLButtonElement).disabled = busy));
  }

  showAttempt({ easy, normal, performance }: LabAnalysis): void {
    this.result.hidden = false;
    this.analyzeButton.hidden = true;
    replaceChildren(this.result, [
      element('h2', {}, [TEXT.lab.attemptTitle]),
      element('div', { class: 'lab-levels' }, [this.levelColumn(easy, EASY_PROFILE, 'easy'), this.levelColumn(normal, NORMAL_PROFILE, 'normal')]),
      element('p', { class: 'performance' }, [
        TEXT.lab.framesWithHands(normal.framesWithHands),
        ' · ',
        TEXT.lab.performance(performance.framesPerSecond, performance.averageInferenceMs),
      ]),
      button(TEXT.lab.practiceAgain, 'button is-secondary is-large', () => this.handlers.practiceAgain()),
    ]);
  }

  hideAttempt(): void {
    this.result.hidden = true;
    this.analyzeButton.hidden = false;
  }

  private levelColumn(evaluation: SignEvaluation, profile: RecognitionProfile, level: 'easy' | 'normal'): HTMLElement {
    const verdict = (ok: boolean) => element('span', { class: ok ? 'verdict is-ok' : 'verdict is-missing' }, [ok ? TEXT.lab.yes : TEXT.lab.no]);
    return element('div', { class: 'lab-level' }, [
      element('h3', {}, [TEXT.lab.levelResult(DIFFICULTY_TEXT[level].name)]),
      element('p', { class: 'lab-stars' }, [TEXT.challenge.starsLabel(evaluation.stars), ' · ', evaluation.correct ? TEXT.challenge.correct : TEXT.challenge.wrong]),
      element('dl', { class: 'lab-checks' }, [
        element('dt', {}, [TEXT.hints.hand]),
        element('dd', {}, [
          verdict(evaluation.handshape),
          ' ',
          TEXT.lab.handshapeScore(Math.round(evaluation.closestSimilarity * PERCENT)),
          element('br'),
          TEXT.lab.postureHeld(evaluation.postureHeldMs, profile.handshapeHoldMs),
        ]),
        element('dt', {}, [TEXT.hints.place]),
        element('dd', {}, [verdict(evaluation.location), ' ', listOrNothing(evaluation.detectedRegions.map((region) => REGION_NAMES[region]))]),
        element('dt', {}, [TEXT.hints.movement]),
        element('dd', {}, [verdict(evaluation.movement), ' ', listOrNothing(evaluation.detectedMovements.map((family) => MOVEMENT_NAMES[family]))]),
      ]),
    ]);
  }
}
