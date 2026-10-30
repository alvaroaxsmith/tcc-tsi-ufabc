# Research In One Visit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the research mode into one continuous visit of about 15 minutes: pre-test, one 10-card match, post-test with questionnaire, no waits, no retention test and no sign review.

**Architecture:** The journey model drops the waiting rules and shrinks to three stages. Events lose `learn_video_played` and the `hub` stage. The research capture window becomes 5 s, passed into `SignChallengeService` through a new constructor parameter so the normal game keeps 8 s. The web layer loses the waiting screen and the sign review.

**Tech Stack:** TypeScript, Vite, Vitest. No new dependency.

**Spec:** [docs/decisoes/0011-pesquisa-em-uma-visita.md](../../decisoes/0011-pesquisa-em-uma-visita.md), which replaces the timing of [docs/decisoes/0009-plano-de-validacao.md](../../decisoes/0009-plano-de-validacao.md). Rules: [docs/specs/engineering-rules.md](../../specs/engineering-rules.md).

## Global Constraints

- Stages, in order, with no wait between them: `pretest` → `session` → `posttest`.
- Steps: `pretest` = production, reception; `session` = play; `posttest` = production, reception, questionnaire.
- The session is 1 match of the 10 deck terms, each once.
- Research signing window: `RESEARCH_SIGNING_WINDOW_MS = 5000`, used by production and by the session game. Normal game and lab keep `SIGNING_WINDOW_MS = 8000`.
- Consent terms version `v2`.
- No `learn_video_played` event and no `hub` stage. The questionnaire, the 10 terms and production stay unchanged.
- No data exists in production, so stage names change without migration.
- Code and tests in English, user-facing text in pt-BR, no comments, test-first for domain and application.

## Review Focus

1. **A journey saved in the browser with the old stages (`session1`, `retention`)** → `parseResearchJourney` returns `null` and the participant starts over instead of crashing. Test in Task 1.
2. **Participant leaves during the match and reopens the link** → the `session` stage restarts as attempt 2, and `pretest` stays complete. Test in Task 2.
3. **An event with an old stage or with `learn_video_played` reaches the Worker** → it is dropped by validation. Test in Task 1.
4. **The session game uses the 5 s window and the normal game still 8 s** → tested in Task 2 through the capture requests.
5. **The finished status right after the post-test** → the hub shows the thank-you screen, not a start button. Test in Task 1 (`journeyStatus` after `posttest` is `finished`).

---

### Task 1: Single-visit journey and events

**Files:**
- Modify: `src/domain/research/research-journey.model.ts`, `src/domain/research/research-event.model.ts`
- Test: `tests/domain/research-journey.model.spec.ts`, `tests/domain/research-event.model.spec.ts`, `tests/domain/research-queue.model.spec.ts`, `tests/worker/d1-research-store.adapter.spec.ts`

**Interfaces:**
- Produces:

```ts
export type ResearchStage = 'pretest' | 'session' | 'posttest';
export const RESEARCH_STAGES: readonly ResearchStage[];
export const STAGE_STEPS: Readonly<Record<ResearchStage, readonly StageStep[]>>;
export const SESSION_MATCH_COUNT = 1;
export type JourneyStatus =
  | { kind: 'needsConsent' } | { kind: 'declined' } | { kind: 'ineligible' }
  | { kind: 'ready'; stage: ResearchStage } | { kind: 'finished' };
export function journeyStatus(journey: ResearchJourney): JourneyStatus;
export const CONSENT_TERMS_VERSION = 'v2';
export type EventStage = 'consent' | ResearchStage;
```

- Removed: `MINIMUM_GAP_BETWEEN_SESSIONS_MS`, `RETENTION_DELAY_MS`, the `waiting` status, `canReviewSigns`, the `learn_video_played` event and the `hub` stage. `recordConsent`, `beginStage`, `completeStage`, `dealSessionMatches` and `parseResearchJourney` keep their signatures.

- [ ] **Step 1: Rewrite the journey spec**: `asks for consent before anything else`, the three refusal cases, `opens the pre-test right after consent`, `opens the match right after the pre-test`, `opens the post-test right after the match`, `finishes after the post-test`, `counts every attempt at a stage`, `ignores completing a stage that is not current`, `refuses to begin a stage that is not current`, `deals the whole deck in one match` (`dealSessionMatches` of 10 slugs → one array with all 10), `restores a journey saved as JSON`, and `refuses a journey saved with the old stages` (`{ ...journey, completedAt: { session1: T0 } }` → `null`). Remove the waiting and review specs.
- [ ] **Step 2: Update the event and queue specs**: replace every `learn_video_played` / `hub` example with `{ type: 'session_started', attempt: 1 }` and stage `'pretest'`; add `rejects a learning video event` and `rejects the old session stages` (`stage: 'session1'` and `stage: 'hub'` → `null`); the consent example uses `termsVersion: 'v2'`. Same replacement in `tests/worker/d1-research-store.adapter.spec.ts`.
- [ ] **Step 3: Run** `npx vitest run tests/domain tests/worker` → the new specs FAIL.
- [ ] **Step 4: Implement** the produced interface. `journeyStatus` no longer takes `now`: the current stage is the first one without `completedAt`.
- [ ] **Step 5: Run** `npx vitest run tests/domain tests/worker` → PASS (the application specs still fail until Task 2).
- [ ] **Step 6: Commit** together with Task 2, because the application specs only compile after it (`refactor(research): run the study in one visit` covers Tasks 1 and 2).

---

### Task 2: Research service and the 5-second window

**Files:**
- Modify: `src/application/services/capture-requests.data.ts`, `src/application/services/sign-challenge.service.ts`, `src/application/services/research.service.ts`
- Test: `tests/application/research.service.spec.ts`, `tests/application/sign-challenge.service.spec.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces: `RESEARCH_SIGNING_WINDOW_MS = 5000` in `capture-requests.data.ts`; `SignChallengeService` constructor gains a 6th parameter `signingWindowMs = SIGNING_WINDOW_MS`; `ResearchService` loses `recordVideoPlayed`; `status()` calls `journeyStatus(journey)` without time.

- [ ] **Step 1: Update the specs**:
  - `scores production without revealing it` also asserts `capture.requests[0]` has `durationMs: RESEARCH_SIGNING_WINDOW_MS`.
  - `starts the pre-test with production before reception` stays; `completes the stage and opens the next one` expects `{ kind: 'ready', stage: 'session' }`.
  - `deals one match covering the whole deck` → `sessionDecks()` has length 1 with all 10 slugs.
  - `restarts an interrupted match as a new attempt`: complete `pretest`, begin `session`, open a new service on the same store, `beginStage()` returns `{ stage: 'session', attempt: 2 }`.
  - `finishes after the post-test`: walk the three stages; the last `completeStage()` returns `{ kind: 'finished' }`.
  - Remove `refuses to begin a stage that is still waiting` and `tags learning videos with the hub stage`; `records consent with the terms version` expects `'v2'`.
  - In `sign-challenge.service.spec.ts`: `captures with the window it was given` → a service built with `5000` sends `durationMs: 5000`; the existing spec keeps asserting `SIGNING_WINDOW_MS` for the default.
- [ ] **Step 2: Run** `npx vitest run tests/application` → FAIL.
- [ ] **Step 3: Implement.** Production uses `RESEARCH_SIGNING_WINDOW_MS`.
- [ ] **Step 4: Run** `npm test` → PASS, and `npx tsc --noEmit` fails only in `src/adapters` (fixed in Task 3).
- [ ] **Step 5: Do not commit yet**; Task 3 makes the build pass. Commit Tasks 1–3 as `refactor(research): run the study in one visit`.

---

### Task 3: Web screens for one visit

**Files:**
- Modify: `src/adapters/driving/web/research/research.controller.ts`, `research-hub.view.ts`, `research-text.data.ts`, `src/adapters/driving/web/learn/learn.view.ts`, `src/adapters/driving/web/shared/youtube-player.view.ts`, `src/main.ts`

**Interfaces:**
- Consumes: Tasks 1 and 2.

- [ ] **Step 1: Hub and controller.** Remove the waiting case, the sign review button, `reviewSigns`, the `LearnView` import and the `glossaryUrl` constructor parameter. `showStatus(status, participantCode)` loses its third parameter. After `completeStage()`, a `ready` status starts the next stage's "Começar" screen as today.
- [ ] **Step 2: Remove the unused learn tracking**: the `onVideoPlayed` parameter of `LearnView` and the `onPlay` parameter of `youTubeOnDemand`.
- [ ] **Step 3: Text.** `STAGE_NAMES`: `pretest` "Teste inicial", `session` "Partida", `posttest` "Teste final". Remove `waiting` and `reviewSigns`. Consent paragraph 2 becomes exactly: "O que você vai fazer, numa única vez, em cerca de 15 minutos: um teste curto, uma partida do jogo, outro teste curto e um questionário." The production intro becomes "Veja a carta e faça o sinal dela em Libras. Você tem 5 segundos. Se não souber, tente mesmo assim. O jogo não mostra se acertou."
- [ ] **Step 4: Wire `main.ts`**: the research session game is `new SignChallengeService(signCapture, haptics, SCIENCE_DECK, Math.random, onRoundPlayed, RESEARCH_SIGNING_WINDOW_MS)`; drop `GLOSSARY_SOURCE_URL` from the research controller call.
- [ ] **Step 5: Verify** with `npm test && npm run build`, then on the HTTP dev server: a fresh code walks consent → "Começar: Teste inicial" → (skip production, answer 10) → "Começar: Partida" → one match of 10 distinct cards ending in "Concluir sessão" → "Começar: Teste final" → questionnaire → "Você concluiu todas as etapas. Muito obrigado!". No "Rever os sinais" anywhere. The queue holds `consent_given` with `termsVersion: 'v2'`.
- [ ] **Step 6: Commit** `refactor(research): run the study in one visit`.

---

### Task 4: Documentation

**Files:**
- Modify: `docs/decisoes/0009-plano-de-validacao.md`, `docs/decisoes/0010-coleta-de-dados-da-pesquisa.md`, `docs/decisoes/README.md`, `docs/limitacoes-conhecidas.md`, `docs/guia-da-pesquisa.md`, `README.md`

- [ ] **Step 1: Decision 9**: in "Fase 1", mark the "Desenho" table, the session paragraph, the retention test and the "Rever os sinais" care as replaced by decision 11, linking to it; keep the rest.
- [ ] **Step 2: Decision 10**: the journey paragraph lists the three stages with no waits; remove the `learn_video_played` row and the "Rever os sinais" mention; note consent `v2`.
- [ ] **Step 3: Index**: add row 11, dated 30/10/2026.
- [ ] **Step 4: Limitations**: under "Validação", remove the retention and between-session items (they no longer apply); add "Sem teste de memória: o estudo mede só a aprendizagem imediata." and "Uma exposição por termo no jogo: a partida tem 10 cartas, cada termo uma vez. O ganho esperado é pequeno."; the "Saída no meio da sessão" item now says "da partida".
- [ ] **Step 5: Guide**: section 4 describes one visit of about 15 minutes with no reminders; section 7 drops retention and session curves, keeps pre-vs-post reception and production, SUS and questionnaire, and adds the pilot (2 or 3 people, time per stage from `occurred_at`).
- [ ] **Step 6: README**: the research line says "numa visita de cerca de 15 minutos" and links decision 11.
- [ ] **Step 7: Run** `npm test && npm run build` → PASS.
- [ ] **Step 8: Commit** `docs: record the one-visit research design`.
