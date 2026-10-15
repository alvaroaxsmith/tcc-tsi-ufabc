export interface Screen {
  mount(container: HTMLElement): void | Promise<void>;
  unmount(): void;
}

export type ScreenFactory = () => Screen;
