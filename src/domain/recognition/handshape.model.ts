import { FINGERS, type Finger, type HandPose, type PalmOrientation, type SpreadFinger, type ThumbPosition } from './hand.model';
import { NORMAL_PROFILE } from './recognition-profile.model';

export type FingerTarget = 'extended' | 'curved' | 'closed' | 'open' | 'any';

export type ThumbTarget = ThumbPosition | 'tucked' | 'any';

export type ThumbRequirement = Exclude<ThumbTarget, 'any'>;

const TUCKED_POSITIONS: readonly ThumbPosition[] = ['across', 'touching'];

export const thumbFits = (thumb: ThumbPosition, target: ThumbTarget): boolean =>
  target === 'any' || target === thumb || (target === 'tucked' && TUCKED_POSITIONS.includes(thumb));

export type SpreadTarget = 'together' | 'apart' | 'any';

export type HandshapeDescriptor = {
  id: number;
  description: string;
  fingers: Record<Finger, FingerTarget>;
  thumb: ThumbTarget;
  spread: SpreadTarget;
  palm?: PalmOrientation;
  exact?: boolean;
};

type Band = { min: number; max: number };

const FINGER_BANDS: Record<Exclude<FingerTarget, 'any'>, Band> = {
  extended: { min: 0.7, max: 1 },
  curved: { min: 0.3, max: 0.62 },
  closed: { min: 0, max: 0.25 },
  open: { min: 0.3, max: 1 },
};

const SOFT_MARGIN = 0.1;
const MINIMUM_SCORE_PER_FINGER = 0.6;
const FINGER_WEIGHT = 1;
const THUMB_WEIGHT = 0.5;
const SPREAD_WEIGHT = 0.5;
const DEGREE = Math.PI / 180;
const SPREAD_APART_RADIANS: Record<SpreadFinger, number> = { middle: 10 * DEGREE, ring: 16 * DEGREE, pinky: 22 * DEGREE };
const OUTER_FINGERS: readonly SpreadFinger[] = ['pinky', 'ring', 'middle'];

function bandScore(value: number, band: Band): number {
  const outside = value < band.min ? band.min - value : value > band.max ? value - band.max : 0;
  return Math.max(0, 1 - outside / SOFT_MARGIN);
}

export const fingerScore = (extension: number, target: FingerTarget): number =>
  target === 'any' ? 1 : bandScore(extension, FINGER_BANDS[target]);

const thumbScore = (thumb: ThumbPosition, target: ThumbTarget): number => (thumbFits(thumb, target) ? 1 : 0);

const outermostOpenFinger = (descriptor: HandshapeDescriptor): SpreadFinger =>
  OUTER_FINGERS.find((finger) => descriptor.fingers[finger] !== 'closed') ?? 'pinky';

export function isSpreadApart(pose: HandPose, descriptor: HandshapeDescriptor): boolean {
  const finger = outermostOpenFinger(descriptor);
  return pose.spreadFromIndex[finger] >= SPREAD_APART_RADIANS[finger];
}

function spreadScore(pose: HandPose, descriptor: HandshapeDescriptor): number {
  if (descriptor.spread === 'any') return 1;
  return (descriptor.spread === 'apart') === isSpreadApart(pose, descriptor) ? 1 : 0;
}

const fingerScoresOf = (pose: HandPose, descriptor: HandshapeDescriptor): number[] =>
  FINGERS.map((finger) => fingerScore(pose.extension[finger], descriptor.fingers[finger]));

export function handshapeSimilarity(pose: HandPose, descriptor: HandshapeDescriptor): number {
  const fingersTotal = fingerScoresOf(pose, descriptor).reduce((sum, score) => sum + FINGER_WEIGHT * score, 0);
  const thumbTotal = THUMB_WEIGHT * thumbScore(pose.thumb, descriptor.thumb);
  const spreadTotal = SPREAD_WEIGHT * spreadScore(pose, descriptor);
  const maximum = FINGERS.length * FINGER_WEIGHT + THUMB_WEIGHT + SPREAD_WEIGHT;
  return (fingersTotal + thumbTotal + spreadTotal) / maximum;
}

export const palmMatches = (pose: HandPose, descriptor: HandshapeDescriptor): boolean =>
  descriptor.palm === undefined || descriptor.palm === pose.palm;

const exactPartsMatch = (pose: HandPose, descriptor: HandshapeDescriptor): boolean =>
  !descriptor.exact || (thumbFits(pose.thumb, descriptor.thumb) && spreadScore(pose, descriptor) === 1);

export function handshapeScore(pose: HandPose, descriptor: HandshapeDescriptor): number {
  if (!palmMatches(pose, descriptor) || !exactPartsMatch(pose, descriptor)) return 0;
  if (fingerScoresOf(pose, descriptor).some((score) => score < MINIMUM_SCORE_PER_FINGER)) return 0;
  return handshapeSimilarity(pose, descriptor);
}

export const matchesHandshape = (
  pose: HandPose,
  descriptor: HandshapeDescriptor,
  threshold = NORMAL_PROFILE.handshapeMatchThreshold,
): boolean => handshapeScore(pose, descriptor) >= threshold;
