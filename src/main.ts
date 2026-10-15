import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './adapters/driving/web/shared/app.styles.css';
import { BrowserCameraAdapter } from './adapters/driven/browser/browser-camera.adapter';
import { VibrationHapticsAdapter } from './adapters/driven/browser/vibration-haptics.adapter';
import { LandmarkOverlayAdapter } from './adapters/driven/mediapipe/landmark-overlay.adapter';
import { MediaPipeSignCaptureAdapter } from './adapters/driven/mediapipe/mediapipe-sign-capture.adapter';
import { MediaPipeVisionAdapter } from './adapters/driven/mediapipe/mediapipe-vision.adapter';
import { HomeController } from './adapters/driving/web/home/home.controller';
import { LearnController } from './adapters/driving/web/learn/learn.controller';
import { RecognitionLabController } from './adapters/driving/web/recognition-lab/recognition-lab.controller';
import { AppRouter } from './adapters/driving/web/shared/app.router';
import { SignChallengeController } from './adapters/driving/web/sign-challenge/sign-challenge.controller';
import { RecognitionLabService } from './application/services/recognition-lab.service';
import { SignChallengeService } from './application/services/sign-challenge.service';
import { GLOSSARY_SOURCE_URL, SCIENCE_DECK } from './domain/glossary/science-deck.data';

const signCapture = new MediaPipeSignCaptureAdapter(
  new BrowserCameraAdapter(),
  new MediaPipeVisionAdapter(),
  new LandmarkOverlayAdapter(),
);
const haptics = new VibrationHapticsAdapter();

new AppRouter(document.getElementById('app')!, {
  home: () => new HomeController(),
  learn: () => new LearnController(SCIENCE_DECK, GLOSSARY_SOURCE_URL),
  play: () => new SignChallengeController(new SignChallengeService(signCapture, haptics, SCIENCE_DECK, Math.random), signCapture),
  lab: () => new RecognitionLabController(new RecognitionLabService(signCapture), SCIENCE_DECK, signCapture),
}).start();
