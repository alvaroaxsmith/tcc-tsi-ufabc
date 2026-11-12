import { hrefTo, type Route } from '../shared/app.router';
import { element } from '../shared/dom.util';
import { openMojiImage } from '../shared/openmoji.view';
import { TEXT } from '../shared/pt-br-text.data';

const menuLink = (route: Route, iconCode: string, label: string, hint: string, className = '') =>
  element('a', { href: hrefTo(route), class: `menu-link ${className}` }, [
    openMojiImage(iconCode, '', 'menu-icon'),
    element('span', { class: 'menu-label' }, [label]),
    element('span', { class: 'menu-hint' }, [hint]),
  ]);

export class HomeView {
  readonly root = element('main', { class: 'screen home-screen' }, [
    element('header', { class: 'home-header' }, [
      openMojiImage('1F91F', '', 'home-logo'),
      element('h1', {}, [TEXT.appName]),
      element('p', { class: 'home-tagline' }, [TEXT.appTagline]),
    ]),
    element('nav', { class: 'home-menu' }, [
      menuLink('online', '1F310', TEXT.home.online, TEXT.home.onlineHint, 'is-primary'),
      menuLink('play', '1F0CF', TEXT.home.play, TEXT.home.playHint),
      menuLink('learn', '1F393', TEXT.home.learn, TEXT.home.learnHint),
      menuLink('lab', '1F52C', TEXT.home.lab, TEXT.home.labHint),
      menuLink('decks', '2699', TEXT.home.decks, TEXT.home.decksHint),
    ]),
  ]);
}
