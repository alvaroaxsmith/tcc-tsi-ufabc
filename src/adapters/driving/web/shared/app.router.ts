import type { Screen, ScreenFactory } from './screen.model';

export type Route = 'home' | 'learn' | 'play' | 'online' | 'lab' | 'research' | 'research-videos' | 'decks';

export type ScreenFactories = Partial<Record<Route, ScreenFactory>>;

const ROUTE_PREFIX = '#/';
const QUERY_SEPARATOR = '?';
const DEFAULT_ROUTE: Route = 'home';

export const hrefTo = (route: Route, query?: Record<string, string>): string => {
  const path = `${ROUTE_PREFIX}${route === DEFAULT_ROUTE ? '' : route}`;
  return query ? `${path}${QUERY_SEPARATOR}${new URLSearchParams(query)}` : path;
};

export const absoluteUrlTo = (route: Route, query?: Record<string, string>): string =>
  `${location.origin}${location.pathname}${hrefTo(route, query)}`;

export const currentQuery = (): URLSearchParams => new URLSearchParams(location.hash.split(QUERY_SEPARATOR)[1] ?? '');

export class AppRouter {
  private current: Screen | null = null;

  constructor(
    private readonly outlet: HTMLElement,
    private readonly screens: ScreenFactories,
  ) {}

  start(): void {
    window.addEventListener('hashchange', () => this.render());
    this.render();
  }

  private currentRoute(): Route {
    const path = location.hash.slice(ROUTE_PREFIX.length).split(QUERY_SEPARATOR)[0] ?? '';
    return Object.hasOwn(this.screens, path) ? (path as Route) : DEFAULT_ROUTE;
  }

  private render(): void {
    this.current?.unmount();
    this.outlet.replaceChildren();
    this.current = this.screens[this.currentRoute()]!();
    void this.current.mount(this.outlet);
    window.scrollTo(0, 0);
  }
}
