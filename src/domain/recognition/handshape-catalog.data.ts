import { ALPHABET_HANDSHAPES } from './alphabet-handshapes.data';
import type { FingerTarget, HandshapeDescriptor, SpreadTarget, ThumbTarget } from './handshape.model';

const allFingers = (target: FingerTarget) => ({ index: target, middle: target, ring: target, pinky: target });

const shape = (
  id: number,
  description: string,
  fingers: HandshapeDescriptor['fingers'],
  thumb: ThumbTarget,
  spread: SpreadTarget,
): HandshapeDescriptor => ({ id, description, fingers, thumb, spread });

export const HANDSHAPE_CATALOG: readonly HandshapeDescriptor[] = [
  shape(1, 'Mão aberta, dedos juntos, polegar colado', allFingers('extended'), 'alongside', 'together'),
  shape(2, 'Mão aberta, dedos juntos, polegar aberto', allFingers('extended'), 'extended', 'together'),
  shape(3, 'Mão aberta, dedos juntos, polegar dobrado na palma', allFingers('extended'), 'across', 'together'),
  shape(5, 'Mão aberta com os dedos separados', allFingers('extended'), 'extended', 'apart'),
  shape(9, 'Dedos curvados tocando a ponta do polegar', allFingers('curved'), 'touching', 'any'),
  shape(11, 'Mão aberta, dedos juntos', allFingers('extended'), 'any', 'together'),
  shape(12, 'Dedos dobrados juntos, como um gancho', allFingers('curved'), 'any', 'together'),
  shape(15, 'Dedos curvados e separados, como uma garra', allFingers('curved'), 'extended', 'apart'),
  shape(17, 'Indicador e médio abertos em V', { index: 'extended', middle: 'extended', ring: 'closed', pinky: 'closed' }, 'any', 'any'),
  shape(39, 'Mão fechada, polegar ao lado', allFingers('closed'), 'alongside', 'any'),
  shape(43, 'Mão fechada com indicador e polegar levantados', { index: 'extended', middle: 'closed', ring: 'closed', pinky: 'closed' }, 'extended', 'any'),
  shape(45, 'Só o indicador levantado', { index: 'extended', middle: 'closed', ring: 'closed', pinky: 'closed' }, 'any', 'any'),
  shape(49, 'Só o indicador levantado, polegar segurando o médio', { index: 'extended', middle: 'closed', ring: 'closed', pinky: 'closed' }, 'any', 'any'),
  shape(54, 'Indicador e médio abertos em V, polegar dobrado', { index: 'extended', middle: 'extended', ring: 'closed', pinky: 'closed' }, 'any', 'any'),
  shape(73, 'Pontas dos dedos fechadas juntas no polegar', allFingers('closed'), 'touching', 'any'),
  shape(76, 'Mão em concha, dedos juntos', allFingers('open'), 'any', 'together'),
  shape(78, 'Indicador, médio e anelar abertos', { index: 'extended', middle: 'extended', ring: 'extended', pinky: 'closed' }, 'any', 'any'),
];

const ALL_HANDSHAPES: readonly HandshapeDescriptor[] = [...HANDSHAPE_CATALOG, ...ALPHABET_HANDSHAPES];

export const findHandshape = (id: number): HandshapeDescriptor | undefined =>
  ALL_HANDSHAPES.find((descriptor) => descriptor.id === id);
