import { assignToPlayers, type PlayerFrame } from '../../../domain/recognition/player-frame.model';
import type { CameraPreview, FramingListener, PeopleInViewListener } from '../../../application/ports/camera-preview.port';
import type { FaceBox } from '../../../domain/recognition/player-frame.model';
import type {
  CaptureProgressListener,
  CapturedRound,
  PlayerFrameListener,
  RoundCaptureRequest,
  SignCapture,
} from '../../../application/ports/sign-capture.port';
import type { BrowserCameraAdapter } from '../browser/browser-camera.adapter';
import type { LandmarkOverlayAdapter } from './landmark-overlay.adapter';
import type { MediaPipeVisionAdapter } from './mediapipe-vision.adapter';

const PREVIEW_INTERVAL_MS = 250;
const CAPTURE_INTERVAL_MS = 66;
const ONE_SECOND_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const nextAnimationFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
const average = (values: number[]) => (values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length);

type ActiveRecording = { playerCount: number; players: PlayerFrame[][]; inferenceMs: number[] };

export class MediaPipeSignCaptureAdapter implements SignCapture, CameraPreview {
  private readonly stage = document.createElement('div');
  private readonly peopleListeners = new Set<PeopleInViewListener>();
  private readonly framingListeners = new Set<FramingListener>();
  private readonly playerWatchers = new Set<PlayerFrameListener>();
  private recording: ActiveRecording | null = null;
  private peopleInView = 0;
  private lastProcessedAt = -Infinity;
  private isLooping = false;

  constructor(
    private readonly camera: BrowserCameraAdapter,
    private readonly vision: MediaPipeVisionAdapter,
    private readonly overlay: LandmarkOverlayAdapter,
  ) {
    this.stage.className = 'camera-stage';
    this.stage.append(camera.video, overlay.canvas);
  }

  async attach(container: HTMLElement): Promise<void> {
    container.append(this.stage);
    await this.ensureRunning();
  }

  detach(): void {
    this.stage.remove();
  }

  shutdown(): void {
    this.isLooping = false;
    this.camera.stop();
    this.overlay.clear();
    this.detach();
  }

  onPeopleInView(listener: PeopleInViewListener): () => void {
    this.peopleListeners.add(listener);
    listener(this.peopleInView);
    return () => this.peopleListeners.delete(listener);
  }

  onFraming(listener: FramingListener): () => void {
    this.framingListeners.add(listener);
    return () => this.framingListeners.delete(listener);
  }

  watchPlayer(listener: PlayerFrameListener, onError: (error: unknown) => void): () => void {
    this.playerWatchers.add(listener);
    this.ensureRunning().catch((error: unknown) => {
      console.error(error);
      if (this.playerWatchers.has(listener)) onError(error);
    });
    return () => this.playerWatchers.delete(listener);
  }

  async captureRound(request: RoundCaptureRequest, onProgress?: CaptureProgressListener): Promise<CapturedRound> {
    await this.ensureRunning();
    await this.vision.expectPeople(request.playerCount);
    await this.countDown(request.countdownSeconds, onProgress);
    return this.record(request, onProgress);
  }

  private async countDown(seconds: number, onProgress?: CaptureProgressListener): Promise<void> {
    for (let secondsLeft = seconds; secondsLeft > 0; secondsLeft--) {
      onProgress?.({ stage: 'countdown', secondsLeft });
      await wait(ONE_SECOND_MS);
    }
  }

  private async record(request: RoundCaptureRequest, onProgress?: CaptureProgressListener): Promise<CapturedRound> {
    const recording: ActiveRecording = {
      playerCount: request.playerCount,
      players: Array.from({ length: request.playerCount }, () => []),
      inferenceMs: [],
    };
    this.recording = recording;
    const startedAt = performance.now();
    let elapsed = 0;
    while (elapsed < request.durationMs) {
      const fractionDone = elapsed / request.durationMs;
      onProgress?.({ stage: 'signing', fractionDone, secondsLeft: Math.ceil((request.durationMs - elapsed) / ONE_SECOND_MS) });
      await nextAnimationFrame();
      elapsed = performance.now() - startedAt;
    }
    onProgress?.({ stage: 'signing', fractionDone: 1, secondsLeft: 0 });
    this.recording = null;
    return {
      players: recording.players,
      performance: {
        framesPerSecond: recording.inferenceMs.length / (elapsed / ONE_SECOND_MS),
        averageInferenceMs: average(recording.inferenceMs),
      },
    };
  }

  private async ensureRunning(): Promise<void> {
    await this.vision.load();
    await this.camera.start();
    if (this.isLooping) return;
    this.isLooping = true;
    void this.processContinuously();
  }

  private async processContinuously(): Promise<void> {
    while (this.isLooping) {
      const timestamp = await nextAnimationFrame();
      const isTracking = this.recording !== null || this.playerWatchers.size > 0;
      const interval = isTracking ? CAPTURE_INTERVAL_MS : PREVIEW_INTERVAL_MS;
      const isWatched = this.stage.isConnected || this.recording !== null;
      if (!isWatched || !this.camera.isReady || timestamp - this.lastProcessedAt < interval) continue;
      this.lastProcessedAt = timestamp;
      if (this.recording) this.captureFrame(this.recording, timestamp);
      else if (this.playerWatchers.size > 0) this.watchFrame(timestamp);
      else this.previewFrame(timestamp);
    }
  }

  private previewFrame(timestamp: number): void {
    const faces = this.vision.detectFaces(this.camera.video, timestamp);
    this.overlay.drawFaces(faces, this.camera.video);
    this.updatePeopleInView(faces.length);
    this.reportFraming(faces, null);
  }

  private captureFrame(recording: ActiveRecording, timestamp: number): void {
    const startedAt = performance.now();
    const faces = this.vision.detectFaces(this.camera.video, timestamp);
    const hands = this.vision.detectHands(this.camera.video, timestamp);
    recording.inferenceMs.push(performance.now() - startedAt);
    const frames = assignToPlayers(faces, hands, recording.playerCount, this.camera.aspectRatio, timestamp);
    frames.forEach((frame, index) => recording.players[index]!.push(frame));
    this.overlay.drawPlayers(frames, this.camera.video);
    this.updatePeopleInView(faces.length);
    this.reportFraming(faces, hands.length);
  }

  private watchFrame(timestamp: number): void {
    const faces = this.vision.detectFaces(this.camera.video, timestamp);
    const hands = this.vision.detectHands(this.camera.video, timestamp);
    const frames = assignToPlayers(faces, hands, 1, this.camera.aspectRatio, timestamp);
    this.overlay.drawPlayers(frames, this.camera.video);
    this.updatePeopleInView(faces.length);
    this.reportFraming(faces, hands.length);
    const frame = frames[0];
    if (frame) this.playerWatchers.forEach((listener) => listener(frame));
  }

  private reportFraming(faces: FaceBox[], handsInView: number | null): void {
    const observation = { faces, aspectRatio: this.camera.aspectRatio, handsInView };
    this.framingListeners.forEach((listener) => listener(observation));
  }

  private updatePeopleInView(count: number): void {
    if (count === this.peopleInView) return;
    this.peopleInView = count;
    this.peopleListeners.forEach((listener) => listener(count));
  }
}
