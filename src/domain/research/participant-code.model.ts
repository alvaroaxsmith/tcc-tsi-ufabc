import { generateShortCode, normalizeShortCode } from '../shared/short-code.model';

export const PARTICIPANT_CODE_LENGTH = 8;

export const generateParticipantCode = (random: () => number): string => generateShortCode(PARTICIPANT_CODE_LENGTH, random);

export const normalizeParticipantCode = (input: string): string | null => normalizeShortCode(input, PARTICIPANT_CODE_LENGTH);
