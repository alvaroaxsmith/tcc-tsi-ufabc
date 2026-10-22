import { button, element } from './dom.util';

const EMBED_BASE = 'https://www.youtube-nocookie.com/embed/';
const THUMBNAIL_BASE = 'https://i.ytimg.com/vi/';

function embedUrl(videoId: string): string {
  const parameters = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: videoId,
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
  });
  return `${EMBED_BASE}${encodeURIComponent(videoId)}?${parameters}`;
}

export function youTubeFrame(videoId: string, title: string): HTMLIFrameElement {
  return element('iframe', {
    class: 'youtube-frame',
    src: embedUrl(videoId),
    title,
    allow: 'autoplay; encrypted-media; picture-in-picture',
    referrerpolicy: 'strict-origin-when-cross-origin',
    allowfullscreen: true,
    loading: 'lazy',
  });
}

export function youTubeOnDemand(videoId: string, title: string, onPlay?: () => void): HTMLElement {
  const container = element('div', { class: 'youtube-lite' });
  const play = button(
    [
      element('img', { src: `${THUMBNAIL_BASE}${encodeURIComponent(videoId)}/hqdefault.jpg`, alt: '', class: 'youtube-thumbnail', loading: 'lazy' }),
      element('span', { class: 'youtube-play', 'aria-hidden': 'true' }, ['▶']),
    ],
    'youtube-lite-button',
    () => {
      container.replaceChildren(youTubeFrame(videoId, title));
      onPlay?.();
    },
    { 'aria-label': title },
  );
  container.append(play);
  return container;
}
