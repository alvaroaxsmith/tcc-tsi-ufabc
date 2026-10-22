import { generateShortCode, normalizeShortCode } from '../shared/short-code.model';

export const ROOM_CODE_LENGTH = 6;

export const generateRoomCode = (random: () => number): string => generateShortCode(ROOM_CODE_LENGTH, random);

export const normalizeRoomCode = (input: string): string | null => normalizeShortCode(input, ROOM_CODE_LENGTH);
