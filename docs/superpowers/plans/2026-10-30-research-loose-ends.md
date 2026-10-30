# Research Loose Ends Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the loose ends found before merging the one-visit research: attempt numbers on every stage event, no back arrow during stages, text out of code, a dev-only page to check the reception video start points, and consistent docs.

**Architecture:** In-stage events gain `attempt`, validated by the shared domain parser, so the Worker needs no change of its own. The web layer hides the back arrow with a class on the research screen and adds a route that exists only when `import.meta.env.DEV` is true.

**Tech Stack:** TypeScript, Vite, Vitest.

**Spec:** [docs/decisoes/0011-pesquisa-em-uma-visita.md](../../decisoes/0011-pesquisa-em-uma-visita.md) plus the answers recorded in this plan's tasks (session of 30/10/2026: Q1–Q10).

## Global Constraints

- `attempt` (positive integer) is required on `reception_answered`, `production_scored`, `card_attempted`, `questionnaire_answered` and `capture_performance`. `consent_given`, `session_started` and `session_ended` keep their current fields.
- Analysis rule: the pre-test counts only on attempt 1; a participant who did not complete attempt 1 of the pre-test is excluded.
- The back arrow is hidden while a stage runs and visible on consent, start and final screens.
- The video check route is `#/research-videos` and exists only in `npm run dev`.
- Advisor items (CEP for adults, consent `v2` text, SUS citation) stay open and are assumed approved.

## Review Focus

1. **An event from an abandoned attempt arrives after the new attempt started** → its `attempt` says which one it belongs to. Test in Task 1.
2. **An old queued event without `attempt`** → dropped by validation instead of stored ambiguously. Test in Task 1.
3. **The production build** → contains no `research-videos` route (checked in Task 2 by searching `dist/`).
4. **Leaving a stage through the browser back button** still restarts the stage as a new attempt; only the on-screen arrow is hidden. Covered by existing specs.
5. **The match inside the research** → its own header arrow is hidden too. Checked in the browser in Task 2.

---

### Task 1: Attempt on every stage event

**Files:** `src/domain/research/research-event.model.ts`, `src/application/services/research.service.ts`; specs `tests/domain/research-event.model.spec.ts`, `tests/application/research.service.spec.ts`, `tests/worker/research-csv.util.spec.ts`.

- [ ] **Step 1: Specs.** Event spec: every valid in-stage example carries `attempt: 1`; add `rejects a stage event without its attempt` (`reception_answered` without `attempt` → `null`). Service spec: `tags every stage event with its attempt` — begin `pretest`, open a new service, begin again (attempt 2), answer one reception question → `reception_answered.attempt === 2`; the production spec asserts `attempt: 1` on both `production_scored` and `capture_performance`.
- [ ] **Step 2: Run** `npx vitest run tests/domain tests/application tests/worker` → new specs FAIL.
- [ ] **Step 3: Implement**: add `attempt: number` to the five body types and require `isPositiveInteger(attempt)` in their parse cases; the service fills `attempt` from the current run.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(research): tag every stage event with its attempt`.

### Task 2: Screens

**Files:** `src/adapters/driving/web/research/research-text.data.ts`, `research.controller.ts`, `research-hub.view.ts`, `production-test.view.ts`; create `reception-video-check.controller.ts`; `src/adapters/driving/web/shared/app.router.ts`, `app.styles.css`; `src/main.ts`.

- [ ] **Step 1: Text out of code.** `RESEARCH_TEXT.sessionPlayerName = 'Você'`; `RESEARCH_TEXT.production.intro` becomes a function of the seconds, called with `RESEARCH_SIGNING_WINDOW_MS / 1000`.
- [ ] **Step 2: Back arrow.** `ResearchHubView` toggles the class `is-running` on its root: on in `showStep`, off in `showStatus` and `showInvalidLink`. CSS: `.research-screen.is-running .back-link { visibility: hidden; }`, which also covers the nested match header.
- [ ] **Step 3: Dev-only check page.** `AppRouter` takes `Partial<Record<Route, ScreenFactory>>` and treats a missing factory as unknown; `Route` gains `'research-videos'`. `main.ts` adds that factory only when `import.meta.env.DEV`. `ReceptionVideoCheckController implements Screen` lists the 10 terms, each with its word, the configured start ("Começa em 1,5 s") and `youTubeClip` exactly as the reception test uses it. Copy: title "Conferir vídeos da recepção", intro "Confira se nenhum vídeo mostra o nome do termo. Ajuste os segundos em reception-video-starts.data.ts."
- [ ] **Step 4: Verify.** `npm test && npm run build`; `grep -r "Conferir vídeos" dist/` finds nothing. On the HTTP dev server: `#/research-videos` shows 10 clips; in a research stage and inside the match the arrow is hidden, and it is back on the final screen.
- [ ] **Step 5: Commit** `feat(research): hide the back arrow during stages and add a video check page`.

### Task 3: Docs

**Files:** `docs/decisoes/0009-plano-de-validacao.md`, `docs/decisoes/0011-pesquisa-em-uma-visita.md`, `docs/decisoes/0010-coleta-de-dados-da-pesquisa.md`, `docs/guia-da-pesquisa.md`, `docs/limitacoes-conhecidas.md`.

- [ ] **Step 1: Decision 9**: mark the alternatives row "Pré e pós-teste numa sessão só" as replaced by decision 11; drop "e no de memória" from the production-before-reception sentence; the consequence "jornada em etapas" points to decision 11.
- [ ] **Step 2: Decision 11**: add the pre-test attempt-1 rule, the hidden back arrow, the check page, and a "Pendências com a orientadora" list (CEP for adults, consent `v2`, SUS citation), assumed approved.
- [ ] **Step 3: Decision 10**: events table says that stage events carry `attempt`.
- [ ] **Step 4: Guide**: section 2 uses `npm run dev` and `#/research-videos`; a step before the pilot to clear site data on test devices and use new codes; section 7 states the attempt-1 rule and that each event has `attempt`.
- [ ] **Step 5: Limitations**: "Teste inicial interrompido" — whoever restarts the pre-test is excluded from the main measure.
- [ ] **Step 6: Run** `npm test && npm run build`; **commit** `docs: close the research loose ends`.
