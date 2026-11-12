import type { FaceBox } from './player-frame.model';

export type FramingAdvice = 'noFace' | 'moveCloser' | 'moveBack' | 'centerFace' | 'showHands' | 'good';

export type FramingObservation = { faces: FaceBox[]; aspectRatio: number; handsInView: number | null };

export type AdviceStability = { shown: FramingAdvice; candidate: FramingAdvice; repeats: number };

const ADVICE_PRIORITY: readonly FramingAdvice[] = ['noFace', 'moveBack', 'moveCloser', 'centerFace', 'showHands', 'good'];
const MINIMUM_FACE_HEIGHT = 0.09;
const MAXIMUM_FACE_HEIGHT = 0.32;
const MAXIMUM_SLOT_OFFSET = 0.18;
const HIGHEST_FACE_CENTER = 0.12;
const LOWEST_FACE_CENTER = 0.5;
const REPEATS_TO_CHANGE = 3;

export const INITIAL_STABILITY: AdviceStability = { shown: 'good', candidate: 'good', repeats: 0 };

export const slotCentersX = (playerCount: number): number[] =>
  Array.from({ length: playerCount }, (_, index) => (index + 0.5) / playerCount);

function distanceToNearestSlot(fractionX: number, slots: readonly number[]): number {
  return Math.min(...slots.map((slot) => Math.abs(fractionX - slot)));
}

function adviceForFace(face: FaceBox, aspectRatio: number, slots: readonly number[]): FramingAdvice {
  if (face.height > MAXIMUM_FACE_HEIGHT) return 'moveBack';
  if (face.height < MINIMUM_FACE_HEIGHT) return 'moveCloser';
  const isOffSlot = distanceToNearestSlot(face.centerX / aspectRatio, slots) > MAXIMUM_SLOT_OFFSET;
  const isOffHeight = face.centerY < HIGHEST_FACE_CENTER || face.centerY > LOWEST_FACE_CENTER;
  return isOffSlot || isOffHeight ? 'centerFace' : 'good';
}

const mostUrgent = (advices: readonly FramingAdvice[]): FramingAdvice =>
  ADVICE_PRIORITY.find((advice) => advices.includes(advice)) ?? 'good';

export function framingAdvice({ faces, aspectRatio, handsInView }: FramingObservation, playerCount: number): FramingAdvice {
  if (faces.length === 0) return 'noFace';
  const slots = slotCentersX(playerCount);
  const handsAdvice: FramingAdvice = handsInView === 0 ? 'showHands' : 'good';
  return mostUrgent([...faces.map((face) => adviceForFace(face, aspectRatio, slots)), handsAdvice]);
}

export function stabilize(state: AdviceStability, next: FramingAdvice): AdviceStability {
  const repeats = next === state.candidate ? state.repeats + 1 : 1;
  return { shown: repeats >= REPEATS_TO_CHANGE ? next : state.shown, candidate: next, repeats };
}
