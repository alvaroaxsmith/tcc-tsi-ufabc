import type { DetectedHand } from './hand.model';
import { wristOf } from './hand.model';

export type FaceBox = { centerX: number; centerY: number; width: number; height: number };

export type PlayerFrame = { timestampMs: number; face: FaceBox | null; hands: DetectedHand[] };

const MAX_HANDS_PER_PLAYER = 2;
const MAX_HAND_DISTANCE_IN_FACE_WIDTHS = 3;

const largestFirst = (a: FaceBox, b: FaceBox) => b.width - a.width;
const screenLeftFirst = (a: FaceBox, b: FaceBox) => b.centerX - a.centerX;

function slotByScreenPosition(face: FaceBox, playerCount: number, imageWidth: number): number {
  const fractionFromScreenLeft = 1 - face.centerX / imageWidth;
  return Math.min(playerCount - 1, Math.max(0, Math.floor(fractionFromScreenLeft * playerCount)));
}

function seatFaces(faces: FaceBox[], playerCount: number, imageWidth: number): (FaceBox | null)[] {
  const players = [...faces].sort(largestFirst).slice(0, playerCount).sort(screenLeftFirst);
  if (players.length === playerCount) return players;
  const seats: (FaceBox | null)[] = Array.from({ length: playerCount }, () => null);
  players.forEach((face) => {
    const preferred = slotByScreenPosition(face, playerCount, imageWidth);
    const free = seats[preferred] === null ? preferred : seats.findIndex((seat) => seat === null);
    seats[free] = face;
  });
  return seats;
}

function nearestSeat(hand: DetectedHand, seats: (FaceBox | null)[]): number | null {
  const wrist = wristOf(hand);
  const candidates = seats
    .flatMap((face, seat) => (face ? [{ seat, distance: Math.abs(wrist.x - face.centerX) / face.width }] : []))
    .filter((candidate) => candidate.distance <= MAX_HAND_DISTANCE_IN_FACE_WIDTHS)
    .sort((a, b) => a.distance - b.distance);
  return candidates[0]?.seat ?? null;
}

export function assignToPlayers(
  faces: FaceBox[],
  hands: DetectedHand[],
  playerCount: number,
  imageWidth: number,
  timestampMs: number,
): PlayerFrame[] {
  const seats = seatFaces(faces, playerCount, imageWidth);
  const frames: PlayerFrame[] = seats.map((face) => ({ timestampMs, face, hands: [] }));
  const nobodySeated = seats.every((seat) => seat === null);
  for (const hand of hands) {
    const seat = nobodySeated && playerCount === 1 ? 0 : nearestSeat(hand, seats);
    if (seat !== null && frames[seat]!.hands.length < MAX_HANDS_PER_PLAYER) frames[seat]!.hands.push(hand);
  }
  return frames;
}
