import { element } from './dom.util';

type YouTubePlayer = { mute(): void; playVideo(): void; seekTo(seconds: number, allowSeekAhead: boolean): void; destroy(): void };
type PlayerStateEvent = { data: number };
type YouTubeNamespace = {
  Player: new (
    host: HTMLElement,
    options: {
      host: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: { onReady(): void; onStateChange(event: PlayerStateEvent): void };
    },
  ) => YouTubePlayer;
};
type YouTubeWindow = Window & { YT?: YouTubeNamespace; onYouTubeIframeAPIReady?: () => void };

const API_URL = 'https://www.youtube.com/iframe_api';
const NO_COOKIE_HOST = 'https://www.youtube-nocookie.com';
const ENDED = 0;
const PLAYING = 1;

let apiReady: Promise<YouTubeNamespace> | null = null;

function loadApi(): Promise<YouTubeNamespace> {
  const youTubeWindow = window as YouTubeWindow;
  apiReady ??= new Promise((resolve) => {
    if (youTubeWindow.YT?.Player) return resolve(youTubeWindow.YT);
    youTubeWindow.onYouTubeIframeAPIReady = () => resolve(youTubeWindow.YT!);
    document.head.append(element('script', { src: API_URL, async: true }));
  });
  return apiReady;
}

export function youTubeClip(videoId: string, startSeconds: number): HTMLElement {
  const host = element('div', { class: 'youtube-clip-host' });
  const cover = element('div', { class: 'youtube-clip-cover', 'aria-hidden': 'true' });
  const clip = element('div', { class: 'youtube-masked' }, [
    host,
    element('div', { class: 'youtube-caption-mask', 'aria-hidden': 'true' }),
    cover,
    element('div', { class: 'youtube-click-shield', 'aria-hidden': 'true' }),
  ]);
  void loadApi().then((YT) => {
    const player = new YT.Player(host, {
      host: NO_COOKIE_HOST,
      videoId,
      playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, start: Math.floor(startSeconds) },
      events: {
        onReady: () => {
          player.mute();
          player.seekTo(startSeconds, true);
          player.playVideo();
        },
        onStateChange: ({ data }) => {
          if (data === PLAYING) cover.hidden = true;
          if (data === ENDED) {
            player.seekTo(startSeconds, true);
            player.playVideo();
          }
        },
      },
    });
  });
  return clip;
}
