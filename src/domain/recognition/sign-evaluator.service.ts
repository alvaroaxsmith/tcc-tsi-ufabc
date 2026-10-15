import type { GlossaryTerm, SignVariation } from '../glossary/glossary-term.model';
import { regionsOf, type BodyRegion } from './body-region.model';
import { planarDistance } from './geometry.util';
import { describeHandPose, wristOf, type DetectedHand, type HandPose, type HandSide } from './hand.model';
import { findHandshape } from './handshape-catalog.data';
import { handshapeScore, HANDSHAPE_MATCH_THRESHOLD } from './handshape.model';
import { FAMILY_BY_MOVEMENT_ID, REGION_BY_LOCATION_ID } from './librateca-mapping.data';
import { detectMovements, type MovementFamily, type MovementSample } from './movement.model';
import type { PlayerFrame } from './player-frame.model';

export type ParameterCheck = { handshape: boolean; location: boolean; movement: boolean };

export type SignEvaluation = ParameterCheck & {
  stars: number;
  correct: boolean;
  variationIndex: number;
  bestHandshapeScore: number;
  detectedRegions: BodyRegion[];
  detectedMovements: MovementFamily[];
  framesWithHands: number;
};

export const MAXIMUM_STARS = 3;
export const STARS_TO_BE_CORRECT = 2;
const MINIMUM_FRAMES_FOR_HANDSHAPE = 3;
const MINIMUM_FRAMES_FOR_LOCATION = 2;
const HANDSHAPE_TIEBREAKER = 0.5;

type Sample = MovementSample & { dominantPose: HandPose; basePose: HandPose | null; regions: Set<BodyRegion> };

const EMPTY_EVALUATION: SignEvaluation = {
  handshape: false,
  location: false,
  movement: false,
  stars: 0,
  correct: false,
  variationIndex: 0,
  bestHandshapeScore: 0,
  detectedRegions: [],
  detectedMovements: [],
  framesWithHands: 0,
};

function pathLengthOf(side: HandSide, frames: PlayerFrame[]): number {
  const wrists = frames.flatMap((frame) => frame.hands.filter((hand) => hand.side === side).map(wristOf));
  return wrists.slice(1).reduce((sum, wrist, i) => sum + planarDistance(wrist, wrists[i]!), 0);
}

function dominantSideOf(frames: PlayerFrame[]): HandSide {
  return pathLengthOf('Left', frames) > pathLengthOf('Right', frames) ? 'Left' : 'Right';
}

function toSample(frame: PlayerFrame, dominantSide: HandSide): Sample {
  const dominant: DetectedHand = frame.hands.find((hand) => hand.side === dominantSide) ?? frame.hands[0]!;
  const base = frame.hands.find((hand) => hand !== dominant) ?? null;
  return {
    dominant,
    base,
    face: frame.face,
    dominantPose: describeHandPose(dominant),
    basePose: base ? describeHandPose(base) : null,
    regions: regionsOf(dominant, base, frame.face),
  };
}

function bestScoreFor(sample: Sample, handshapeIds: number[]): number {
  const descriptors = handshapeIds.flatMap((id) => findHandshape(id) ?? []);
  const poses = [sample.dominantPose, sample.basePose].filter((pose): pose is HandPose => pose !== null);
  return Math.max(0, ...descriptors.flatMap((descriptor) => poses.map((pose) => handshapeScore(pose, descriptor))));
}

function checkVariation(variation: SignVariation, samples: Sample[], movements: Set<MovementFamily>) {
  const scores = samples.map((sample) => bestScoreFor(sample, variation.dominantHandshapes));
  const handshape = scores.filter((score) => score >= HANDSHAPE_MATCH_THRESHOLD).length >= MINIMUM_FRAMES_FOR_HANDSHAPE;

  const expectedRegions = variation.locationIds.flatMap((id) => REGION_BY_LOCATION_ID[id] ?? []);
  const framesInExpectedRegion = samples.filter((sample) => expectedRegions.some((region) => sample.regions.has(region))).length;
  const location = expectedRegions.length === 0 || framesInExpectedRegion >= MINIMUM_FRAMES_FOR_LOCATION;

  const expectedMovements = variation.movementIds.flatMap((id) => FAMILY_BY_MOVEMENT_ID[id] ?? []);
  const movement = expectedMovements.length === 0 || expectedMovements.some((family) => movements.has(family));

  const stars = [handshape, location, movement].filter(Boolean).length;
  return { handshape, location, movement, stars, bestHandshapeScore: Math.max(0, ...scores) };
}

export function evaluateSign(frames: readonly PlayerFrame[], term: GlossaryTerm): SignEvaluation {
  const framesWithHands = frames.filter((frame) => frame.hands.length > 0);
  if (framesWithHands.length === 0 || term.variations.length === 0) return EMPTY_EVALUATION;

  const dominantSide = dominantSideOf(framesWithHands);
  const samples = framesWithHands.map((frame) => toSample(frame, dominantSide));
  const movements = detectMovements(samples);
  const checks = term.variations.map((variation) => checkVariation(variation, samples, movements));
  const ranking = (check: (typeof checks)[number]) => check.stars + (check.handshape ? HANDSHAPE_TIEBREAKER : 0);
  const variationIndex = checks.reduce((best, check, index) => (ranking(check) > ranking(checks[best]!) ? index : best), 0);
  const best = checks[variationIndex]!;

  return {
    ...best,
    correct: best.handshape && best.stars >= STARS_TO_BE_CORRECT,
    variationIndex,
    detectedRegions: [...new Set(samples.flatMap((sample) => [...sample.regions]))],
    detectedMovements: [...movements],
    framesWithHands: framesWithHands.length,
  };
}
