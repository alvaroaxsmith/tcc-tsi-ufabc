import { hrefTo, type Route } from '../shared/app.router';
import { APP_VERSION, versionLabel } from '../shared/app-version.data';
import { element } from '../shared/dom.util';
import { LOGO } from '../shared/logo.data';
import { TEXT } from '../shared/pt-br-text.data';
import { svgDrawing } from '../shared/svg-drawing.view';
import { UI_ICONS, type UiIcon } from '../shared/ui-icons.data';

const menuLink = (route: Route, icon: UiIcon, label: string, hint: string, className = '') =>
  element('a', { href: hrefTo(route), class: `menu-link ${className}` }, [
    svgDrawing(UI_ICONS[icon], 'menu-icon'),
    element('span', { class: 'menu-label' }, [label]),
    element('span', { class: 'menu-hint' }, [hint]),
  ]);

export class HomeView {
  readonly root = element('main', { class: 'screen home-screen' }, [
    element('header', { class: 'home-header' }, [
      svgDrawing(LOGO, 'home-logo', TEXT.appName),
      element('h1', { class: 'wordmark' }, [TEXT.appNameLead, element('span', { class: 'wordmark-accent' }, [TEXT.appNameAccent])]),
      element('p', { class: 'home-tagline' }, [TEXT.appTagline]),
    ]),
    element('nav', { class: 'home-menu' }, [
      menuLink('online', 'online', TEXT.home.online, TEXT.home.onlineHint, 'is-primary'),
      menuLink('play', 'play', TEXT.home.play, TEXT.home.playHint),
      menuLink('learn', 'learn', TEXT.home.learn, TEXT.home.learnHint),
      menuLink('lab', 'lab', TEXT.home.lab, TEXT.home.labHint),
      menuLink('decks', 'decks', TEXT.home.decks, TEXT.home.decksHint),
    ]),
    element('footer', { class: 'home-footer' }, [element('p', {}, [versionLabel(APP_VERSION)])]),
  ]);
}
