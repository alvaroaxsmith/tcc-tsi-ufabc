const PREFERRED_WIDTH = 640;
const PREFERRED_HEIGHT = 480;

export class CameraUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Camera unavailable', { cause });
    this.name = 'CameraUnavailableError';
  }
}

export class BrowserCameraAdapter {
  readonly video: HTMLVideoElement;
  private stream: MediaStream | null = null;

  constructor() {
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.autoplay = true;
  }

  get isReady(): boolean {
    return this.stream !== null && this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
  }

  get aspectRatio(): number {
    return this.video.videoHeight > 0 ? this.video.videoWidth / this.video.videoHeight : PREFERRED_WIDTH / PREFERRED_HEIGHT;
  }

  async start(): Promise<void> {
    if (this.stream) return this.resumeIfPaused();
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: PREFERRED_WIDTH }, height: { ideal: PREFERRED_HEIGHT } },
      });
    } catch (error) {
      throw new CameraUnavailableError(error);
    }
    this.video.srcObject = this.stream;
    await this.video.play();
  }

  private async resumeIfPaused(): Promise<void> {
    if (this.video.paused) await this.video.play();
  }

  stop(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.video.srcObject = null;
  }
}
