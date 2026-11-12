import { usesBothHands, type GlossaryTerm, type SignVariation } from '../glossary/glossary-term.model';
import type { BodyRegion } from './body-region.model';
import { FINGERS, type Finger, type HandPose, type PalmOrientation, type ThumbPosition } from './hand.model';
import { findHandshape } from './handshape-catalog.data';
import { fingerScore, handshapeSimilarity, isSpreadApart, thumbFits, type FingerTarget, type HandshapeDescriptor, type ThumbRequirement } from './handshape.model';
import { FAMILY_BY_MOVEMENT_ID, REGION_BY_LOCATION_ID } from './librateca-mapping.data';
import type { MovementFamily } from './movement.model';
import type { SignEvaluation } from './sign-evaluator.service';

export type SignFeedback =
  | { kind: 'noHands' }
  | { kind: 'bothHands' }
  | { kind: 'otherHand' }
  | { kind: 'finger'; finger: Finger; expected: FingerTarget; seen: FingerTarget }
  | { kind: 'thumb'; expected: ThumbRequirement; seen: ThumbPosition }
  | { kind: 'spread'; expected: 'together' | 'apart' }
  | { kind: 'palm'; expected: PalmOrientation; seen: PalmOrientation }
  | { kind: 'holdLonger' }
  | { kind: 'location'; expected: BodyRegion[]; seen: BodyRegion[] }
  | { kind: 'movement'; expected: MovementFamily[]; seen: MovementFamily[] };

const EXTENDED_FROM = 0.7;
const CLOSED_UP_TO = 0.25;
const PERFECT_FINGER = 1;

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

const seenState = (extension: number): FingerTarget =>
  extension >= EXTENDED_FROM ? 'extended' : extension <= CLOSED_UP_TO ? 'closed' : 'curved';

function closestDescriptor(pose: HandPose, variation: SignVariation): HandshapeDescriptor | undefined {
  const descriptors = variation.dominantHandshapes.flatMap((id) => findHandshape(id) ?? []);
  return [...descriptors].sort((a, b) => handshapeSimilarity(pose, b) - handshapeSimilarity(pose, a))[0];
}

export function shapeFeedback(pose: HandPose, descriptor: HandshapeDescriptor): SignFeedback[] {
  const palm: SignFeedback[] =
    descriptor.palm !== undefined && descriptor.palm !== pose.palm ? [{ kind: 'palm', expected: descriptor.palm, seen: pose.palm }] : [];
  const fingers: SignFeedback[] = FINGERS.filter(
    (finger) => descriptor.fingers[finger] !== 'any' && fingerScore(pose.extension[finger], descriptor.fingers[finger]) < PERFECT_FINGER,
  ).map((finger) => ({ kind: 'finger', finger, expected: descriptor.fingers[finger], seen: seenState(pose.extension[finger]) }));
  const thumb: SignFeedback[] =
    descriptor.thumb !== 'any' && !thumbFits(pose.thumb, descriptor.thumb) ? [{ kind: 'thumb', expected: descriptor.thumb, seen: pose.thumb }] : [];
  const spread: SignFeedback[] =
    descriptor.spread !== 'any' && (descriptor.spread === 'apart') !== isSpreadApart(pose.spreadRadians)
      ? [{ kind: 'spread', expected: descriptor.spread }]
      : [];
  return [...palm, ...fingers, ...thumb, ...spread];
}

function handFeedback(evaluation: SignEvaluation, variation: SignVariation): SignFeedback[] {
  if (evaluation.handshape) return [];
  if (usesBothHands(variation) && evaluation.closestHandCount < 2) return [{ kind: 'bothHands' }];
  if (evaluation.postureHeldMs > 0) return [{ kind: 'holdLonger' }];
  const descriptor = evaluation.closestPose && closestDescriptor(evaluation.closestPose, variation);
  const shape = evaluation.closestPose && descriptor ? shapeFeedback(evaluation.closestPose, descriptor) : [];
  return shape.length === 0 && usesBothHands(variation) ? [{ kind: 'otherHand' }] : shape;
}

function locationFeedback(evaluation: SignEvaluation, variation: SignVariation): SignFeedback[] {
  if (evaluation.location) return [];
  const expected = unique(variation.locationIds.flatMap((id) => REGION_BY_LOCATION_ID[id] ?? []));
  return [{ kind: 'location', expected, seen: evaluation.detectedRegions }];
}

function movementFeedback(evaluation: SignEvaluation, variation: SignVariation): SignFeedback[] {
  if (evaluation.movement) return [];
  const expected = unique(variation.movementIds.flatMap((id) => FAMILY_BY_MOVEMENT_ID[id] ?? []));
  const wasSeen = expected.some((family) => evaluation.detectedMovements.includes(family));
  return wasSeen ? [] : [{ kind: 'movement', expected, seen: evaluation.detectedMovements }];
}

export function explainSign(evaluation: SignEvaluation, term: GlossaryTerm): SignFeedback[] {
  if (evaluation.framesWithHands === 0) return [{ kind: 'noHands' }];
  const variation = term.variations[evaluation.variationIndex] ?? term.variations[0];
  if (!variation) return [];
  return [...handFeedback(evaluation, variation), ...locationFeedback(evaluation, variation), ...movementFeedback(evaluation, variation)];
}
