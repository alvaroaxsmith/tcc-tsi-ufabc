export const SHORT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateShortCode(length: number, random: () => number): string {
  return Array.from({ length }, () => SHORT_CODE_ALPHABET[Math.floor(random() * SHORT_CODE_ALPHABET.length)]).join('');
}

export function normalizeShortCode(input: string, length: number): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  const isValid = code.length === length && [...code].every((character) => SHORT_CODE_ALPHABET.includes(character));
  return isValid ? code : null;
}
