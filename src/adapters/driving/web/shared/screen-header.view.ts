import { hrefTo } from './app.router';
import { element } from './dom.util';
import { TEXT } from './pt-br-text.data';
import { svgDrawing } from './svg-drawing.view';
import { UI_ICONS } from './ui-icons.data';

export const screenHeader = (title: string, intro?: string): HTMLElement =>
  element('header', { class: 'screen-header' }, [
    element('a', { href: hrefTo('home'), class: 'back-link', 'aria-label': TEXT.back }, [svgDrawing(UI_ICONS.back, 'back-icon')]),
    element('div', {}, [element('h1', {}, [title]), intro && element('p', { class: 'screen-intro' }, [intro])]),
  ]);

export type MessageTone = 'info' | 'success' | 'error';

export class MessageView {
  readonly root = element('p', { class: 'message', role: 'status', hidden: true });

  show(text: string, tone: MessageTone): void {
    this.root.hidden = false;
    this.root.textContent = text;
    this.root.dataset.tone = tone;
  }

  hide(): void {
    this.root.hidden = true;
  }
}
