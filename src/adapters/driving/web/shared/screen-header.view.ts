import { hrefTo } from './app.router';
import { element } from './dom.util';
import { TEXT } from './pt-br-text.data';
import { svgDrawing } from './svg-drawing.view';
import { LOGO } from './logo.data';
import { UI_ICONS, type UiIcon } from './ui-icons.data';

const backBar = (): HTMLElement =>
  element('div', { class: 'screen-bar' }, [
    element('a', { href: hrefTo('home'), class: 'back-link' }, [svgDrawing(UI_ICONS.back, 'back-icon'), element('span', {}, [TEXT.back])]),
    svgDrawing(LOGO, 'screen-bar-logo'),
  ]);

const titleRow = (title: string, icon?: UiIcon): HTMLElement =>
  element('div', { class: 'screen-title' }, [icon && svgDrawing(UI_ICONS[icon], 'screen-title-icon'), element('h1', {}, [title])]);

export const screenHeader = (title: string, intro?: string, icon?: UiIcon): HTMLElement =>
  element('header', { class: 'screen-header' }, [
    backBar(),
    titleRow(title, icon),
    intro && element('p', { class: 'screen-intro' }, [intro]),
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
