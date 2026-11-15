import { angleBetween, centroid, clamp, distance, planarDistance, subtract, type Point } from './geometry.util';

export type HandSide = 'Right' | 'Left';

export type DetectedHand = { side: HandSide; points: Point[]; worldPoints?: Point[] };

export type Finger = 'index' | 'middle' | 'ring' | 'pinky';

export type ThumbPosition = 'extended' | 'alongside' | 'across' | 'touching';

export type SpreadFinger = 'middle' | 'ring' | 'pinky';

export type PalmOrientation = 'front' | 'back' | 'side' | 'up' | 'down';

export type HandPose = {
  extension: Record<Finger, number>;
  thumb: ThumbPosition;
  spreadFromIndex: Record<SpreadFinger, number>;
  palm: PalmOrientation;
};

export const HAND_LANDMARK_COUNT = 21;
export const FINGERS: readonly Finger[] = ['index', 'middle', 'ring', 'pinky'];

const WRIST = 0;
const THUMB_TIP = 4;
const MIDDLE_FINGER_BASE = 9;
const PINKY_BASE = 17;
const FINGER_JOINTS: Record<Finger, readonly [number, number, number, number]> = {
  index: [5, 6, 7, 8],
  middle: [9, 10, 11, 12],
  ring: [13, 14, 15, 16],
  pinky: [17, 18, 19, 20],
};

const FULL_CURL_RADIANS = (240 * Math.PI) / 180;
const THUMB_TOUCH_DISTANCE = 0.35;
const THUMB_ACROSS_DISTANCE = 0.75;
const THUMB_EXTENDED_DISTANCE = 0.8;
const MINIMUM_PALM_SIZE = 1e-6;

const pointAt = (hand: DetectedHand, index: number): Point => hand.points[index]!;

const shapePoints = (hand: DetectedHand): Point[] =>
  hand.worldPoints && hand.worldPoints.length >= HAND_LANDMARK_COUNT ? hand.worldPoints : hand.points;

export const isComplete = (hand: DetectedHand): boolean => hand.points.length >= HAND_LANDMARK_COUNT;

export const palmSize = (hand: DetectedHand): number =>
  Math.max(planarDistance(pointAt(hand, WRIST), pointAt(hand, MIDDLE_FINGER_BASE)), MINIMUM_PALM_SIZE);

export const handCenter = (hand: DetectedHand): Point => centroid(hand.points);

export const wristOf = (hand: DetectedHand): Point => pointAt(hand, WRIST);

export const fingertipOf = (hand: DetectedHand, finger: Finger): Point => pointAt(hand, FINGER_JOINTS[finger][3]);

function fingerExtension(points: Point[], finger: Finger): number {
  const [base, middleJoint, lastJoint, tip] = FINGER_JOINTS[finger].map((index) => points[index]!) as [Point, Point, Point, Point];
  const wrist = points[WRIST]!;
  const segments = [subtract(base, wrist), subtract(middleJoint, base), subtract(lastJoint, middleJoint), subtract(tip, lastJoint)];
  const totalBend = segments.slice(1).reduce((sum, segment, i) => sum + angleBetween(segments[i]!, segment), 0);
  return clamp(1 - totalBend / FULL_CURL_RADIANS, 0, 1);
}

function thumbPosition(points: Point[]): ThumbPosition {
  const palm = Math.max(distance(points[WRIST]!, points[MIDDLE_FINGER_BASE]!), MINIMUM_PALM_SIZE);
  const thumbTip = points[THUMB_TIP]!;
  const relative = (index: number) => distance(thumbTip, points[index]!) / palm;
  const touchesAFingertip = FINGERS.some((finger) => relative(FINGER_JOINTS[finger][3]) < THUMB_TOUCH_DISTANCE);
  if (touchesAFingertip) return 'touching';
  if (relative(PINKY_BASE) < THUMB_ACROSS_DISTANCE) return 'across';
  if (relative(FINGER_JOINTS.index[0]) > THUMB_EXTENDED_DISTANCE) return 'extended';
  return 'alongside';
}

const fingerDirection = (points: Point[], finger: Finger): Point =>
  subtract(points[FINGER_JOINTS[finger][3]]!, points[FINGER_JOINTS[finger][0]]!);

function spreadFromIndex(points: Point[]): Record<SpreadFinger, number> {
  const index = fingerDirection(points, 'index');
  return {
    middle: angleBetween(index, fingerDirection(points, 'middle')),
    ring: angleBetween(index, fingerDirection(points, 'ring')),
    pinky: angleBetween(index, fingerDirection(points, 'pinky')),
  };
}

export const palmSideSign = (side: HandSide): number => (side === 'Right' ? 1 : -1);

function cross(a: Point, b: Point): Point {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

function palmOrientation(points: Point[], side: HandSide): PalmOrientation {
  const wrist = points[WRIST]!;
  const normal = cross(subtract(points[FINGER_JOINTS.index[0]]!, wrist), subtract(points[PINKY_BASE]!, wrist));
  const sign = palmSideSign(side);
  const [x, y, z] = [normal.x * sign, normal.y * sign, normal.z * sign];
  const largest = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
  if (largest === Math.abs(z)) return z < 0 ? 'front' : 'back';
  if (largest === Math.abs(y)) return y < 0 ? 'up' : 'down';
  return 'side';
}

export function describeHandPose(hand: DetectedHand): HandPose {
  const points = shapePoints(hand);
  return {
    extension: {
      index: fingerExtension(points, 'index'),
      middle: fingerExtension(points, 'middle'),
      ring: fingerExtension(points, 'ring'),
      pinky: fingerExtension(points, 'pinky'),
    },
    thumb: thumbPosition(points),
    spreadFromIndex: spreadFromIndex(points),
    palm: palmOrientation(hand.points, hand.side),
  };
}

export const meanExtension = (pose: HandPose): number =>
  FINGERS.reduce((sum, finger) => sum + pose.extension[finger], 0) / FINGERS.length;

export function palmOrientationRadians(hand: DetectedHand): number {
  const direction = subtract(pointAt(hand, MIDDLE_FINGER_BASE), pointAt(hand, WRIST));
  return Math.atan2(direction.y, direction.x);
}
