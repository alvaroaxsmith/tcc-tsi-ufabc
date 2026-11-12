# Live Lab And Specific Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tell players exactly what was wrong in a sign, practice it live in the Lab while the parameters light up, and record a 5-second Lab attempt scored on Easy and Normal side by side.

**Architecture:** A pure domain function explains an evaluation as a list of feedback items (fingers, thumb, spread, hold time, location, movement), using the closest hand pose the evaluator now reports. The capture port gains a live stream of frames for one player; a Lab service keeps the last 3 seconds and re-evaluates them. The Lab screen is rebuilt around the camera with a "Praticar" mode and a "Registrar tentativa" button. The challenge reveal shows the feedback, except in research mode.

**Tech Stack:** TypeScript, Vite, Vitest.

**Spec:** [docs/decisoes/0013-camera-e-laboratorio.md](../../decisoes/0013-camera-e-laboratorio.md), sections "Laboratório em dois modos" and "Retorno específico".

## Global Constraints

- Feedback never appears in research mode (production test or research match).
- Live window: last 3000 ms of frames, re-evaluated at most every 250 ms. "Acertou!" when handshape, location and movement are all true.
- Registered attempt: 5000 ms with the Lab countdown (3 s), evaluated on `EASY_PROFILE` and `NORMAL_PROFILE`.
- Feedback items, in this order: `noHands`; `finger` (finger, expected, seen); `thumb` (expected, seen); `spread` (expected); `holdLonger`; `location` (expected regions, seen regions); `movement` (expected families, seen families). Items appear only for parameters that failed.
- pt-BR copy:
  - fingers: index "indicador", middle "médio", ring "anelar", pinky "mínimo"
  - finger states: extended "estendido", curved "curvado", closed "fechado", open "aberto"
  - thumb: extended "aberto", alongside "ao lado da mão", across "dobrado na palma", touching "tocando a ponta dos dedos"
  - `noHands` "A câmera não viu suas mãos"
  - `finger` "{Dedo} deveria estar {estado}" (e.g. "Anelar deveria estar fechado")
  - `thumb` "Polegar deveria estar {posição}"
  - `spread` apart "Separe mais os dedos" / together "Junte os dedos"
  - `holdLonger` "A mão está certa. Segure a forma um pouco mais"
  - `location` "Local esperado: {regiões}. Detectado: {regiões ou 'nada'}"
  - `movement` "Movimento esperado: {famílias}. Detectado: {famílias ou 'nada'}"
- At most 3 feedback items on screen.

## Review Focus

1. **A sign with every parameter right** → no feedback items. Test in Task 1.
2. **No hands in the window** → only `noHands`. Test in Task 1.
3. **Right hand shape held too briefly** → `holdLonger`, not a finger item. Test in Task 1.
4. **Live window never grows past 3 s and stops when the Lab closes** → tests in Task 3 (frames older than 3 s are dropped; stop function ends updates).
5. **Research match reveal** → no feedback. Checked in Task 5 (research series hides it) and by reading.

---

### Task 1: Explain an evaluation

**Files:** modify `src/domain/recognition/sign-evaluator.service.ts` (`SignEvaluation.closestPose: HandPose | null`, the dominant pose with the best handshape score); create `src/domain/recognition/sign-feedback.model.ts`; test `tests/domain/sign-feedback.model.spec.ts`.

```ts
export type SignFeedback =
  | { kind: 'noHands' }
  | { kind: 'finger'; finger: Finger; expected: FingerTarget; seen: FingerTarget }
  | { kind: 'thumb'; expected: ThumbPosition; seen: ThumbPosition }
  | { kind: 'spread'; expected: 'together' | 'apart' }
  | { kind: 'holdLonger' }
  | { kind: 'location'; expected: BodyRegion[]; seen: BodyRegion[] }
  | { kind: 'movement'; expected: MovementFamily[]; seen: MovementFamily[] };
export function explainSign(evaluation: SignEvaluation, term: GlossaryTerm, profile: RecognitionProfile): SignFeedback[];
```

- [ ] Specs (synthetic signs from the existing fixtures): `has nothing to say about a correct sign` (solar system sign); `says when no hands were seen`; `names the finger that is wrong` (Coração, handshape 3, with ring finger closed → `finger` ring expected `extended` seen `closed`); `names a wrong thumb` (handshape 3 with thumb extended → `thumb` expected `across`); `asks to hold longer when the shape was right but brief` (`briefVertebrateHold` on Normal → `holdLonger` and no `finger`); `explains a wrong location` and `explains a wrong movement` (expected vs seen lists).
- [ ] Run → FAIL; implement; `npm test` → PASS; commit `feat(recognition): explain what was wrong in a sign`.

### Task 2: Lab attempt on both levels

**Files:** modify `src/application/services/capture-requests.data.ts` (`LAB_ATTEMPT_MS = 5000`), `src/application/services/recognition-lab.service.ts`; test `tests/application/recognition-lab.service.spec.ts`.

`analyze(term, onProgress?)` returns `{ easy: SignEvaluation; normal: SignEvaluation; performance }`, capturing `LAB_ATTEMPT_MS` with `LAB_COUNTDOWN_SECONDS`.

- [ ] Specs: `records a 5-second attempt after the countdown`; `scores the same attempt on Easy and Normal` (`briefVertebrateHold`: easy handshape true, normal false). Run → FAIL; implement; PASS; commit `feat(lab): score a recorded attempt on both levels`.

### Task 3: Live practice

**Files:** modify `src/application/ports/sign-capture.port.ts` (`watchPlayer(listener: (frame: PlayerFrame) => void): () => void`), `src/adapters/driven/mediapipe/mediapipe-sign-capture.adapter.ts` (hands detected at the capture rate while at least one watcher exists), `tests/support/sign-capture.fake.ts` (`emit(frame)`); modify `recognition-lab.service.ts`: `practice(term, profile, onUpdate: (result: LivePractice) => void): () => void` with `LivePractice = { evaluation; feedback: SignFeedback[]; isCorrect: boolean }`; inject `now: () => number` for throttling.

- [ ] Specs: `re-evaluates the last three seconds while practicing` (frames emitted over 4 s → the evaluation uses only frames from the last 3 s); `celebrates when all three parameters light up`; `stops updating after it is stopped`; `updates at most every 250 ms`. Run → FAIL; implement; PASS; commit `feat(lab): practice a sign live`.

### Task 4: Lab screen

**Files:** rewrite `src/adapters/driving/web/recognition-lab/recognition-lab.view.ts` and `.controller.ts`; create `src/adapters/driving/web/shared/sign-feedback.view.ts` (feedback items → pt-BR lines, max 3); `pt-br-text.data.ts`; `app.styles.css`.

Layout, fitting a phone screen: term picker; camera (sticky) with three chips over the bottom ("Mão", "Local", "Movimento", green when true) and an "Acertou!" banner; up to 3 feedback lines right below the camera; buttons "Registrar tentativa" (records 5 s and shows Easy and Normal side by side, plus fps) and, while a result is shown, "Voltar a praticar". Expected parameters stay in a collapsed `<details>` "Como é o sinal".

- [ ] `npm run build`; browser at phone size: layout fits without scrolling to see chips and feedback; with no camera the error shows and no practice runs. Commit `feat(lab): practice live and record attempts on both levels`.

### Task 5: Feedback in the challenge reveal

**Files:** `sign-challenge.view.ts` (`showReveal(..., feedback?: SignFeedback[][])`, one list per player row, max 2 lines each), `sign-challenge.controller.ts` (computes with `explainSign` from the played round and the profile; no feedback when a `MatchSeries` is set, i.e. research), `online-room.controller.ts` (own player's feedback from the last evaluation).

- [ ] `npm test && npm run build`; commit `feat(challenge): tell each player what to fix after a card`.

### Task 6: Docs

- [ ] Decision 13 status: implemented; README lab line; limitations: live practice uses more battery; feedback is generated from rules, untested with real signers. Commit `docs: record the live lab and feedback as implemented`.
