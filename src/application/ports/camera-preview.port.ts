import type { FramingObservation } from '../../domain/recognition/framing.model';

export type PeopleInViewListener = (peopleInView: number) => void;

export type FramingListener = (observation: FramingObservation) => void;

export class CameraUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Camera unavailable', { cause });
    this.name = 'CameraUnavailableError';
  }
}

export interface CameraPreview {
  attach(container: HTMLElement): Promise<void>;
  detach(): void;
  shutdown(): void;
  onPeopleInView(listener: PeopleInViewListener): () => void;
  onFraming(listener: FramingListener): () => void;
}
