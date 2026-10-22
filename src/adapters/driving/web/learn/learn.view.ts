import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { button, element, replaceChildren } from '../shared/dom.util';
import { openMojiImage } from '../shared/openmoji.view';
import { TEXT } from '../shared/pt-br-text.data';
import { screenHeader } from '../shared/screen-header.view';
import { signHints, sourceCredit } from '../shared/sign-hints.view';
import { youTubeOnDemand } from '../shared/youtube-player.view';

export class LearnView {
  readonly root: HTMLElement;

  constructor(
    terms: readonly GlossaryTerm[],
    glossaryUrl: string,
    private readonly onVideoPlayed?: (slug: string) => void,
  ) {
    this.root = element('main', { class: 'screen learn-screen' }, [
      screenHeader(TEXT.learn.title, TEXT.learn.intro),
      element('ul', { class: 'term-list' }, terms.map((term) => this.termCard(term))),
      element('footer', { class: 'credits' }, [
        element('p', {}, [TEXT.learn.credits]),
        element('a', { href: glossaryUrl, target: '_blank', rel: 'noopener' }, [TEXT.learn.glossaryLink]),
      ]),
    ]);
  }

  private termCard(term: GlossaryTerm): HTMLLIElement {
    const details = element('div', { class: 'term-details' });
    const tabs = element('div', { class: 'variation-tabs', role: 'tablist' });
    const show = (index: number) => {
      const variation = term.variations[index]!;
      replaceChildren(details, [
        youTubeOnDemand(variation.youTubeId, TEXT.hints.playVideo(term.word), () => this.onVideoPlayed?.(term.slug)),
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
      element('div', { class: 'term-title' }, [openMojiImage(term.openMojiCode, '', 'term-symbol'), element('h2', {}, [term.word])]),
      term.variations.length > 1 && tabs,
      details,
    ]);
  }
}
