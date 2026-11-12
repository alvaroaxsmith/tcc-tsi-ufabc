export type Difficulty = 'easy' | 'normal';

export type RecognitionProfile = { handshapeMatchThreshold: number; handshapeHoldMs: number };

export const EASY_PROFILE: RecognitionProfile = { handshapeMatchThreshold: 0.75, handshapeHoldMs: 250 };

export const NORMAL_PROFILE: RecognitionProfile = { handshapeMatchThreshold: 0.85, handshapeHoldMs: 450 };

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal'];

export const profileFor = (difficulty: Difficulty): RecognitionProfile => (difficulty === 'easy' ? EASY_PROFILE : NORMAL_PROFILE);
