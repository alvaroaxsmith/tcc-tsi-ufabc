import { element } from './dom.util';

const OPENMOJI_PATH = `${import.meta.env.BASE_URL}openmoji`;

export const openMojiImage = (code: string, alt: string, className = 'symbol-image'): HTMLImageElement =>
  element('img', { src: `${OPENMOJI_PATH}/${code}.svg`, alt, class: className, draggable: 'false' });
