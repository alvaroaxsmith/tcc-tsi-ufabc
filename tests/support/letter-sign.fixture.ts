import { findTerm, type GlossaryTerm } from '../../src/domain/glossary/glossary-term.model';
import { ALPHABET_DECK } from '../../src/domain/glossary/alphabet-deck.data';
import type { PalmOrientation } from '../../src/domain/recognition/hand.model';
import { findHandshape } from '../../src/domain/recognition/handshape-catalog.data';
import type { HandshapeDescriptor } from '../../src/domain/recognition/handshape.model';
import type { FaceBox, PlayerFrame } from '../../src/domain/recognition/player-frame.model';
import { handFor, type SyntheticHandOptions } from './synthetic-hand.fixture';
import { FACE, HAND_SIZE, backAndForthPath, linePath, recordFrames } from './synthetic-sign.fixture';

const DEGREE = Math.PI / 180;
const WRIST = { x: 0.5, y: 0.65 };
const TWIST_RADIANS = 70 * DEGREE;

const PALM_TILT: Record<PalmOrientation, Partial<SyntheticHandOptions>> = {
  front: {},
  back: { yawRadians: 180 * DEGREE },
  side: { yawRadians: 90 * DEGREE },
  up: { pitchRadians: -90 * DEGREE },
  down: { pitchRadians: 90 * DEGREE },
};

export const letterTerm = (letter: string): GlossaryTerm => findTerm(ALPHABET_DECK, `letra-${letter.toLowerCase()}`)!;

export const letterDescriptor = (letter: string): HandshapeDescriptor => findHandshape(letterTerm(letter).variations[0]!.dominantHandshapes[0]!)!;

export const letterHand = (descriptor: HandshapeDescriptor, overrides: Partial<SyntheticHandOptions> = {}) =>
  handFor(descriptor, { side: 'Right', size: HAND_SIZE, wrist: WRIST, ...PALM_TILT[descriptor.palm ?? 'front'], ...overrides });

function movementAt(movementIds: number[], progress: number): Partial<SyntheticHandOptions> {
  if (movementIds.includes(10)) return { rotationRadians: progress * TWIST_RADIANS };
  if (movementIds.includes(1) || movementIds.includes(3)) return { wrist: linePath(WRIST.x, WRIST.y, WRIST.x, WRIST.y + 0.15)(progress) };
  if (movementIds.includes(13) || movementIds.includes(15)) return { wrist: backAndForthPath(WRIST.x, WRIST.y, 0.08, 2)(progress) };
  return {};
}

export function letterSign(letter: string, overrides: Partial<SyntheticHandOptions> = {}, face: FaceBox | null = FACE): PlayerFrame[] {
  const movementIds = letterTerm(letter).variations[0]!.movementIds;
  return recordFrames((progress) => [letterHand(letterDescriptor(letter), { ...movementAt(movementIds, progress), ...overrides })], face);
}
