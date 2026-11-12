# Camera Framing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Help players stand where the recognizer works: a dashed silhouette of the ideal position on every camera, tips the first time the camera opens, and live advice such as "chegue mais perto".

**Architecture:** A pure domain function turns what the camera sees (faces, and hands while recording) into one piece of advice, and a stabilizer only changes the advice after it repeats, so the text does not flicker. The camera port gains a framing listener fed by the MediaPipe adapter. The shared camera panel draws the silhouettes, shows the advice and the first-time tips.

**Tech Stack:** TypeScript, Vite, Vitest, inline SVG.

**Spec:** [docs/decisoes/0013-camera-e-laboratorio.md](../../decisoes/0013-camera-e-laboratorio.md), section "Enquadramento".

## Global Constraints

- Face boxes come in the vision adapter's units: `centerX` and `width` in image heights (0 to the aspect ratio), `centerY` and `height` from 0 to 1.
- Advice values and pt-BR copy:
  - `noFace` "Fique de frente para a câmera"
  - `moveCloser` "Chegue mais perto"
  - `moveBack` "Afaste-se um pouco"
  - `centerFace` "Centralize o rosto no contorno"
  - `showHands` "Mostre as mãos para a câmera"
  - `good`: no text.
- Thresholds: face height under 0.09 → `moveCloser`; over 0.32 → `moveBack`. For each player slot, the face center must be within 0.18 of the slot center horizontally (as a fraction of the image width) and between 0.12 and 0.5 vertically, else `centerFace`. `showHands` only while recording, when no hand was seen in the last observation.
- Priority: `noFace` > `moveBack` > `moveCloser` > `centerFace` > `showHands` > `good`.
- The stabilizer changes the shown advice after 3 equal observations in a row (about 0.75 s in preview).
- Tips: shown once per device, stored under `science-signs.camera-tips-seen`; copy: title "Antes de começar", items "Fundo liso e sem enfeites", "Luz de frente, sem janela atrás de você", "Roupa lisa, de cor diferente da pele", "Celular apoiado na altura do peito, a cerca de 1 metro", button "Entendi".
- Applies to every camera screen: Desafio, online, Laboratório and research production. The challenge draws one silhouette per chosen player.

## Review Focus

1. **Several players and one face missing** → `noFace` stays out; the people chip already tells how many are seen. Advice uses the faces that exist, matched to the nearest slot. Test in Task 1.
2. **Mirrored preview** → slot centers are symmetric, so the mirror does not flip the advice. Test in Task 1 (slot centers for 2 and 3 players).
3. **Advice flickering between two states** → stabilizer requires 3 equal observations. Test in Task 1.
4. **Storage blocked** (private mode) → tips simply show again; no crash. Covered by try/catch in Task 2.
5. **Camera failure** → no silhouette or advice over the error message. Checked in the browser in Task 2.

---

### Task 1: Framing advice in the domain

**Files:** create `src/domain/recognition/framing.model.ts`; test `tests/domain/framing.model.spec.ts`.

```ts
export type FramingAdvice = 'noFace' | 'moveCloser' | 'moveBack' | 'centerFace' | 'showHands' | 'good';
export type FramingObservation = { faces: FaceBox[]; aspectRatio: number; handsInView: number | null };
export function slotCentersX(playerCount: number): number[]; // fractions of the image width
export function framingAdvice(observation: FramingObservation, playerCount: number): FramingAdvice;
export type AdviceStability = { shown: FramingAdvice; candidate: FramingAdvice; repeats: number };
export const INITIAL_STABILITY: AdviceStability; // shown 'good'
export function stabilize(state: AdviceStability, next: FramingAdvice): AdviceStability;
```

- [ ] Specs: `asks to face the camera when no face is seen`; `asks to come closer when the face is small`; `asks to step back when the face is large`; `asks to center a face far from its slot`; `asks to show the hands while recording without hands`; `ignores hands in the preview` (`handsInView: null`); `is good for a well framed player`; `places two players symmetrically` (`slotCentersX(2)` = `[0.25, 0.75]`); `uses only the faces it sees when a player is missing`; `changes the advice only after three equal readings`.
- [ ] Run → FAIL; implement; run `npm test` → PASS; commit `feat(camera): advise how to stand in front of the camera`.

### Task 2: Camera panel

**Files:** modify `src/application/ports/camera-preview.port.ts` (`onFraming(listener: (observation: FramingObservation) => void): () => void`), `src/adapters/driven/mediapipe/mediapipe-sign-capture.adapter.ts` (emit in preview and capture), `src/adapters/driving/web/shared/camera-panel.controller.ts` and `.view.ts` (silhouettes, advice line, tips card, `setPlayerCount(count)`), `pt-br-text.data.ts`, `app.styles.css`, `sign-challenge.controller.ts` (player count), research and lab need nothing beyond the shared panel.

- [ ] Implement; `npm test && npm run build`; HTTP dev server at phone size: the panel shows one silhouette, four in a 4-player challenge setup; the tips card shows once and not after reload; advice text appears over the video (with the browser's fake camera it may say "Fique de frente para a câmera"); with the camera denied only the error shows.
- [ ] Commit `feat(camera): show the ideal position, tips and live framing advice`.

### Task 3: Docs

- [ ] Decision 13: "Enquadramento" implemented, with the thresholds and the `showHands` scope (only while recording, because the preview detects only faces, and asking for both hands would be wrong for one-handed signs). Limitations: thresholds untested with real people. Commit `docs: record camera framing as implemented`.
