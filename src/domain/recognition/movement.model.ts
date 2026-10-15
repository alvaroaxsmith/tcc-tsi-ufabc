import { median, planarDistance, type Point } from './geometry.util';
import {
  describeHandPose,
  fingertipOf,
  handCenter,
  meanExtension,
  palmOrientationRadians,
  palmSize,
  wristOf,
  type DetectedHand,
} from './hand.model';
import type { FaceBox } from './player-frame.model';

export type MovementFamily =
  | 'still'
  | 'linear'
  | 'circular'
  | 'reversal'
  | 'oscillation'
  | 'contact'
  | 'approach'
  | 'separation'
  | 'handShapeChange'
  | 'wristRotation';

export type MovementSample = { timestampMs: number; dominant: DetectedHand; base: DetectedHand | null; face: FaceBox | null };

const MINIMUM_SAMPLES = 3;
const MINIMUM_DURATION_MS = 250;
const SMOOTHING_WINDOW = 3;
const STILL_MAXIMUM_PATH = 0.8;
const LINEAR_MINIMUM_STRAIGHTNESS = 0.6;
const CIRCULAR_MINIMUM_PATH = 1.5;
const CIRCULAR_MINIMUM_TURN = Math.PI;
const TURN_STEP_MINIMUM = 0.05;
const REVERSAL_HYSTERESIS = 0.3;
const CONTACT_DISTANCE_IN_PALMS = 0.6;
const FACE_CONTACT_HALF_WIDTH = 0.5;
const FACE_CONTACT_HALF_HEIGHT = 0.6;
const HAND_DISTANCE_CHANGE_IN_PALMS = 0.6;
const MINIMUM_SAMPLES_WITH_BOTH_HANDS = 3;
const HAND_SHAPE_CHANGE_MINIMUM = 0.35;
const WRIST_ROTATION_MINIMUM = (50 * Math.PI) / 180;

type Planar = { x: number; y: number };

function smooth(points: Planar[]): Planar[] {
  return points.map((_, index) => {
    const window = points.slice(Math.max(0, index - SMOOTHING_WINDOW + 1), index + 1);
    return {
      x: window.reduce((sum, p) => sum + p.x, 0) / window.length,
      y: window.reduce((sum, p) => sum + p.y, 0) / window.length,
    };
  });
}

const stepsOf = (track: Planar[]): Planar[] =>
  track.slice(1).map((point, i) => ({ x: point.x - track[i]!.x, y: point.y - track[i]!.y }));

const magnitude = (v: Planar) => Math.hypot(v.x, v.y);

function totalTurn(steps: Planar[], minimumStep: number): number {
  const meaningful = steps.filter((step) => magnitude(step) > minimumStep);
  return meaningful.slice(1).reduce((sum, step, i) => {
    const previous = meaningful[i]!;
    return sum + Math.atan2(previous.x * step.y - previous.y * step.x, previous.x * step.x + previous.y * step.y);
  }, 0);
}

function principalAxis(track: Planar[]): Planar {
  const meanX = track.reduce((sum, p) => sum + p.x, 0) / track.length;
  const meanY = track.reduce((sum, p) => sum + p.y, 0) / track.length;
  let xx = 0;
  let xy = 0;
  let yy = 0;
  for (const p of track) {
    xx += (p.x - meanX) ** 2;
    xy += (p.x - meanX) * (p.y - meanY);
    yy += (p.y - meanY) ** 2;
  }
  const angle = 0.5 * Math.atan2(2 * xy, xx - yy);
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

function countReversals(values: number[], hysteresis: number): number {
  let reversals = 0;
  let direction = 0;
  let anchor = values[0] ?? 0;
  for (const value of values) {
    const change = value - anchor;
    if (direction === 0) {
      if (Math.abs(change) >= hysteresis) [direction, anchor] = [Math.sign(change), value];
      continue;
    }
    if (change * direction > 0) anchor = value;
    else if (Math.abs(change) >= hysteresis) [reversals, direction, anchor] = [reversals + 1, -direction, value];
  }
  return reversals;
}

function trajectoryFamilies(samples: MovementSample[], scale: number): MovementFamily[] {
  const track = smooth(samples.map((sample) => wristOf(sample.dominant)));
  const steps = stepsOf(track);
  const path = steps.reduce((sum, step) => sum + magnitude(step), 0) / scale;
  if (path < STILL_MAXIMUM_PATH) return ['still'];

  const families: MovementFamily[] = [];
  const net = planarDistance({ ...track[0]!, z: 0 }, { ...track.at(-1)!, z: 0 }) / scale;
  if (net / path >= LINEAR_MINIMUM_STRAIGHTNESS) families.push('linear');
  if (path >= CIRCULAR_MINIMUM_PATH && Math.abs(totalTurn(steps, TURN_STEP_MINIMUM * scale)) >= CIRCULAR_MINIMUM_TURN) families.push('circular');

  const axis = principalAxis(track);
  const reversals = countReversals(track.map((p) => p.x * axis.x + p.y * axis.y), REVERSAL_HYSTERESIS * scale);
  if (reversals >= 1) families.push('reversal');
  if (reversals >= 2) families.push('oscillation');
  return families;
}

function nearestDistance(point: Point, hand: DetectedHand): number {
  return Math.min(...hand.points.map((other) => planarDistance(point, other)));
}

function touchesFace(sample: MovementSample): boolean {
  if (!sample.face) return false;
  const tip = fingertipOf(sample.dominant, 'index');
  return (
    Math.abs(tip.x - sample.face.centerX) / sample.face.width <= FACE_CONTACT_HALF_WIDTH &&
    Math.abs(tip.y - sample.face.centerY) / sample.face.height <= FACE_CONTACT_HALF_HEIGHT
  );
}

function touchesBaseHand(sample: MovementSample, scale: number): boolean {
  if (!sample.base) return false;
  const tips = [fingertipOf(sample.dominant, 'index'), fingertipOf(sample.dominant, 'middle')];
  return tips.some((tip) => nearestDistance(tip, sample.base!) / scale <= CONTACT_DISTANCE_IN_PALMS);
}

function handDistanceFamilies(samples: MovementSample[], scale: number): MovementFamily[] {
  const distances = samples.flatMap((sample) =>
    sample.base ? [planarDistance(handCenter(sample.dominant), handCenter(sample.base)) / scale] : [],
  );
  if (distances.length < MINIMUM_SAMPLES_WITH_BOTH_HANDS) return [];
  const third = Math.max(1, Math.floor(distances.length / 3));
  const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const change = average(distances.slice(-third)) - average(distances.slice(0, third));
  if (change <= -HAND_DISTANCE_CHANGE_IN_PALMS) return ['approach'];
  if (change >= HAND_DISTANCE_CHANGE_IN_PALMS) return ['separation'];
  return [];
}

function range(values: number[]): number {
  return values.length === 0 ? 0 : Math.max(...values) - Math.min(...values);
}

function unwrap(angles: number[]): number[] {
  return angles.reduce<number[]>((unwrapped, angle) => {
    const previous = unwrapped.at(-1);
    if (previous === undefined) return [angle];
    let adjusted = angle;
    while (adjusted - previous > Math.PI) adjusted -= 2 * Math.PI;
    while (adjusted - previous < -Math.PI) adjusted += 2 * Math.PI;
    return [...unwrapped, adjusted];
  }, []);
}

export function detectMovements(samples: readonly MovementSample[]): Set<MovementFamily> {
  const list = [...samples];
  const durationMs = (list.at(-1)?.timestampMs ?? 0) - (list[0]?.timestampMs ?? 0);
  if (list.length < MINIMUM_SAMPLES || durationMs < MINIMUM_DURATION_MS) return new Set();
  const scale = median(list.map((sample) => palmSize(sample.dominant)));
  const families = new Set<MovementFamily>([...trajectoryFamilies(list, scale), ...handDistanceFamilies(list, scale)]);
  if (list.some((sample) => touchesFace(sample) || touchesBaseHand(sample, scale))) families.add('contact');
  if (range(list.map((sample) => meanExtension(describeHandPose(sample.dominant)))) >= HAND_SHAPE_CHANGE_MINIMUM) families.add('handShapeChange');
  if (range(unwrap(list.map((sample) => palmOrientationRadians(sample.dominant)))) >= WRIST_ROTATION_MINIMUM) families.add('wristRotation');
  return families;
}
