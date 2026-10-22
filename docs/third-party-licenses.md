# Third-party licenses

| Component | Use | License | Source |
| --- | --- | --- | --- |
| MediaPipe Tasks Vision | Hand landmarks and face detection | Apache 2.0 | https://github.com/google-ai-edge/mediapipe |
| MediaPipe hand_landmarker model | Model loaded at runtime | Apache 2.0 | https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker |
| MediaPipe blaze_face_short_range model | Model loaded at runtime | Apache 2.0 | https://ai.google.dev/edge/mediapipe/solutions/vision/face_detector |
| Trystero | Peer-to-peer rooms for the online mode | MIT | https://github.com/dmotz/trystero |
| OpenMoji | Card and menu icons in `public/openmoji` | CC BY-SA 4.0 | https://openmoji.org |
| Atkinson Hyperlegible, via Fontsource | Interface font | SIL Open Font License 1.1 | https://fontsource.org/fonts/atkinson-hyperlegible |
| Vite | Build tool | MIT | https://vite.dev |
| Vitest | Test runner | MIT | https://vitest.dev |
| TypeScript | Language | Apache 2.0 | https://www.typescriptlang.org |
| @vitejs/plugin-basic-ssl | HTTPS dev server | MIT | https://github.com/vitejs/vite-plugin-basic-ssl |

OpenMoji attribution required by CC BY-SA 4.0: "All emojis designed by OpenMoji, the open-source emoji and icon project. License: CC BY-SA 4.0".

## Services that are not part of the build

| Service | Use | Cost |
| --- | --- | --- |
| Public Nostr relays, through Trystero | Let phones find each other before connecting directly | Free, no guarantee of availability |
| Cloudflare Workers static assets | Static hosting with HTTPS, deployed by `wrangler` | Free plan |
| Cloudflare Workers and D1 | Research event collection and CSV export, in `worker/` | Free plan |
| YouTube IFrame Player API | Starts the reception-test videos after the intro, loaded from `youtube.com` only in research mode | Free, YouTube terms of service |

## Content that is not open source

| Content | Use | Terms | Source |
| --- | --- | --- | --- |
| Glossário Librateca | Term names, sign parameters and YouTube video ids copied into `src/domain/glossary/science-deck.data.ts`, with the original source of each sign credited in the game | "Todos os direitos reservados". Formal permission from the author is pending. | https://katekumada.com.br/glossario-librateca |
| Sign videos | Embedded from YouTube through `youtube-nocookie.com`, never downloaded or re-hosted | Owned by the channels and sources credited in the glossary | https://www.youtube.com/@KateKumada |
