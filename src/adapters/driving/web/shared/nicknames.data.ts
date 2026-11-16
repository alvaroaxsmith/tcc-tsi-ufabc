export const NICKNAME_ANIMALS = ['Sapo', 'Coruja', 'Tatu', 'Arara', 'Onça', 'Boto', 'Jabuti', 'Capivara', 'Tucano', 'Lobo-guará', 'Mico', 'Peixe-boi'];

export const NICKNAME_QUALITIES = ['Azul', 'Veloz', 'Feliz', 'Valente', 'Alegre', 'Gentil', 'Ágil', 'Verde', 'Sorridente', 'Estrela'];

export function randomNickname(random: () => number): string {
  const pick = (options: readonly string[]) => options[Math.floor(random() * options.length)]!;
  return `${pick(NICKNAME_ANIMALS)} ${pick(NICKNAME_QUALITIES)}`;
}

const UNKNOWN_INITIAL = '?';

export const nicknameInitial = (nickname: string): string => [...nickname.trim()][0]?.toLocaleUpperCase('pt-BR') ?? UNKNOWN_INITIAL;
