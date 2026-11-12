import type { CapturePerformance } from '../../../../application/ports/sign-capture.port';
import type { SignEvaluation } from '../../../../domain/recognition/sign-evaluator.service';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { RecognitionProfile } from '../../../../domain/recognition/recognition-profile.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { MOVEMENT_NAMES, REGION_NAMES, TEXT } from '../shared/pt-br-text.data';
import { MessageView, screenHeader } from '../shared/screen-header.view';
import { signHints } from '../shared/sign-hints.view';

export type RecognitionLabViewHandlers = {
  chooseTerm(slug: string): void;
  analyze(): void;
};

const PERCENT = 100;

const listOrNothing = (items: string[]) => (items.length === 0 ? TEXT.lab.nothing : items.join(', '));

export class RecognitionLabView {
  readonly root: HTMLElement;
  readonly message = new MessageView();
  private readonly expected = element('div', { class: 'lab-expected' });
  private readonly result = element('div', { class: 'lab-result' });

  constructor(
    cameraPanel: HTMLElement,
    terms: readonly GlossaryTerm[],
    handlers: RecognitionLabViewHandlers,
  ) {
    const select = element(
      'select',
      { class: 'term-select', 'aria-label': TEXT.lab.chooseTerm },
      terms.map((term) => element('option', { value: term.slug }, [term.word])),
    );
    select.addEventListener('change', () => handlers.chooseTerm(select.value));
    this.root = element('main', { class: 'screen lab-screen' }, [
      screenHeader(TEXT.lab.title, TEXT.lab.intro),
      element('label', { class: 'term-picker' }, [TEXT.lab.chooseTerm, select]),
      element('div', { class: 'sticky-camera' }, [cameraPanel]),
      button(TEXT.lab.analyze, 'button is-primary is-large', () => handlers.analyze()),
      this.message.root,
      element('section', { class: 'card-panel' }, [element('h2', {}, [TEXT.lab.expected]), this.expected]),
      element('section', { class: 'card-panel' }, [element('h2', {}, [TEXT.lab.detected]), this.result]),
    ]);
  }

  showExpected(term: GlossaryTerm): void {
    replaceChildren(this.expected, term.variations.map((variation, index) =>
      element('div', { class: 'lab-variation' }, [element('h3', {}, [TEXT.hints.variation(index + 1, term.variations.length)]), signHints(variation)]),
    ));
    replaceChildren(this.result, []);
  }

  setBusy(busy: boolean): void {
    this.root.querySelectorAll('button, select').forEach((node) => ((node as HTMLButtonElement).disabled = busy));
  }

  showAnalysis({ evaluation, performance }: { evaluation: SignEvaluation; performance: CapturePerformance }, profile: RecognitionProfile): void {
    const verdict = (ok: boolean) => element('span', { class: ok ? 'verdict is-ok' : 'verdict is-missing' }, [ok ? TEXT.lab.yes : TEXT.lab.no]);
    replaceChildren(this.result, [
      element('p', { class: 'lab-stars' }, [TEXT.challenge.starsLabel(evaluation.stars), ' · ', evaluation.correct ? TEXT.challenge.correct : TEXT.challenge.wrong]),
      element('dl', { class: 'lab-checks' }, [
        element('dt', {}, [TEXT.hints.hand]),
        element('dd', {}, [
          verdict(evaluation.handshape),
          ' ',
          TEXT.lab.handshapeScore(Math.round(evaluation.bestHandshapeScore * PERCENT)),
          element('br'),
          TEXT.lab.postureHeld(evaluation.postureHeldMs, profile.handshapeHoldMs),
        ]),
        element('dt', {}, [TEXT.hints.place]),
        element('dd', {}, [verdict(evaluation.location), ' ', listOrNothing(evaluation.detectedRegions.map((region) => REGION_NAMES[region]))]),
        element('dt', {}, [TEXT.hints.movement]),
        element('dd', {}, [verdict(evaluation.movement), ' ', listOrNothing(evaluation.detectedMovements.map((family) => MOVEMENT_NAMES[family]))]),
      ]),
      element('p', { class: 'performance' }, [
        TEXT.lab.framesWithHands(evaluation.framesWithHands),
        ' · ',
        TEXT.lab.performance(performance.framesPerSecond, performance.averageInferenceMs),
      ]),
    ]);
  }
}
