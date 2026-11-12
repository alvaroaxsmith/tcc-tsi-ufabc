import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './adapters/driving/web/shared/app.styles.css';
import { BrowserCameraAdapter } from './adapters/driven/browser/browser-camera.adapter';
import { BrowserSchedulerAdapter } from './adapters/driven/browser/browser-scheduler.adapter';
import { LocalStorageSettingsStore } from './adapters/driven/browser/local-storage-settings-store.adapter';
import { HttpResearchLog } from './adapters/driven/browser/http-research-log.adapter';
import { LocalStorageJourneyStore } from './adapters/driven/browser/local-storage-journey-store.adapter';
import { VibrationHapticsAdapter } from './adapters/driven/browser/vibration-haptics.adapter';
import { LandmarkOverlayAdapter } from './adapters/driven/mediapipe/landmark-overlay.adapter';
import { MediaPipeSignCaptureAdapter } from './adapters/driven/mediapipe/mediapipe-sign-capture.adapter';
import { MediaPipeVisionAdapter } from './adapters/driven/mediapipe/mediapipe-vision.adapter';
import { TrysteroRoomAdapter } from './adapters/driven/trystero/trystero-room.adapter';
import { DecksController } from './adapters/driving/web/decks/decks.controller';
import { HomeController } from './adapters/driving/web/home/home.controller';
import { LearnController } from './adapters/driving/web/learn/learn.controller';
import { OnlineRoomController } from './adapters/driving/web/online-room/online-room.controller';
import { RecognitionLabController } from './adapters/driving/web/recognition-lab/recognition-lab.controller';
import { ReceptionVideoCheckController } from './adapters/driving/web/research/reception-video-check.controller';
import { ResearchController } from './adapters/driving/web/research/research.controller';
import { AppRouter, type ScreenFactories } from './adapters/driving/web/shared/app.router';
import { SignChallengeController } from './adapters/driving/web/sign-challenge/sign-challenge.controller';
import { GameSettingsService } from './application/services/game-settings.service';
import { OnlineRoomService } from './application/services/online-room.service';
import { RecognitionLabService } from './application/services/recognition-lab.service';
import { RESEARCH_SIGNING_WINDOW_MS } from './application/services/capture-requests.data';
import { ResearchService } from './application/services/research.service';
import { SignChallengeService } from './application/services/sign-challenge.service';
import { ALL_TERMS, DECKS } from './domain/decks/deck-catalog.data';
import { ALPHABET_SOURCE_URL } from './domain/glossary/alphabet-deck.data';
import { GLOSSARY_SOURCE_URL, SCIENCE_DECK } from './domain/glossary/science-deck.data';

const signCapture = new MediaPipeSignCaptureAdapter(
  new BrowserCameraAdapter(),
  new MediaPipeVisionAdapter(),
  new LandmarkOverlayAdapter(),
);
const haptics = new VibrationHapticsAdapter();
const roomTransport = new TrysteroRoomAdapter();
const scheduler = new BrowserSchedulerAdapter();
const journeyStore = new LocalStorageJourneyStore();
const researchLog = new HttpResearchLog();
const gameSettings = new GameSettingsService(new LocalStorageSettingsStore(), DECKS);

const screens: ScreenFactories = {
  home: () => new HomeController(),
  learn: () => new LearnController(DECKS, GLOSSARY_SOURCE_URL, ALPHABET_SOURCE_URL),
  decks: () => new DecksController(gameSettings, DECKS),
  play: () =>
    new SignChallengeController(new SignChallengeService(signCapture, haptics, ALL_TERMS, Math.random), signCapture, undefined, gameSettings),
  online: () =>
    new OnlineRoomController(
      new OnlineRoomService(roomTransport, signCapture, haptics, ALL_TERMS, Math.random, scheduler),
      signCapture,
      Math.random,
      gameSettings,
    ),
  lab: () => new RecognitionLabController(new RecognitionLabService(signCapture, () => performance.now()), ALL_TERMS, signCapture, gameSettings),
  research: () =>
    new ResearchController(
      new ResearchService(journeyStore, researchLog, signCapture, SCIENCE_DECK, Math.random, Date.now, () => crypto.randomUUID()),
      signCapture,
      SCIENCE_DECK,
      (onRoundPlayed) =>
        new SignChallengeService(signCapture, haptics, SCIENCE_DECK, Math.random, onRoundPlayed, RESEARCH_SIGNING_WINDOW_MS),
    ),
};

if (import.meta.env.DEV) screens['research-videos'] = () => new ReceptionVideoCheckController(SCIENCE_DECK);

new AppRouter(document.getElementById('app')!, screens).start();
