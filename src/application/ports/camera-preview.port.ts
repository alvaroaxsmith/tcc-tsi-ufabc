export type PeopleInViewListener = (peopleInView: number) => void;

export interface CameraPreview {
  attach(container: HTMLElement): Promise<void>;
  detach(): void;
  shutdown(): void;
  onPeopleInView(listener: PeopleInViewListener): () => void;
}
