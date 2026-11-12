import type { VideoClip } from '../../../../domain/glossary/glossary-term.model';
import { button, element } from './dom.util';

type YouTubePlayer = {
  mute(): void;
  playVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getPlayerState(): number;
  setPlaybackRate(rate: number): void;
  getPlaybackRate(): number;
  destroy(): void;
};

export type ClipWindow = VideoClip & { playbackRate?: number };

export const SLOW_CLIP_PLAYBACK_RATE = 0.5;
type YouTubeNamespace = {
  Player: new (
    host: HTMLElement,
    options: {
      host: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: { onReady(): void };
    },
  ) => YouTubePlayer;
};
type YouTubeWindow = Window & { YT?: YouTubeNamespace; onYouTubeIframeAPIReady?: () => void };

const API_URL = 'https://www.youtube.com/iframe_api';
const NO_COOKIE_HOST = 'https://www.youtube-nocookie.com';
const PLAYING = 1;
const ENDED = 0;
const CLIP_CHECK_INTERVAL_MS = 100;
const SEEK_TOLERANCE_SECONDS = 0.3;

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

const isOutside = (time: number, { startSeconds, endSeconds }: ClipWindow): boolean =>
  time >= endSeconds || time < startSeconds - SEEK_TOLERANCE_SECONDS;

function restart(player: YouTubePlayer, { startSeconds, playbackRate }: ClipWindow): void {
  player.seekTo(startSeconds, true);
  if (playbackRate !== undefined) player.setPlaybackRate(playbackRate);
  player.playVideo();
}

function keepRate(player: YouTubePlayer, { playbackRate }: ClipWindow): void {
  if (playbackRate !== undefined && player.getPlaybackRate() !== playbackRate) player.setPlaybackRate(playbackRate);
}

function keepInsideWindow(player: YouTubePlayer, span: ClipWindow, clip: HTMLElement, cover: HTMLElement): void {
  const timer = setInterval(() => {
    if (!clip.isConnected) {
      clearInterval(timer);
      return player.destroy();
    }
    const state = player.getPlayerState();
    if (state === ENDED) return restart(player, span);
    if (state !== PLAYING) return;
    if (isOutside(player.getCurrentTime(), span)) return restart(player, span);
    keepRate(player, span);
    cover.hidden = true;
  }, CLIP_CHECK_INTERVAL_MS);
}

export function youTubeClip(videoId: string, span: ClipWindow): HTMLElement {
  const host = element('div', { class: 'youtube-clip-host' });
  const cover = element('div', { class: 'youtube-clip-cover', 'aria-hidden': 'true' });
  const clip = element('div', { class: 'youtube-masked' }, [
    host,
    element('div', { class: 'youtube-caption-mask', 'aria-hidden': 'true' }),
    element('div', { class: 'youtube-controls-mask', 'aria-hidden': 'true' }),
    cover,
    element('div', { class: 'youtube-click-shield', 'aria-hidden': 'true' }),
  ]);
  void loadApi().then((YT) => {
    const player: YouTubePlayer = new YT.Player(host, {
      host: NO_COOKIE_HOST,
      videoId,
      playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, start: Math.floor(span.startSeconds) },
      events: {
        onReady: () => {
          player.mute();
          restart(player, span);
          keepInsideWindow(player, span, clip, cover);
        },
      },
    });
  });
  return clip;
}

export function youTubeClipOnDemand(videoId: string, span: ClipWindow, label: string): HTMLElement {
  const container = element('div', { class: 'youtube-clip-on-demand' });
  const play = button([element('span', { 'aria-hidden': 'true' }, ['▶ ']), label], 'button', () => container.replaceChildren(youTubeClip(videoId, span)));
  container.append(play);
  return container;
}
