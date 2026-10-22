import type { ResearchService } from '../../../../application/services/research.service';
import { findTerm, type GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import type { ReceptionQuestion } from '../../../../domain/research/reception-test.model';
import { ReceptionTestView } from './reception-test.view';

export class ReceptionTestController {
  readonly view = new ReceptionTestView();

  constructor(
    private readonly research: ResearchService,
    private readonly terms: readonly GlossaryTerm[],
  ) {}

  async run(isActive: () => boolean): Promise<void> {
    const questions = this.research.receptionTest();
    for (const [index, question] of questions.entries()) {
      if (!isActive()) return;
      await this.ask(question, index + 1, questions.length);
    }
  }

  private ask(question: ReceptionQuestion, position: number, total: number): Promise<void> {
    const term = this.termOf(question.slug);
    const options = question.options.map((slug) => this.termOf(slug));
    return new Promise((resolve) => {
      const shownAt = performance.now();
      this.view.showQuestion(term, options, position, total, (chosenSlug) => {
        this.research.answerReception(question, chosenSlug, performance.now() - shownAt);
        resolve();
      });
    });
  }

  private termOf(slug: string): GlossaryTerm {
    const term = findTerm(this.terms, slug);
    if (!term) throw new Error(`Unknown term ${slug}`);
    return term;
  }
}
