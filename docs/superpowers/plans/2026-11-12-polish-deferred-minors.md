# Polish Of Deferred Minors Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the small problems the last reviews left for later that a player can notice, before the author tests on phones, and tidy the code-only leftovers that would mislead the next change.

**Architecture:** Each fix stays inside the module that owns it: the challenge view, the evaluator and the Lab, the camera panel, the YouTube clip, the router. No new screen and no rule change for science signs.

**Tech Stack:** TypeScript, Vite, Vitest.

**Spec:** the "minor (deferred)" findings of the reviews of `2026-11-12-live-lab-and-feedback`, `2026-11-12-camera-framing`, `2026-11-12-palm-orientation` and `2026-11-12-alphabet-deck` (git history and the final messages of those runs), chosen with the author on 12/11/2026: "Pontos menores".

## Global Constraints

- pt-BR copy: reveal and Lab texts keep their current wording except the ones below.
  - Lab hand line: "Semelhança da mão: {n}%" (was "Melhor semelhança da mão").
  - Lab tracking error: "Não foi possível acompanhar as mãos. Recarregue a página e tente de novo."
  - Letter clip button: "Ver o sinal da letra {X}", with the ▶ in an `aria-hidden` span.
- Research mode still shows no feedback.

## Review Focus

1. **A player correct with 2 stars** → sees what was missing (e.g. the movement) in the reveal; a player with 3 stars sees nothing. Checked by mounting the view in Task 1.
2. **Only the palm is wrong** → the Lab shows a high similarity and the palm feedback, not 0%. Test in Task 2.
3. **The hand model fails to load in the Lab** → the Lab says so instead of staying silent. Test in Task 3.
4. **Camera error or camera turned off** → no silhouette and no framing advice over the message. Browser check in Task 4.
5. **A typed address like `#/toString`** → opens the home screen instead of a blank page. Browser check in Task 6.

Left out on purpose: a dead zone for the palm near 45° (the hold already absorbs one-frame flips), mixed-version online rooms, and the portrait crop (needs a phone).

---

### Task 1: Reveal feedback for players below 3 stars

**Files:** `src/adapters/driving/web/sign-challenge/sign-challenge.view.ts` (`resultRow`: show feedback when `outcome.stars < MAXIMUM_STARS`, not only when wrong).

- [ ] Implement; `npm run build`; mount `SignChallengeView.showReveal` through the dev server with one correct 2-star player (movement missing) and one 3-star player: the first row lists the movement line, the second row has none. Commit `fix(challenge): tell a 2-star player what was missing`.

### Task 2: Lab similarity ignores the gates

**Files:** `src/domain/recognition/sign-evaluator.service.ts` (`SignEvaluation.closestSimilarity: number`, the `handshapeSimilarity` of the closest pose, 0 without hands); `recognition-lab.view.ts` (hand line uses `closestSimilarity`); `pt-br-text.data.ts`; test `tests/domain/sign-evaluator.service.spec.ts`.

- [ ] Spec `reports the hand similarity even when only the palm is wrong` (letter W made with yaw 180° → `handshape: false`, `bestHandshapeScore: 0`, `closestSimilarity` > 0.9). Run → FAIL; implement; `npm test` → PASS; commit `fix(lab): show the hand similarity when only the palm is wrong`.

### Task 3: Lab says when hand tracking fails

**Files:** `src/application/ports/sign-capture.port.ts` (`watchPlayer(listener, onError: (error: unknown) => void)`), `mediapipe-sign-capture.adapter.ts` (passes start failures to `onError` instead of only logging), `tests/support/sign-capture.fake.ts` (`failWatching(error)`), `recognition-lab.service.ts` (`practice(term, profile, onUpdate, onError)`), `recognition-lab.controller.ts` (shows the tracking error), `pt-br-text.data.ts`; test `tests/application/recognition-lab.service.spec.ts`.

- [ ] Spec `reports when the hands cannot be tracked` (fake fails → `onError` called once, no update). Run → FAIL; implement; `npm test && npm run build` → PASS; commit `fix(lab): say when the hands cannot be tracked`.

### Task 4: Camera panel stays quiet when the camera is off

**Files:** `src/adapters/driving/web/shared/camera-panel.view.ts` (`isLive` set by `showReady`, cleared by `showError` and a new `showOff`; `showAdvice` hides the advice while not live; `showOff` hides the guide and the advice), `camera-panel.controller.ts` (`disconnect` calls `showOff`).

- [ ] `npm run build`; HTTP dev server: with the camera denied, the error shows alone and stays alone for 5 s; after leaving a screen with the camera, nothing of the guide remains. Commit `fix(camera): hide the guide and advice when the camera is off`.

### Task 5: Letter clips

**Files:** `src/adapters/driving/web/shared/youtube-clip.view.ts` (`getPlaybackRate()` in the player type; `keepInsideWindow` re-applies the rate while PLAYING when it differs; `youTubeClipOnDemand` puts ▶ in an `aria-hidden` span; `LETTER_CLIP_PLAYBACK_RATE` renamed `SLOW_CLIP_PLAYBACK_RATE`; `ClipWindow = VideoClip & { playbackRate?: number }`), `sign-video.view.ts` (letter label from the glyph), `pt-br-text.data.ts` (`TEXT.hints.playLetter`).

- [ ] `npm run build`; dev server: the A clip in "Aprender os sinais" plays slowly from the first loop (sample `getCurrentTime` twice 1 s apart through the player: the difference is about 0.5 s); the button reads "Ver o sinal da letra A". Commit `fix(learn): play letter clips slowly from the first loop`.

### Task 6: Router only opens its own routes

**Files:** `src/adapters/driving/web/shared/app.router.ts` (`Object.hasOwn(this.screens, path)`).

- [ ] `npm run build`; dev server: `#/toString` and `#/constructor` show the home screen. Commit `fix(router): ignore addresses that are not screens`.

### Task 7: Code leftovers

**Files:** `.claude/skills/sign-recognition-precision/SKILL.md` (exception: rules marked `exact`, the alphabet letters, require their thumb and spread; spread is measured up to the outermost finger the rule does not close); `mediapipe-sign-capture.adapter.ts` (one import from `player-frame.model`); `tests/domain/sign-evaluator.service.spec.ts` (`letterTerm('A')` instead of `as never`); `tests/domain/alphabet-deck.spec.ts` (spec `ignores the movement of raising the hand into position for the moving letters`: H, J, K, X, Z with the motion only before the posture locks → `movement: false`).

- [ ] Write the new spec, run it, read the result (it guards existing behavior, so it may pass at once; say so in the ledger). `npm test && npm run build`; commit `chore: align the recognition skill and tests with the alphabet rules`.
