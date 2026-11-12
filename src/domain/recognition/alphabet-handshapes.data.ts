import type { Finger, PalmOrientation } from './hand.model';
import type { FingerTarget, HandshapeDescriptor, SpreadTarget, ThumbTarget } from './handshape.model';

const FIRST_LETTER_ID = 1001;

const TARGETS: Record<string, FingerTarget> = { e: 'extended', c: 'closed', u: 'curved' };

function fingersOf(code: string): Record<Finger, FingerTarget> {
  const [index, middle, ring, pinky] = code.split(' ').map((letter) => TARGETS[letter]!) as [FingerTarget, FingerTarget, FingerTarget, FingerTarget];
  return { index, middle, ring, pinky };
}

type LetterShape = {
  fingers: string;
  thumb: ThumbTarget;
  thumbRequired?: boolean;
  spread: SpreadTarget;
  palm?: PalmOrientation;
  description: string;
};

const LETTER_SHAPES: readonly LetterShape[] = [
  { fingers: 'c c c c', thumb: 'alongside', thumbRequired: true, spread: 'any', palm: 'front', description: 'Mão fechada, polegar ao lado do indicador' },
  { fingers: 'e e e e', thumb: 'across', thumbRequired: true, spread: 'together', palm: 'front', description: 'Quatro dedos estendidos juntos, polegar dobrado na palma' },
  { fingers: 'u u u u', thumb: 'extended', thumbRequired: true, spread: 'together', palm: 'side', description: 'Dedos e polegar curvados, formando um C' },
  { fingers: 'e u u u', thumb: 'touching', thumbRequired: true, spread: 'any', description: 'Indicador para cima, outros dedos tocando o polegar' },
  { fingers: 'u u u u', thumb: 'tucked', thumbRequired: true, spread: 'together', palm: 'front', description: 'Dedos dobrados sobre o polegar' },
  { fingers: 'u e e e', thumb: 'touching', thumbRequired: true, spread: 'any', palm: 'side', description: 'Indicador curvado tocando o polegar, outros estendidos, palma para o lado' },
  { fingers: 'e c c c', thumb: 'extended', spread: 'any', description: 'Indicador para cima, polegar aberto' },
  { fingers: 'e e c c', thumb: 'any', spread: 'together', description: 'Indicador e médio estendidos, girando o punho' },
  { fingers: 'c c c e', thumb: 'tucked', thumbRequired: true, spread: 'any', description: 'Só o mínimo levantado' },
  { fingers: 'c c c e', thumb: 'tucked', thumbRequired: true, spread: 'any', description: 'Mínimo levantado, desenhando um J' },
  { fingers: 'e e c c', thumb: 'any', spread: 'together', description: 'Indicador e médio estendidos, subindo' },
  { fingers: 'e c c c', thumb: 'extended', spread: 'any', palm: 'front', description: 'Indicador para cima e polegar aberto, formando um L' },
  { fingers: 'e e e c', thumb: 'any', spread: 'together', palm: 'back', description: 'Três dedos apontando para baixo' },
  { fingers: 'e e c c', thumb: 'any', spread: 'together', palm: 'back', description: 'Dois dedos apontando para baixo' },
  { fingers: 'u u u u', thumb: 'touching', thumbRequired: true, spread: 'together', palm: 'side', description: 'Dedos curvados tocando o polegar, formando um O' },
  { fingers: 'e e c c', thumb: 'any', spread: 'any', palm: 'down', description: 'Indicador e médio estendidos, palma para baixo' },
  { fingers: 'e c c c', thumb: 'any', spread: 'any', palm: 'back', description: 'Indicador apontando para baixo' },
  { fingers: 'e e c c', thumb: 'any', spread: 'together', palm: 'front', description: 'Indicador e médio cruzados' },
  { fingers: 'c c c c', thumb: 'tucked', thumbRequired: true, spread: 'any', palm: 'front', description: 'Mão fechada, polegar na frente dos dedos' },
  { fingers: 'u e e e', thumb: 'touching', thumbRequired: true, spread: 'any', palm: 'front', description: 'Indicador curvado tocando o polegar, outros estendidos, palma para a frente' },
  { fingers: 'e e c c', thumb: 'any', spread: 'together', palm: 'front', description: 'Indicador e médio estendidos juntos' },
  { fingers: 'e e c c', thumb: 'any', spread: 'apart', palm: 'front', description: 'Indicador e médio estendidos em V' },
  { fingers: 'e e e c', thumb: 'any', spread: 'apart', palm: 'front', description: 'Indicador, médio e anelar estendidos e separados' },
  { fingers: 'u c c c', thumb: 'any', spread: 'any', description: 'Indicador curvado como um gancho, com movimento' },
  { fingers: 'c c c e', thumb: 'extended', thumbRequired: true, spread: 'any', description: 'Polegar e mínimo estendidos' },
  { fingers: 'e c c c', thumb: 'tucked', thumbRequired: true, spread: 'any', description: 'Indicador desenhando um Z' },
];

export const ALPHABET_HANDSHAPES: readonly HandshapeDescriptor[] = LETTER_SHAPES.map(({ fingers, ...shape }, position) => ({
  id: FIRST_LETTER_ID + position,
  fingers: fingersOf(fingers),
  ...shape,
}));
