import type { Deck } from '../../../../domain/decks/deck.model';
import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { DECK_NAMES, DECK_NOTES } from '../decks/deck-text.data';
import { button, element, replaceChildren } from '../shared/dom.util';
import { TEXT } from '../shared/pt-br-text.data';
import { screenHeader } from '../shared/screen-header.view';
import { signHints, sourceCredit } from '../shared/sign-hints.view';
import { signVideoOnDemand } from '../shared/sign-video.view';
import { termSymbol } from '../shared/term-symbol.view';

export class LearnView {
  readonly root: HTMLElement;

  private readonly deckNote = element('p', { class: 'deck-review-note', hidden: true });
  private readonly termList = element('ul', { class: 'term-list' });

  constructor(decks: readonly Deck[], glossaryUrl: string, alphabetUrl: string) {
    this.root = element('main', { class: 'screen learn-screen' }, [
      screenHeader(TEXT.learn.title, TEXT.learn.intro),
      decks.length > 1 && this.deckTabs(decks),
      this.deckNote,
      this.termList,
      element('footer', { class: 'credits' }, [
        element('p', {}, [TEXT.learn.credits]),
        element('a', { href: glossaryUrl, target: '_blank', rel: 'noopener' }, [TEXT.learn.glossaryLink]),
        element('p', {}, [TEXT.learn.alphabetCredits]),
        element('a', { href: alphabetUrl, target: '_blank', rel: 'noopener' }, [TEXT.learn.alphabetLink]),
      ]),
    ]);
    if (decks.length === 1) this.showTerms(decks[0]!);
  }

  private showTerms(deck: Deck): void {
    const note = DECK_NOTES[deck.id];
    this.deckNote.hidden = note === undefined;
    this.deckNote.textContent = note ?? '';
    replaceChildren(this.termList, deck.terms.map((term) => this.termCard(term)));
  }

  private deckTabs(decks: readonly Deck[]): HTMLElement {
    const tabs = element('div', { class: 'variation-tabs', role: 'tablist' });
    const show = (index: number) => {
      this.showTerms(decks[index]!);
      tabs.querySelectorAll('button').forEach((tab, tabIndex) => tab.setAttribute('aria-selected', String(tabIndex === index)));
    };
    decks.forEach((deck, index) => tabs.append(button(DECK_NAMES[deck.id] ?? deck.id, 'variation-tab', () => show(index), { role: 'tab' })));
    show(0);
    return tabs;
  }

  private termCard(term: GlossaryTerm): HTMLLIElement {
    const details = element('div', { class: 'term-details' });
    const tabs = element('div', { class: 'variation-tabs', role: 'tablist' });
    const show = (index: number) => {
      const variation = term.variations[index]!;
      replaceChildren(details, [
        signVideoOnDemand(term, variation),
        signHints(variation),
        sourceCredit(variation),
      ]);
      tabs.querySelectorAll('button').forEach((tab, tabIndex) => tab.setAttribute('aria-selected', String(tabIndex === index)));
    };
    if (term.variations.length > 1) {
      term.variations.forEach((_, index) =>
        tabs.append(button(TEXT.hints.variation(index + 1, term.variations.length), 'variation-tab', () => show(index), { role: 'tab' })),
      );
    }
    show(0);
    return element('li', { class: 'term-card' }, [
      element('div', { class: 'term-title' }, [termSymbol(term, 'term-symbol'), element('h2', {}, [term.word])]),
      term.variations.length > 1 && tabs,
      details,
    ]);
  }
}
