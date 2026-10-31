import type { GlossaryTerm } from '../../../../domain/glossary/glossary-term.model';
import { youTubeClip, type ClipWindow } from '../shared/youtube-clip.view';
import { SIGN_CLIPS } from './reception-sign-clips.data';

export function signClipOf(term: GlossaryTerm): ClipWindow {
  const clip = SIGN_CLIPS[term.slug];
  if (!clip) throw new Error(`No reception clip for ${term.slug}`);
  return clip;
}

export const receptionClip = (term: GlossaryTerm): HTMLElement => youTubeClip(term.variations[0]!.youTubeId, signClipOf(term));
