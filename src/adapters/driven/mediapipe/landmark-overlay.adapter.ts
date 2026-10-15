import { HandLandmarker } from '@mediapipe/tasks-vision';
import type { DetectedHand } from '../../../domain/recognition/hand.model';
import type { FaceBox } from '../../../domain/recognition/player-frame.model';

const PLAYER_COLORS = ['#5b3df5', '#f77f00', '#1f8a70', '#d62e7a'];
const POINT_RADIUS = 4;
const LINE_WIDTH = 3;
const FACE_LINE_WIDTH = 4;

type CanvasSize = { width: number; height: number; aspectRatio: number };

export class LandmarkOverlayAdapter {
  readonly canvas = document.createElement('canvas');
  private readonly context = this.canvas.getContext('2d');

  clear(): void {
    this.context?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawFaces(faces: FaceBox[], video: HTMLVideoElement): void {
    const size = this.prepare(video);
    if (!this.context || !size) return;
    faces.forEach((face, index) => this.drawFace(this.context!, face, size, index));
  }

  drawPlayers(players: { face: FaceBox | null; hands: DetectedHand[] }[], video: HTMLVideoElement): void {
    const size = this.prepare(video);
    if (!this.context || !size) return;
    players.forEach((player, index) => {
      if (player.face) this.drawFace(this.context!, player.face, size, index);
      player.hands.forEach((hand) => this.drawHand(this.context!, hand, size, PLAYER_COLORS[index % PLAYER_COLORS.length]!));
    });
  }

  private prepare(video: HTMLVideoElement): CanvasSize | null {
    if (video.videoWidth === 0) return null;
    if (this.canvas.width !== video.videoWidth) this.canvas.width = video.videoWidth;
    if (this.canvas.height !== video.videoHeight) this.canvas.height = video.videoHeight;
    this.clear();
    return { width: video.videoWidth, height: video.videoHeight, aspectRatio: video.videoWidth / video.videoHeight };
  }

  private drawFace(context: CanvasRenderingContext2D, face: FaceBox, size: CanvasSize, index: number): void {
    const toPixelsX = (square: number) => (square / size.aspectRatio) * size.width;
    context.strokeStyle = PLAYER_COLORS[index % PLAYER_COLORS.length]!;
    context.lineWidth = FACE_LINE_WIDTH;
    context.strokeRect(
      toPixelsX(face.centerX - face.width / 2),
      (face.centerY - face.height / 2) * size.height,
      toPixelsX(face.width),
      face.height * size.height,
    );
  }

  private drawHand(context: CanvasRenderingContext2D, hand: DetectedHand, size: CanvasSize, color: string): void {
    const toCanvas = (index: number) => ({
      x: (hand.points[index]!.x / size.aspectRatio) * size.width,
      y: hand.points[index]!.y * size.height,
    });
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = LINE_WIDTH;
    for (const { start, end } of HandLandmarker.HAND_CONNECTIONS) {
      const from = toCanvas(start);
      const to = toCanvas(end);
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
    }
    hand.points.forEach((_, index) => {
      const point = toCanvas(index);
      context.beginPath();
      context.arc(point.x, point.y, POINT_RADIUS, 0, Math.PI * 2);
      context.fill();
    });
  }
}
