import type { ClipWindow } from '../shared/youtube-clip.view';

export const SIGN_CLIPS: Readonly<Record<string, ClipWindow>> = {
  celula: { startSeconds: 4, endSeconds: 9 },
  'sistema-solar': { startSeconds: 0, endSeconds: 3.6 },
  coracao: { startSeconds: 4, endSeconds: 8 },
  calor: { startSeconds: 4, endSeconds: 8.3 },
  folha: { startSeconds: 4, endSeconds: 7.3 },
  'corpo-humano': { startSeconds: 4, endSeconds: 7.3 },
  'floresta-tropical': { startSeconds: 3, endSeconds: 5.3 },
  fotossintese: { startSeconds: 0, endSeconds: 4.2 },
  vertebrado: { startSeconds: 0, endSeconds: 3 },
  molecula: { startSeconds: 4, endSeconds: 6 },
};
