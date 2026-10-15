import type { Screen } from '../shared/screen.model';
import { HomeView } from './home.view';

export class HomeController implements Screen {
  private readonly view = new HomeView();

  mount(container: HTMLElement): void {
    container.append(this.view.root);
  }

  unmount(): void {
    this.view.root.remove();
  }
}
