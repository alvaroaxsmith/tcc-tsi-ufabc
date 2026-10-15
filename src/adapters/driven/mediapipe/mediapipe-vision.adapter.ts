import {
  FaceDetector,
  FilesetResolver,
  HandLandmarker,
  type Detection,
  type HandLandmarkerResult,
} from '@mediapipe/tasks-vision';
import type { DetectedHand, HandSide } from '../../../domain/recognition/hand.model';
import type { FaceBox } from '../../../domain/recognition/player-frame.model';

const MEDIAPIPE_BASE_PATH = `${import.meta.env.BASE_URL}mediapipe`;
const HAND_MODEL_PATH = `${MEDIAPIPE_BASE_PATH}/models/hand_landmarker.task`;
const FACE_MODEL_PATH = `${MEDIAPIPE_BASE_PATH}/models/blaze_face_short_range.tflite`;
const HANDS_PER_PERSON = 2;
const MINIMUM_FACE_CONFIDENCE = 0.5;

const DELEGATE = 'CPU';
type WasmFileset = Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>;
type ImageSize = { width: number; height: number; aspectRatio: number };

function toFaceBox(detection: Detection, image: ImageSize): FaceBox | null {
  const box = detection.boundingBox;
  if (!box) return null;
  const toSquareX = (pixels: number) => (pixels / image.width) * image.aspectRatio;
  const toUnitY = (pixels: number) => pixels / image.height;
  return {
    centerX: toSquareX(box.originX + box.width / 2),
    centerY: toUnitY(box.originY + box.height / 2),
    width: toSquareX(box.width),
    height: toUnitY(box.height),
  };
}

function toDetectedHands(result: HandLandmarkerResult, aspectRatio: number): DetectedHand[] {
  return result.landmarks.map((points, index) => ({
    side: (result.handedness[index]?.[0]?.categoryName ?? 'Right') as HandSide,
    points: points.map(({ x, y, z }) => ({ x: x * aspectRatio, y, z: z * aspectRatio })),
    worldPoints: result.worldLandmarks[index]?.map(({ x, y, z }) => ({ x, y, z })),
  }));
}

export class MediaPipeVisionAdapter {
  private handLandmarker: HandLandmarker | null = null;
  private faceDetector: FaceDetector | null = null;
  private loading: Promise<void> | null = null;
  private maximumHands = HANDS_PER_PERSON;

  load(): Promise<void> {
    this.loading ??= this.createTasks();
    return this.loading;
  }

  async expectPeople(peopleCount: number): Promise<void> {
    const maximumHands = peopleCount * HANDS_PER_PERSON;
    if (maximumHands === this.maximumHands || !this.handLandmarker) return;
    this.maximumHands = maximumHands;
    await this.handLandmarker.setOptions({ numHands: maximumHands });
  }

  detectFaces(video: HTMLVideoElement, timestampMs: number): FaceBox[] {
    const image = this.imageSizeOf(video);
    return this.requireFaceDetector()
      .detectForVideo(video, timestampMs)
      .detections.flatMap((detection) => toFaceBox(detection, image) ?? []);
  }

  detectHands(video: HTMLVideoElement, timestampMs: number): DetectedHand[] {
    const result = this.requireHandLandmarker().detectForVideo(video, timestampMs);
    return toDetectedHands(result, this.imageSizeOf(video).aspectRatio);
  }

  private imageSizeOf(video: HTMLVideoElement): ImageSize {
    return { width: video.videoWidth, height: video.videoHeight, aspectRatio: video.videoWidth / video.videoHeight };
  }

  private requireHandLandmarker(): HandLandmarker {
    if (!this.handLandmarker) throw new Error('Hand landmarker used before loading');
    return this.handLandmarker;
  }

  private requireFaceDetector(): FaceDetector {
    if (!this.faceDetector) throw new Error('Face detector used before loading');
    return this.faceDetector;
  }

  private async createTasks(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(`${MEDIAPIPE_BASE_PATH}/wasm`);
    [this.handLandmarker, this.faceDetector] = await Promise.all([this.createHandLandmarker(vision), this.createFaceDetector(vision)]);
  }

  private createHandLandmarker(vision: WasmFileset): Promise<HandLandmarker> {
    return HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: HAND_MODEL_PATH, delegate: DELEGATE },
      runningMode: 'VIDEO',
      numHands: this.maximumHands,
    });
  }

  private createFaceDetector(vision: WasmFileset): Promise<FaceDetector> {
    return FaceDetector.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL_PATH, delegate: DELEGATE },
      runningMode: 'VIDEO',
      minDetectionConfidence: MINIMUM_FACE_CONFIDENCE,
    });
  }
}
