import type { BodyRegion } from './body-region.model';
import type { MovementFamily } from './movement.model';

export const REGION_BY_LOCATION_ID: Readonly<Record<number, BodyRegion>> = {
  1: 'neutralSpace',
  2: 'head',
  3: 'trunk',
  4: 'hands',
  5: 'arms',
  6: 'legs',
  7: 'neck',
};

export const FAMILY_BY_MOVEMENT_ID: Readonly<Record<number, MovementFamily | null>> = {
  1: 'linear',
  2: 'circular',
  3: 'circular',
  4: 'circular',
  5: 'approach',
  6: 'separation',
  7: 'contact',
  8: 'contact',
  9: 'contact',
  10: 'wristRotation',
  11: 'wristRotation',
  12: null,
  13: 'reversal',
  14: null,
  15: 'oscillation',
  16: null,
  17: 'still',
  18: null,
  19: 'circular',
  20: 'handShapeChange',
  21: 'contact',
  22: 'wristRotation',
  23: 'oscillation',
  24: 'handShapeChange',
  25: 'handShapeChange',
  26: 'oscillation',
  27: 'oscillation',
};
