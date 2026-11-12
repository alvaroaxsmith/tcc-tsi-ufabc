import type { GlossaryTerm, SignVariation } from '../../../../domain/glossary/glossary-term.model';
import { TEXT } from './pt-br-text.data';
import { SLOW_CLIP_PLAYBACK_RATE, youTubeClip, youTubeClipOnDemand } from './youtube-clip.view';
import { youTubeFrame, youTubeOnDemand } from './youtube-player.view';

const slowClipOf = (variation: SignVariation) =>
  variation.clip && { ...variation.clip, playbackRate: SLOW_CLIP_PLAYBACK_RATE };

export function signVideo(term: GlossaryTerm, variation: SignVariation): HTMLElement {
  const clip = slowClipOf(variation);
  return clip ? youTubeClip(variation.youTubeId, clip) : youTubeFrame(variation.youTubeId, TEXT.hints.playVideo(term.word));
}

export function signVideoOnDemand(term: GlossaryTerm, variation: SignVariation): HTMLElement {
  const clip = slowClipOf(variation);
  const label = term.glyph !== undefined ? TEXT.hints.playLetter(term.glyph) : TEXT.hints.playVideo(term.word);
  return clip ? youTubeClipOnDemand(variation.youTubeId, clip, label) : youTubeOnDemand(variation.youTubeId, label);
}
