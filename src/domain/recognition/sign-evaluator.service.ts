import type { GlossaryTerm, SignVariation } from '../glossary/glossary-term.model';
import { regionsOf, type BodyRegion } from './body-region.model';
import { planarDistance } from './geometry.util';
import { describeHandPose, wristOf, type DetectedHand, type HandPose, type HandSide } from './hand.model';
import { findHandshape } from './handshape-catalog.data';
import { handshapeScore, handshapeSimilarity } from './handshape.model';
import { FAMILY_BY_MOVEMENT_ID, REGION_BY_LOCATION_ID } from './librateca-mapping.data';
import { detectMovements, type MovementFamily, type MovementSample } from './movement.model';
import type { PlayerFrame } from './player-frame.model';
import { NORMAL_PROFILE, type RecognitionProfile } from './recognition-profile.model';

export type HandUse = 'oneHanded' | 'symmetric' | 'asymmetric';

export type ParameterCheck = { handshape: boolean; location: boolean; movement: boolean };

export type SignEvaluation = ParameterCheck & {
  stars: number;
  correct: boolean;
  variationIndex: number;
  bestHandshapeScore: number;
  postureHeldMs: number;
  detectedRegions: BodyRegion[];
  detectedMovements: MovementFamily[];
  framesWithHands: number;
  closestPose: HandPose | null;
  closestSimilarity: number;
  closestHandCount: number;
};

export const MAXIMUM_STARS = 3;
export const STARS_TO_BE_CORRECT = 2;
export const POSTURE_LOCK_MS = 120;
const LOCATION_HOLD_MS = 150;
const MAXIMUM_FRAME_GAP_MS = 200;
const HOLD_DECAY_FACTOR = 2;
const HANDSHAPE_TIEBREAKER = 0.5;

type Sample = MovementSample & { dominantPose: HandPose; basePose: HandPose | null; regions: Set<BodyRegion>; durationMs: number };

type PostureTimeline = { heldMs: number; lockedFrom: number | null };

const EMPTY_EVALUATION: SignEvaluation = {
  handshape: false,
  location: false,
  movement: false,
  stars: 0,
  correct: false,
  variationIndex: 0,
  bestHandshapeScore: 0,
  postureHeldMs: 0,
  detectedRegions: [],
  detectedMovements: [],
  framesWithHands: 0,
  closestPose: null,
  closestSimilarity: 0,
  closestHandCount: 0,
};

const sameIds = (a: number[], b: number[]) => a.length === b.length && a.every((id) => b.includes(id));

export function handUseOf(variation: SignVariation): HandUse {
  if (variation.baseHandshapes.length === 0) return 'oneHanded';
  return sameIds(variation.dominantHandshapes, variation.baseHandshapes) ? 'symmetric' : 'asymmetric';
}

function pathLengthOf(side: HandSide, frames: PlayerFrame[]): number {
  const wrists = frames.flatMap((frame) => frame.hands.filter((hand) => hand.side === side).map(wristOf));
  return wrists.slice(1).reduce((sum, wrist, i) => sum + planarDistance(wrist, wrists[i]!), 0);
}

const dominantSideOf = (frames: PlayerFrame[]): HandSide =>
  pathLengthOf('Left', frames) > pathLengthOf('Right', frames) ? 'Left' : 'Right';

function toSamples(frames: PlayerFrame[], dominantSide: HandSide): Sample[] {
  return frames.map((frame, index) => {
    const dominant: DetectedHand = frame.hands.find((hand) => hand.side === dominantSide) ?? frame.hands[0]!;
    const base = frame.hands.find((hand) => hand !== dominant) ?? null;
    const previous = frames[index - 1];
    return {
      timestampMs: frame.timestampMs,
      durationMs: previous ? Math.min(MAXIMUM_FRAME_GAP_MS, frame.timestampMs - previous.timestampMs) : 0,
      dominant,
      base,
      face: frame.face,
      dominantPose: describeHandPose(dominant),
      basePose: base ? describeHandPose(base) : null,
      regions: regionsOf(dominant, base, frame.face),
    };
  });
}

function bestScore(pose: HandPose | null, handshapeIds: number[]): number {
  if (!pose) return 0;
  const descriptors = handshapeIds.flatMap((id) => findHandshape(id) ?? []);
  return Math.max(0, ...descriptors.map((descriptor) => handshapeScore(pose, descriptor)));
}

function matchesWithin(pose: HandPose | null, handshapeIds: number[], threshold: number): boolean {
  const hasDescriptor = handshapeIds.some((id) => findHandshape(id));
  if (!hasDescriptor) return pose !== null;
  return bestScore(pose, handshapeIds) >= threshold;
}

function postureMatches(sample: Sample, variation: SignVariation, threshold: number): boolean {
  const { dominantPose, basePose } = sample;
  const matches = (pose: HandPose | null, ids: number[]) => matchesWithin(pose, ids, threshold);
  const dominantIds = variation.dominantHandshapes;
  const baseIds = variation.baseHandshapes;
  switch (handUseOf(variation)) {
    case 'oneHanded':
      return matches(dominantPose, dominantIds) || matches(basePose, dominantIds);
    case 'symmetric':
      return matches(dominantPose, dominantIds) && matches(basePose, dominantIds);
    case 'asymmetric':
      return (
        (matches(dominantPose, dominantIds) && matches(basePose, baseIds)) ||
        (matches(basePose, dominantIds) && matches(dominantPose, baseIds))
      );
  }
}

function postureTimeline(samples: Sample[], holds: boolean[]): PostureTimeline {
  let hold = 0;
  let heldMs = 0;
  let runStart = 0;
  let lockedFrom: number | null = null;
  samples.forEach((sample, index) => {
    if (holds[index]) {
      if (hold === 0) runStart = index;
      hold += sample.durationMs;
    } else {
      hold = Math.max(0, hold - HOLD_DECAY_FACTOR * sample.durationMs);
    }
    heldMs = Math.max(heldMs, hold);
    if (lockedFrom === null && hold >= POSTURE_LOCK_MS) lockedFrom = runStart;
  });
  return { heldMs, lockedFrom };
}

function timeInRegions(samples: Sample[], regions: BodyRegion[]): number {
  return samples
    .filter((sample) => regions.some((region) => sample.regions.has(region)))
    .reduce((sum, sample) => sum + sample.durationMs, 0);
}

function similarityTo(pose: HandPose, handshapeIds: number[]): number {
  const descriptors = handshapeIds.flatMap((id) => findHandshape(id) ?? []);
  return Math.max(0, ...descriptors.map((descriptor) => handshapeSimilarity(pose, descriptor)));
}

function closestSample(samples: Sample[], variation: SignVariation): Sample | undefined {
  const similarities = samples.map((sample) => similarityTo(sample.dominantPose, variation.dominantHandshapes));
  return samples[similarities.indexOf(Math.max(...similarities))];
}

function checkVariation(variation: SignVariation, samples: Sample[], profile: RecognitionProfile) {
  const holds = samples.map((sample) => postureMatches(sample, variation, profile.handshapeMatchThreshold));
  const timeline = postureTimeline(samples, holds);
  const signing = timeline.lockedFrom === null ? samples : samples.slice(timeline.lockedFrom);
  const movements = detectMovements(signing);

  const expectedRegions = variation.locationIds.flatMap((id) => REGION_BY_LOCATION_ID[id] ?? []);
  const location = expectedRegions.length === 0 || timeInRegions(signing, expectedRegions) >= LOCATION_HOLD_MS;

  const expectedMovements = variation.movementIds.flatMap((id) => FAMILY_BY_MOVEMENT_ID[id] ?? []);
  const isLocked = timeline.lockedFrom !== null;
  const movement = expectedMovements.length === 0 || (isLocked && expectedMovements.some((family) => movements.has(family)));

  const handshape = timeline.heldMs >= profile.handshapeHoldMs;
  const stars = [handshape, location, movement].filter(Boolean).length;
  const scores = samples.map((sample) => bestScore(sample.dominantPose, variation.dominantHandshapes));
  const bestHandshapeScore = Math.max(0, ...scores);
  const closest = closestSample(samples, variation);
  const closestPose = closest?.dominantPose ?? null;
  const closestSimilarity = closestPose ? similarityTo(closestPose, variation.dominantHandshapes) : 0;
  const closestHandCount = closest ? (closest.base ? 2 : 1) : 0;
  return { handshape, location, movement, stars, bestHandshapeScore, postureHeldMs: timeline.heldMs, signing, movements, closestPose, closestSimilarity, closestHandCount };
}

export function evaluateSign(frames: readonly PlayerFrame[], term: GlossaryTerm, profile: RecognitionProfile = NORMAL_PROFILE): SignEvaluation {
  const framesWithHands = frames.filter((frame) => frame.hands.length > 0);
  if (framesWithHands.length === 0 || term.variations.length === 0) return EMPTY_EVALUATION;

  const samples = toSamples(framesWithHands, dominantSideOf(framesWithHands));
  const checks = term.variations.map((variation) => checkVariation(variation, samples, profile));
  const ranking = (check: (typeof checks)[number]) => check.stars + (check.handshape ? HANDSHAPE_TIEBREAKER : 0);
  const variationIndex = checks.reduce((best, check, index) => (ranking(check) > ranking(checks[best]!) ? index : best), 0);
  const best = checks[variationIndex]!;

  return {
    handshape: best.handshape,
    location: best.location,
    movement: best.movement,
    stars: best.stars,
    correct: best.handshape && best.stars >= STARS_TO_BE_CORRECT,
    variationIndex,
    bestHandshapeScore: best.bestHandshapeScore,
    postureHeldMs: best.postureHeldMs,
    detectedRegions: [...new Set(best.signing.flatMap((sample) => [...sample.regions]))],
    detectedMovements: [...best.movements],
    framesWithHands: framesWithHands.length,
    closestPose: best.closestPose,
    closestSimilarity: best.closestSimilarity,
    closestHandCount: best.closestHandCount,
  };
}
