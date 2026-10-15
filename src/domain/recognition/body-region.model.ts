import { planarDistance } from './geometry.util';
import { handCenter, palmSize, type DetectedHand } from './hand.model';
import type { FaceBox } from './player-frame.model';

export type BodyRegion = 'neutralSpace' | 'head' | 'neck' | 'trunk' | 'hands' | 'arms' | 'legs';

const HEAD_HALF_WIDTH = 0.9;
const HEAD_TOP = -1;
const CHIN_LINE = 0.75;
const NECK_BOTTOM = 1.4;
const HANDS_CLOSE_IN_PALMS = 1.8;

function regionsAroundFace(hand: DetectedHand, face: FaceBox): BodyRegion[] {
  const center = handCenter(hand);
  const across = Math.abs(center.x - face.centerX) / face.width;
  const down = (center.y - face.centerY) / face.height;
  const inFrontOfFace = across <= HEAD_HALF_WIDTH;
  if (inFrontOfFace && down >= HEAD_TOP && down <= CHIN_LINE) return ['head'];
  if (inFrontOfFace && down > CHIN_LINE && down <= NECK_BOTTOM) return ['neck'];
  if (down > NECK_BOTTOM) return ['trunk', 'neutralSpace'];
  return ['neutralSpace'];
}

const handsAreClose = (dominant: DetectedHand, base: DetectedHand): boolean =>
  planarDistance(handCenter(dominant), handCenter(base)) / palmSize(dominant) <= HANDS_CLOSE_IN_PALMS;

export function regionsOf(dominant: DetectedHand, base: DetectedHand | null, face: FaceBox | null): Set<BodyRegion> {
  const regions = new Set<BodyRegion>(face ? regionsAroundFace(dominant, face) : ['neutralSpace']);
  if (base && handsAreClose(dominant, base)) {
    regions.add('hands');
    regions.add('arms');
  }
  return regions;
}
