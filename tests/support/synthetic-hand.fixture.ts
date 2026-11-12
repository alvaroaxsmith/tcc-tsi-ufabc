import type { Point } from '../../src/domain/recognition/geometry.util';
import type { DetectedHand, Finger, HandSide, ThumbPosition } from '../../src/domain/recognition/hand.model';
import type { FingerTarget, HandshapeDescriptor } from '../../src/domain/recognition/handshape.model';

export type FingerState = 'extended' | 'halfBent' | 'curved' | 'closed';

export type SyntheticHandOptions = {
  fingers: Record<Finger, FingerState>;
  thumb: ThumbPosition;
  spread: 'together' | 'apart';
  wrist?: { x: number; y: number };
  size?: number;
  side?: HandSide;
  rotationRadians?: number;
  pitchRadians?: number;
  yawRadians?: number;
};

const DEGREE = Math.PI / 180;
const JOINT_BENDS: Record<FingerState, [number, number, number]> = {
  extended: [0, 0, 0],
  halfBent: [30 * DEGREE, 40 * DEGREE, 25 * DEGREE],
  curved: [40 * DEGREE, 50 * DEGREE, 40 * DEGREE],
  closed: [85 * DEGREE, 100 * DEGREE, 70 * DEGREE],
};
const FINGER_BASES: Record<Finger, { x: number; y: number }> = {
  index: { x: 0.25, y: -0.95 },
  middle: { x: 0, y: -1 },
  ring: { x: -0.22, y: -0.95 },
  pinky: { x: -0.42, y: -0.85 },
};
const SEGMENT_LENGTHS: Record<Finger, [number, number, number]> = {
  index: [0.45, 0.28, 0.22],
  middle: [0.5, 0.3, 0.22],
  ring: [0.45, 0.28, 0.22],
  pinky: [0.35, 0.2, 0.18],
};
const FAN_DEGREES: Record<'together' | 'apart', Record<Finger, number>> = {
  together: { index: 3, middle: 0, ring: -3, pinky: -6 },
  apart: { index: 15, middle: 0, ring: -15, pinky: -30 },
};
const THUMB_CHAINS: Record<Exclude<ThumbPosition, 'touching'>, Point[]> = {
  extended: [
    { x: 0.3, y: -0.25, z: 0 },
    { x: 0.55, y: -0.45, z: 0 },
    { x: 0.85, y: -0.65, z: 0 },
    { x: 1.15, y: -0.85, z: 0 },
  ],
  alongside: [
    { x: 0.3, y: -0.25, z: 0 },
    { x: 0.45, y: -0.45, z: 0.05 },
    { x: 0.55, y: -0.62, z: 0.1 },
    { x: 0.6, y: -0.78, z: 0.15 },
  ],
  across: [
    { x: 0.3, y: -0.25, z: 0 },
    { x: 0.2, y: -0.45, z: -0.1 },
    { x: 0, y: -0.55, z: -0.15 },
    { x: -0.2, y: -0.6, z: -0.2 },
  ],
};
const FINGER_ORDER: readonly Finger[] = ['index', 'middle', 'ring', 'pinky'];

function fingerChain(finger: Finger, state: FingerState, spread: 'together' | 'apart'): Point[] {
  const fan = FAN_DEGREES[spread][finger] * DEGREE;
  const base = FINGER_BASES[finger];
  const points: Point[] = [{ x: base.x, y: base.y, z: 0 }];
  let bend = 0;
  JOINT_BENDS[state].forEach((jointBend, segment) => {
    bend += jointBend;
    const previous = points.at(-1)!;
    const reach = SEGMENT_LENGTHS[finger][segment]!;
    points.push({
      x: previous.x + Math.sin(fan) * Math.cos(bend) * reach,
      y: previous.y - Math.cos(fan) * Math.cos(bend) * reach,
      z: previous.z - Math.sin(bend) * reach,
    });
  });
  return points;
}

function thumbChain(thumb: ThumbPosition, indexTip: Point): Point[] {
  if (thumb !== 'touching') return THUMB_CHAINS[thumb];
  const tip = { x: indexTip.x + 0.05, y: indexTip.y + 0.05, z: indexTip.z };
  return [{ x: 0.3, y: -0.25, z: 0 }, { x: 0.4, y: -0.5, z: -0.1 }, { x: (0.4 + tip.x) / 2, y: (-0.5 + tip.y) / 2, z: tip.z / 2 }, tip];
}

function tilt(point: Point, pitchRadians: number, yawRadians: number): Point {
  const yawed = {
    x: point.x * Math.cos(yawRadians) + point.z * Math.sin(yawRadians),
    y: point.y,
    z: -point.x * Math.sin(yawRadians) + point.z * Math.cos(yawRadians),
  };
  return {
    x: yawed.x,
    y: yawed.y * Math.cos(pitchRadians) - yawed.z * Math.sin(pitchRadians),
    z: yawed.y * Math.sin(pitchRadians) + yawed.z * Math.cos(pitchRadians),
  };
}

export function syntheticHand(options: SyntheticHandOptions): DetectedHand {
  const { wrist = { x: 0.5, y: 0.7 }, size = 0.1, side = 'Right', rotationRadians = 0, pitchRadians = 0, yawRadians = 0 } = options;
  const fingers = FINGER_ORDER.map((finger) => fingerChain(finger, options.fingers[finger], options.spread));
  const thumb = thumbChain(options.thumb, fingers[0]!.at(-1)!);
  const local: Point[] = [{ x: 0, y: 0, z: 0 }, ...thumb, ...fingers.flat()].map((p) => tilt(p, pitchRadians, yawRadians));
  const cos = Math.cos(rotationRadians);
  const sin = Math.sin(rotationRadians);
  const points = local.map((p) => ({
    x: wrist.x + (p.x * cos - p.y * sin) * size,
    y: wrist.y + (p.x * sin + p.y * cos) * size,
    z: p.z * size,
  }));
  return { side, points };
}

const stateFor = (target: FingerTarget): FingerState =>
  target === 'curved' ? 'curved' : target === 'closed' ? 'closed' : 'extended';

export function handFor(descriptor: HandshapeDescriptor, overrides: Partial<SyntheticHandOptions> = {}): DetectedHand {
  return syntheticHand({
    fingers: {
      index: stateFor(descriptor.fingers.index),
      middle: stateFor(descriptor.fingers.middle),
      ring: stateFor(descriptor.fingers.ring),
      pinky: stateFor(descriptor.fingers.pinky),
    },
    thumb: descriptor.thumb === 'any' ? 'alongside' : descriptor.thumb === 'tucked' ? 'across' : descriptor.thumb,
    spread: descriptor.spread === 'apart' ? 'apart' : 'together',
    ...overrides,
  });
}

export const openHand = (overrides: Partial<SyntheticHandOptions> = {}): DetectedHand =>
  syntheticHand({ fingers: { index: 'extended', middle: 'extended', ring: 'extended', pinky: 'extended' }, thumb: 'extended', spread: 'apart', ...overrides });

export const halfBentHand = (overrides: Partial<SyntheticHandOptions> = {}): DetectedHand =>
  syntheticHand({ fingers: { index: 'halfBent', middle: 'halfBent', ring: 'halfBent', pinky: 'halfBent' }, thumb: 'across', spread: 'together', ...overrides });

export const fist = (overrides: Partial<SyntheticHandOptions> = {}): DetectedHand =>
  syntheticHand({ fingers: { index: 'closed', middle: 'closed', ring: 'closed', pinky: 'closed' }, thumb: 'alongside', spread: 'together', ...overrides });
