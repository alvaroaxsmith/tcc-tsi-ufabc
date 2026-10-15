import type { Screen, ScreenFactory } from './screen.model';

export type Route = 'home' | 'learn' | 'play' | 'lab';

const ROUTE_PREFIX = '#/';
const DEFAULT_ROUTE: Route = 'home';

export const hrefTo = (route: Route): string => `${ROUTE_PREFIX}${route === DEFAULT_ROUTE ? '' : route}`;

export class AppRouter {
  private current: Screen | null = null;

  constructor(
    private readonly outlet: HTMLElement,
    private readonly screens: Record<Route, ScreenFactory>,
  ) {}

  start(): void {
    window.addEventListener('hashchange', () => this.render());
    this.render();
  }

  private currentRoute(): Route {
    const path = location.hash.slice(ROUTE_PREFIX.length);
    return path in this.screens ? (path as Route) : DEFAULT_ROUTE;
  }

  private render(): void {
    this.current?.unmount();
    this.outlet.replaceChildren();
    this.current = this.screens[this.currentRoute()]();
    void this.current.mount(this.outlet);
    window.scrollTo(0, 0);
  }
}
