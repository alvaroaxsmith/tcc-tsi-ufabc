# Research Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a research mode that guides an adult participant through consent, pre-test, three play sessions, post-test with questionnaire and retention test, and sends pseudonymized events to a Cloudflare Worker with D1 that the researcher exports as CSV.

**Architecture:** Journey rules, tests, events and their validation are pure domain code in `src/domain/research`, shared by the browser and the Worker. One application service, `ResearchService`, drives the journey through two new ports (`JourneyStore`, `ResearchLog`) plus the existing `SignCapture`. A new top-level `worker/` folder holds the Worker: a request handler tested with a fake store, a D1 adapter and the entry file.

**Tech Stack:** TypeScript, Vite, Vitest, Cloudflare Workers + D1 (wrangler 4), localStorage, `fetch` with `keepalive`.

**Spec:** [docs/decisoes/0009-plano-de-validacao.md](../../decisoes/0009-plano-de-validacao.md) and [docs/decisoes/0010-coleta-de-dados-da-pesquisa.md](../../decisoes/0010-coleta-de-dados-da-pesquisa.md). Rules: [docs/specs/engineering-rules.md](../../specs/engineering-rules.md).

## Global Constraints

- Code, identifiers, file names, test names and commits in English. User-facing text in Brazilian Portuguese, only in views and `.data.ts` files.
- No comments in code. kebab-case file names with a role suffix. Specs mirror `src/` under `tests/`.
- Domain and application are test-first, with a fake for every port. Specs never touch the DOM, the network or storage. Randomness, time and ids are injected (`random: () => number`, `now: () => number`, `newId: () => string`).
- Research mode is off unless the game is opened by a valid participant link `#/research?p=<CODE>`. Without it, nothing is sent anywhere.
- Participant code: 8 characters from the room-code alphabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`.
- Ineligible (under 18 or knows Libras) or declined consent: **no event is sent at all**, not even consent.
- Stage order and gaps: consent → `pretest` → `session1` (immediately) → `session2` (≥ 20 h after `session1` ended) → `session3` (≥ 20 h after `session2`) → `posttest` (immediately) → `retention` (≥ 7 days after `posttest`).
- Steps per stage: `pretest` and `retention` = production then reception; `session1..3` = play; `posttest` = production, reception, questionnaire. Production comes first so the reception videos do not teach the sign before it is produced.
- A play session is 2 matches of 5 cards that together cover all 10 deck terms once, one player.
- Tests never show right/wrong or stars. "Aprender os sinais" is offered only in the hub, and only after `pretest` is complete.
- Events carry `id` (UUID), `participantCode`, `stage`, `occurredAt` (ISO 8601). No IP, user agent, name, image or landmarks anywhere.
- Worker: write endpoint `POST /api/research/events`, export `GET /api/research/export` with `Authorization: Bearer <RESEARCH_EXPORT_TOKEN>`. D1 binding `RESEARCH_DB`.
- No new runtime dependency. No `@cloudflare/workers-types`: the Worker declares the minimal D1 interface it uses.

## Review Focus

1. **Participant closes or reloads mid-stage** → the stage restarts from its first step with `attempt` + 1, completed stages stay completed. Test in Task 2 (`beginStage` increments attempts) and Task 4.
2. **Network drops or the page closes with events queued** → events stay in localStorage and are resent later; a resent event is stored once. Tests in Task 3 (queue) and Task 5 (`INSERT OR IGNORE`).
3. **The Worker answers 400 to a batch** → the client discards that batch instead of retrying forever; 5xx, 429 and network errors keep it. Test in Task 3 (`shouldDiscardBatch`).
4. **Open-text answers with commas, quotes, line breaks or a leading `=`, `+`, `-`, `@`** → the CSV keeps one row per event and spreadsheets do not run a formula. Test in Task 5.
5. **Link pasted with lower case, spaces or a wrong code** → valid codes are normalized; invalid ones show "link inválido" and send nothing. Tests in Task 2 and Task 4.

---

### Task 1: Shared shuffle and short-code helpers

**Files:**
- Create: `src/domain/shared/shuffle.util.ts`, `src/domain/shared/short-code.model.ts`
- Modify: `src/domain/challenge/sign-challenge.model.ts` (remove private `shuffle`, import it), `src/domain/online/room-code.model.ts` (delegate)
- Test: `tests/domain/shuffle.util.spec.ts`, `tests/domain/short-code.model.spec.ts`

**Interfaces:**
- Produces: `shuffle<T>(items: readonly T[], random: () => number): T[]` (Fisher–Yates, same algorithm as today, new array).
- Produces: `SHORT_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'`, `generateShortCode(length: number, random: () => number): string`, `normalizeShortCode(input: string, length: number): string | null` (upper-cases, strips spaces and dashes, checks length and alphabet). `short-code.model.ts` imports nothing.

- [ ] **Step 1: Write the failing specs**: `shuffle` keeps every item and returns a new array without mutating the input; same seed gives same order. `normalizeShortCode('ab c-d', 4)` returns `'ABCD'`; `normalizeShortCode('AB0D', 4)` returns `null`; `generateShortCode(8, seededRandom(1))` has length 8 and matches `/^[A-HJ-NP-Z2-9]+$/`.
- [ ] **Step 2: Run** `npx vitest run tests/domain/shuffle.util.spec.ts tests/domain/short-code.model.spec.ts` → FAIL (modules missing).
- [ ] **Step 3: Implement both files; make `room-code.model.ts` and `sign-challenge.model.ts` use them** without changing their exports.
- [ ] **Step 4: Run** `npm test` → all specs pass, including the existing `room-code.model.spec.ts` and `sign-challenge.model.spec.ts`.
- [ ] **Step 5: Commit** `refactor(domain): share shuffle and short-code helpers`.

---

### Task 2: Participant code and research journey

**Files:**
- Create: `src/domain/research/participant-code.model.ts`, `src/domain/research/research-journey.model.ts`
- Test: `tests/domain/participant-code.model.spec.ts`, `tests/domain/research-journey.model.spec.ts`

**Interfaces:**
- Consumes: `generateShortCode`, `normalizeShortCode`, `shuffle` (Task 1).
- Produces (participant-code): `PARTICIPANT_CODE_LENGTH = 8`, `generateParticipantCode(random): string`, `normalizeParticipantCode(input: string): string | null`.
- Produces (journey):

```ts
export type ResearchStage = 'pretest' | 'session1' | 'session2' | 'session3' | 'posttest' | 'retention';
export const RESEARCH_STAGES: readonly ResearchStage[];
export type StageStep = 'production' | 'reception' | 'play' | 'questionnaire';
export const STAGE_STEPS: Readonly<Record<ResearchStage, readonly StageStep[]>>;
export const MINIMUM_GAP_BETWEEN_SESSIONS_MS = 20 * 60 * 60 * 1000;
export const RETENTION_DELAY_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_MATCH_COUNT = 2;
export type ConsentAnswers = { agreed: boolean; isAdult: boolean; knowsLibras: boolean };
export type ResearchJourney = {
  participantCode: string;
  consentedAt: number | null;
  refusal: 'declined' | 'ineligible' | null;
  attempts: Partial<Record<ResearchStage, number>>;
  completedAt: Partial<Record<ResearchStage, number>>;
};
export type JourneyStatus =
  | { kind: 'needsConsent' }
  | { kind: 'declined' }
  | { kind: 'ineligible' }
  | { kind: 'ready'; stage: ResearchStage }
  | { kind: 'waiting'; stage: ResearchStage; availableAt: number }
  | { kind: 'finished' };
export function startJourney(participantCode: string): ResearchJourney;
export function recordConsent(journey: ResearchJourney, answers: ConsentAnswers, now: number): ResearchJourney;
export function journeyStatus(journey: ResearchJourney, now: number): JourneyStatus;
export function beginStage(journey: ResearchJourney, stage: ResearchStage): ResearchJourney;
export function completeStage(journey: ResearchJourney, stage: ResearchStage, now: number): ResearchJourney;
export function dealSessionMatches(slugs: readonly string[], random: () => number): string[][];
export function parseResearchJourney(value: unknown): ResearchJourney | null;
```

- [ ] **Step 1: Write the failing specs** (fixed `const T0 = Date.UTC(2026, 9, 22, 12)`):
  - `normalizeParticipantCode('k7m2 qx-ab')` → `'K7M2QXAB'`; 6-character and `0`/`O` codes → `null`.
  - `asks for consent before anything else`: `journeyStatus(startJourney('K7M2QXAB'), T0)` → `{ kind: 'needsConsent' }`.
  - `stops the journey when consent is declined` (`agreed: false` → `declined`), `when the participant is a minor` and `when the participant already knows Libras` (both → `ineligible`).
  - `opens the pre-test right after consent` → `{ kind: 'ready', stage: 'pretest' }`.
  - `opens the first session right after the pre-test`.
  - `waits 20 hours between sessions`: `session1` completed at `T0` → at `T0 + 19h` status is `{ kind: 'waiting', stage: 'session2', availableAt: T0 + MINIMUM_GAP_BETWEEN_SESSIONS_MS }`; at `T0 + 20h` it is `ready`.
  - `opens the post-test right after the third session`.
  - `waits 7 days for the retention test`, then `finished` after `retention` is completed.
  - `counts every attempt at a stage`: `beginStage` twice on `pretest` → `attempts.pretest === 2`, `completedAt.pretest` still undefined.
  - `ignores completing a stage that is not ready` (returns the same journey).
  - `beginStage` throws for a stage that is not ready.
  - `deals every term once across the session matches`: `dealSessionMatches` of 10 slugs → 2 arrays of 5, union equals input set.
  - `parseResearchJourney` round-trips a journey through `JSON.parse(JSON.stringify(...))` and returns `null` for `{}`, `null` and a journey with an invalid code.
- [ ] **Step 2: Run** `npx vitest run tests/domain/participant-code.model.spec.ts tests/domain/research-journey.model.spec.ts` → FAIL.
- [ ] **Step 3: Implement.** Status is derived only from `refusal`, `consentedAt` and `completedAt`: the first stage in `RESEARCH_STAGES` without `completedAt` is current; its `availableAt` is the previous stage's `completedAt` plus the gap for that transition (0, 20 h, 20 h, 0, 7 days). `STAGE_STEPS` values are in Global Constraints.
- [ ] **Step 4: Run** the same command → PASS.
- [ ] **Step 5: Commit** `feat(research): model the participant journey`.

---

### Task 3: Reception test, questionnaire, events and send queue

**Files:**
- Create: `src/domain/research/reception-test.model.ts`, `src/domain/research/questionnaire.model.ts`, `src/domain/research/research-event.model.ts`, `src/domain/research/research-queue.model.ts`
- Test: one spec per file under `tests/domain/`

**Interfaces:**
- Consumes: `shuffle` (Task 1), `ResearchStage`, `normalizeParticipantCode` (Task 2), `SCIENCE_DECK` slugs, `MAXIMUM_STARS`.
- Produces:

```ts
export const RECEPTION_OPTION_COUNT = 4;
export type ReceptionQuestion = { slug: string; options: string[] };
export function buildReceptionTest(slugs: readonly string[], random: () => number): ReceptionQuestion[];

export const QUESTIONNAIRE_ITEM_IDS = ['sus01', 'sus02', 'sus03', 'sus04', 'sus05', 'sus06', 'sus07', 'sus08', 'sus09', 'sus10',
  'fun', 'playAgain', 'perceivedLearning', 'fairStars', 'helped', 'hindered'] as const;
export type QuestionnaireItemId = (typeof QUESTIONNAIRE_ITEM_IDS)[number];
export const OPEN_TEXT_ITEM_IDS: readonly QuestionnaireItemId[];
export const AGREEMENT_MINIMUM = 1;
export const AGREEMENT_MAXIMUM = 5;
export const OPEN_TEXT_MAXIMUM_LENGTH = 1000;
export type QuestionnaireAnswers = Partial<Record<QuestionnaireItemId, number | string>>;
export function isValidAnswer(itemId: QuestionnaireItemId, answer: unknown): boolean;
export function isQuestionnaireComplete(answers: QuestionnaireAnswers): boolean;

export const CONSENT_TERMS_VERSION = 'v1';
export type EventStage = 'consent' | 'hub' | ResearchStage;
export type ResearchEventBody =
  | { type: 'consent_given'; termsVersion: string }
  | { type: 'session_started'; attempt: number }
  | { type: 'session_ended'; attempt: number }
  | { type: 'reception_answered'; slug: string; chosenSlug: string; correct: boolean; responseMs: number }
  | { type: 'production_scored'; slug: string; stars: number; handshape: boolean; location: boolean; movement: boolean }
  | { type: 'learn_video_played'; slug: string }
  | { type: 'card_attempted'; slug: string; stars: number; cardNumber: number }
  | { type: 'questionnaire_answered'; itemId: QuestionnaireItemId; answer: number | string }
  | { type: 'capture_performance'; framesPerSecond: number; averageInferenceMs: number };
export type ResearchEvent = { id: string; participantCode: string; stage: EventStage; occurredAt: string } & ResearchEventBody;
export const MAXIMUM_BATCH_SIZE = 50;
export function parseResearchEvent(value: unknown): ResearchEvent | null;
export function parseResearchBatch(value: unknown): ResearchEvent[] | null;

export const MAXIMUM_QUEUED_EVENTS = 5000;
export function enqueue(queue: readonly ResearchEvent[], events: readonly ResearchEvent[]): ResearchEvent[];
export function nextBatch(queue: readonly ResearchEvent[]): ResearchEvent[];
export function acknowledge(queue: readonly ResearchEvent[], sentIds: readonly string[]): ResearchEvent[];
export function shouldDiscardBatch(httpStatus: number): boolean;
```

- [ ] **Step 1: Write the failing specs:**
  - Reception: `asks about every term once in a shuffled order`; `offers four distinct options including the right one`; `draws the wrong options from the deck`; `places the right option in different positions` (over the 10 questions with `seededRandom(4)`, at least 2 distinct indexes).
  - Questionnaire: `sus01` accepts 1 and 5, rejects 0, 6, 2.5 and `'3'`; `helped` accepts non-empty strings up to 1000 characters and rejects `''`, 1001 characters and numbers; `isQuestionnaireComplete` is false while any agreement item is missing and true with all 14 agreement items answered and both open texts empty or absent.
  - Events: a valid event of each of the 9 types parses unchanged; rejects an unknown `type`, an unknown slug, `stars: 4`, a negative `responseMs`, a malformed `participantCode`, a non-UUID `id`, an unparseable `occurredAt`, and an `answer` invalid for its item; drops extra fields (output equals the valid input without `extra`). `parseResearchBatch` returns `null` for a non-array and for 51 items, and drops invalid items from a valid array.
  - Queue: `enqueue` appends and keeps the newest `MAXIMUM_QUEUED_EVENTS`; `nextBatch` takes the oldest 50; `acknowledge` removes only the given ids; `shouldDiscardBatch` is true for 200, 204, 400, 413 and false for 408, 429, 500, 503 and 0 (network error).
- [ ] **Step 2: Run** `npx vitest run tests/domain` → the four new specs FAIL.
- [ ] **Step 3: Implement.** Parsing follows the style of `room-message.model.ts` (an `isObject` guard and a `switch` on `type` that rebuilds the object field by field). `responseMs` is an integer from 0 to 600000; `attempt` and `cardNumber` are positive integers; `framesPerSecond` and `averageInferenceMs` are finite non-negative numbers; UUID check is `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i`.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(research): define tests, questionnaire and research events`.

---

### Task 4: Research service and session hooks in the sign challenge

**Files:**
- Create: `src/application/ports/journey-store.port.ts`, `src/application/ports/research-log.port.ts`, `src/application/services/research.service.ts`, `tests/support/journey-store.fake.ts`, `tests/support/research-log.fake.ts`
- Modify: `src/application/services/sign-challenge.service.ts`
- Test: `tests/application/research.service.spec.ts`, `tests/application/sign-challenge.service.spec.ts`

**Interfaces:**
- Consumes: Tasks 2 and 3; `SignCapture`, `evaluateSign`, `SIGNING_WINDOW_MS`, `SIGNING_COUNTDOWN_SECONDS`, `PlayedRound`.
- Produces:

```ts
export interface JourneyStore { load(participantCode: string): ResearchJourney | null; save(journey: ResearchJourney): void }
export interface ResearchLog { append(events: readonly ResearchEvent[]): void }

export type StageRun = { stage: ResearchStage; attempt: number; steps: readonly StageStep[] };
export class ResearchService {
  constructor(store: JourneyStore, log: ResearchLog, capture: SignCapture, terms: readonly GlossaryTerm[],
              random: () => number, now: () => number, newId: () => string);
  open(rawCode: string): JourneyStatus | null;
  status(): JourneyStatus;
  consent(answers: ConsentAnswers): JourneyStatus;
  beginStage(): StageRun;
  productionTerms(): GlossaryTerm[];
  scoreProduction(term: GlossaryTerm, onProgress?: CaptureProgressListener): Promise<void>;
  receptionTest(): ReceptionQuestion[];
  answerReception(question: ReceptionQuestion, chosenSlug: string, responseMs: number): void;
  sessionDecks(): string[][];
  recordCardAttempt(round: PlayedRound, term: GlossaryTerm): void;
  answerQuestionnaire(answers: QuestionnaireAnswers): void;
  completeStage(): JourneyStatus;
  recordVideoPlayed(slug: string): void;
}
```

- `SignChallengeService` gains an optional 5th constructor parameter `onRoundPlayed?: (round: PlayedRound, term: GlossaryTerm) => void`, called at the end of `playRound`, and `start(playerNames, deckSize, cardSlugs: readonly string[] = this.terms.map((term) => term.slug))`.

- [ ] **Step 1: Write the fakes**: `JourneyStoreFake` keeps journeys in a `Map`; `ResearchLogFake` exposes `readonly events: ResearchEvent[]`.
- [ ] **Step 2: Write the failing specs** (clock is a mutable `let time = T0; now = () => time`; ids from a counter formatted as UUIDs):
  - `rejects an invalid participant link` → `open('abc')` is `null` and nothing is logged or saved.
  - `resumes a saved journey for the same code`.
  - `sends nothing when the participant is not eligible` → after `consent({ agreed: true, isAdult: false, knowsLibras: false })` the log is empty; same for declined.
  - `records consent with the terms version` → one `consent_given` with stage `'consent'` and `termsVersion: 'v1'`.
  - `starts the pre-test with production before reception` → `beginStage()` returns `{ stage: 'pretest', attempt: 1, steps: ['production', 'reception'] }` and logs `session_started` with `attempt: 1`.
  - `restarts an interrupted stage as a new attempt` → open a new `ResearchService` on the same store, `beginStage()` returns `attempt: 2`.
  - `scores production without revealing it` → with `SignCaptureFake` returning the solar-system sign (see the existing spec), logs `production_scored` with `stars: 3` and the three parameter booleans, then `capture_performance`; the method resolves to `undefined`.
  - `checks reception answers` → `answerReception(question, wrongSlug, 2300)` logs `correct: false`, `responseMs: 2300`.
  - `deals two matches covering the whole deck` in a session.
  - `numbers the cards played in a session` → three `recordCardAttempt` calls log `cardNumber` 1, 2, 3 with the detected stars of player 0.
  - `logs only answered questionnaire items` and ignores invalid answers.
  - `completes the stage and opens the next one` → logs `session_ended` and returns `ready` for `session1`.
  - `tags learning videos with the hub stage`.
  - In `sign-challenge.service.spec.ts`: `tells the observer about every round played` and `deals only the given cards`.
- [ ] **Step 3: Run** `npx vitest run tests/application` → FAIL.
- [ ] **Step 4: Implement.** One private `record(stage: EventStage, body: ResearchEventBody)` stamps id, code, stage and `new Date(now()).toISOString()` and calls `log.append([event])`. The card counter resets in `beginStage`. Production capture uses `playerCount: 1` and the same window constants as the game. Every journey change is saved through the store.
- [ ] **Step 5: Run** `npm test` → PASS.
- [ ] **Step 6: Commit** `feat(research): add the research service and session hooks`.

---

### Task 5: Research Worker with D1

**Files:**
- Create: `worker/research-store.port.ts`, `worker/d1-research-store.adapter.ts`, `worker/research-csv.util.ts`, `worker/research-api.service.ts`, `worker/research-log.worker.ts`, `migrations/0001_create_research_events.sql`, `tests/support/research-store.fake.ts`
- Modify: `wrangler.jsonc`, `tsconfig.json` (add `"worker"` to `include`), `docs/specs/engineering-rules.md`
- Test: `tests/worker/research-api.service.spec.ts`, `tests/worker/research-csv.util.spec.ts`, `tests/worker/d1-research-store.adapter.spec.ts`

**Interfaces:**
- Consumes: `parseResearchBatch`, `ResearchEvent` (Task 3).
- Produces:

```ts
export type StoredResearchEvent = ResearchEvent & { receivedAt: string };
export interface ResearchEventStore {
  insert(events: readonly ResearchEvent[], receivedAt: string): Promise<void>;
  all(): Promise<StoredResearchEvent[]>;
}
export function toCsv(events: readonly StoredResearchEvent[]): string;
export const MAXIMUM_BODY_BYTES = 64 * 1024;
export function handleResearchRequest(request: Request, store: ResearchEventStore, exportToken: string | undefined, now: () => Date): Promise<Response>;
```

Table and CSV columns: `id TEXT PRIMARY KEY, participant_code TEXT NOT NULL, stage TEXT NOT NULL, type TEXT NOT NULL, occurred_at TEXT NOT NULL, received_at TEXT NOT NULL, payload TEXT NOT NULL` (payload is the JSON of the body fields other than `type`), plus an index on `participant_code`. The D1 adapter declares only `prepare(sql).bind(...values)`, `.all<T>()` and `batch(statements)` and inserts with `INSERT OR IGNORE`.

- [ ] **Step 1: Write the failing specs:**
  - API: `stores a valid batch` (POST → 204, fake store has the events with `receivedAt` from `now`); `rejects a body that is not a batch` (400 for invalid JSON, for an object, for 51 events); `rejects an oversized body` (413 when the text is longer than `MAXIMUM_BODY_BYTES`); `refuses export without the right token` (401 with a wrong bearer, 503 when `exportToken` is undefined or empty); `exports every event as CSV` (200, `content-type: text/csv; charset=utf-8`, `content-disposition` attachment); `answers 404 for other paths and 405 for the wrong method`.
  - CSV: header line `id,participant_code,stage,type,occurred_at,received_at,payload`; a field with comma, quote or line break is quoted with doubled quotes; an open-text answer `=HYPERLINK("x")` reaches the CSV as `'=HYPERLINK(""x"")` inside the quoted payload so no cell starts with `=`, `+`, `-` or `@`; lines end with `\r\n`.
  - D1 adapter, with a recording fake of the D1 interface: `ignores events already stored` (the SQL starts with `INSERT OR IGNORE INTO research_events`) and `inserts a batch in one call` (one `batch` call with one statement per event).
- [ ] **Step 2: Run** `npx vitest run tests/worker` → FAIL.
- [ ] **Step 3: Implement the five files and the migration.** The export compares tokens in constant time (compare lengths, then XOR every char code). `research-log.worker.ts` only wires `env.RESEARCH_DB` and `env.RESEARCH_EXPORT_TOKEN` into `handleResearchRequest`.
- [ ] **Step 4: Update `wrangler.jsonc`**: add `"main": "worker/research-log.worker.ts"` and

```jsonc
"d1_databases": [
  { "binding": "RESEARCH_DB", "database_name": "science-signs-research", "database_id": "<filled in Step 5>", "migrations_dir": "migrations" }
]
```

- [ ] **Step 5: Manual step, Alvaro's Cloudflare login.** Stop and ask Alvaro to run `npx wrangler d1 create science-signs-research`, paste the `database_id` into `wrangler.jsonc`, then run `npx wrangler d1 migrations apply science-signs-research --remote` and `npx wrangler secret put RESEARCH_EXPORT_TOKEN`. Do not commit a placeholder id: the Cloudflare build deploys on every push to `main`.
- [ ] **Step 6: Update the engineering rules**: add the layer row `Research worker | worker/ | domain | src/application, src/adapters, browser APIs`, the suffix row `.worker.ts | Cloudflare Worker entry point | research-log.worker.ts`, and `migrations/*.sql` to the naming exceptions.
- [ ] **Step 7: Run** `npm test && npm run build && npx wrangler deploy --dry-run` → all pass, and the dry run lists the `RESEARCH_DB` binding.
- [ ] **Step 8: Commit** `feat(worker): store and export research events in D1`.

---

### Task 6: Browser adapters for the journey store and the research log

**Files:**
- Create: `src/adapters/driven/browser/local-storage-journey-store.adapter.ts`, `src/adapters/driven/browser/http-research-log.adapter.ts`

**Interfaces:**
- Consumes: `JourneyStore`, `ResearchLog` (Task 4); `parseResearchJourney` (Task 2); `parseResearchEvent`, `enqueue`, `nextBatch`, `acknowledge`, `shouldDiscardBatch` (Task 3).
- Produces: `LocalStorageJourneyStore implements JourneyStore` (key `science-signs.research.journey.<CODE>`), `HttpResearchLog implements ResearchLog` with `constructor(endpoint = '/api/research/events')`.

- [ ] **Step 1: Implement `LocalStorageJourneyStore`.** Every storage access is wrapped in `try/catch`; unreadable or invalid JSON loads as `null`.
- [ ] **Step 2: Implement `HttpResearchLog`.** The queue lives under `science-signs.research.queue` and is re-validated with `parseResearchEvent` on load. `append` enqueues, saves and calls `flush`. `flush` sends one `nextBatch` at a time with `fetch(endpoint, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body })`; a status where `shouldDiscardBatch` is true acknowledges the batch and continues, anything else (including a thrown `fetch`, treated as status 0) stops and retries after 30 s. It also flushes on the `online` event and when `document.visibilityState` becomes `hidden`. Only one flush runs at a time.
- [ ] **Step 3: Run** `npm run build` → no type errors.
- [ ] **Step 4: Commit** `feat(research): keep the journey and queue events in the browser`.

---

### Task 7: Research route, hub and consent

**Files:**
- Create: `src/adapters/driving/web/research/research.controller.ts`, `research-hub.view.ts`, `consent.view.ts`, `research-text.data.ts` (all in that folder)
- Modify: `src/adapters/driving/web/shared/app.router.ts` (add `'research'` to `Route`), `src/adapters/driving/web/shared/youtube-player.view.ts` (`youTubeOnDemand(videoId, title, onPlay?: () => void)`), `src/adapters/driving/web/learn/learn.view.ts` and `learn.controller.ts` (optional `onVideoPlayed?: (slug: string) => void`), `src/main.ts`, `src/adapters/driving/web/shared/app.styles.css`

**Interfaces:**
- Consumes: `ResearchService` (Task 4), adapters (Task 6), `currentQuery()`.
- Produces: `ResearchController implements Screen` with `constructor(research: ResearchService, preview: CameraPreview, terms: readonly GlossaryTerm[], glossaryUrl: string, createSessionGame: (onRoundPlayed: (round: PlayedRound, term: GlossaryTerm) => void) => SignChallengeService)`. Tasks 8 and 9 add the step screens to this controller.

- [ ] **Step 1: Write `research-text.data.ts`** with the hub, consent and stage copy below. Stage names: `pretest` "Teste inicial", `session1..3` "Sessão de jogo 1/2/3", `posttest` "Teste final", `retention` "Teste de memória".

Consent text (version `v1`, exact copy; the advisor reviews it before the study):

> **Pesquisa: aprendizagem de sinais de ciências em Libras com um jogo**
>
> Esta pesquisa faz parte de um Trabalho de Conclusão de Curso da UFABC. Ela verifica se as pessoas aprendem sinais de ciências em Libras jogando o Sinais da Ciência.
>
> **O que você vai fazer:** um teste inicial, três sessões de jogo em dias diferentes, um teste final com um questionário e, 7 dias depois, um teste curto. Cada etapa leva cerca de 10 a 15 minutos.
>
> **O que é registrado:** suas respostas nos testes, as estrelas que o jogo deu aos seus sinais, quais vídeos você assistiu e suas respostas ao questionário, ligados só ao código do seu link. Não registramos nome, e-mail, imagem da câmera nem o endereço do seu aparelho. A câmera é processada só no seu celular.
>
> **Sua participação é voluntária.** Você pode parar a qualquer momento. Para desistir e apagar seus dados, ou para tirar dúvidas, fale com o pesquisador que enviou este link e informe o seu código. Os dados serão apagados depois da defesa do TCC.

Checkboxes: "Li e concordo em participar", "Tenho 18 anos ou mais", "Eu já sei Libras". Buttons: "Continuar" and "Não quero participar".
Other copy: invalid link "Este link de pesquisa não é válido. Confira o endereço que você recebeu."; declined "Tudo bem. Nenhum dado foi registrado. Você pode jogar normalmente pela tela inicial."; ineligible "Obrigado pelo interesse! Esta pesquisa é só para pessoas com 18 anos ou mais que ainda não sabem Libras. Nenhum dado foi registrado."; waiting "A próxima etapa, {stage}, abre em {dd/mm} às {hh:mm}."; finished "Você concluiu todas as etapas. Muito obrigado!"; start button "Começar: {stage}"; learn link "Rever os sinais".

- [ ] **Step 2: Implement the views and the controller.** `mount` reads `currentQuery().get('p')`; `open` returning `null` shows the invalid-link screen. The hub renders one screen per `JourneyStatus.kind`. The learn list (`LearnView` with `onVideoPlayed` → `research.recordVideoPlayed`) appears in the hub only when `pretest` is complete. "Começar" calls `beginStage()` and walks `steps` in order; each step screen calls back the controller when done, and after the last step the controller calls `completeStage()` and re-renders the hub. Steps not built yet (Tasks 8 and 9) are skipped.
- [ ] **Step 3: Wire in `main.ts`**: one `LocalStorageJourneyStore`, one `HttpResearchLog`, and the `research` route factory building `new ResearchService(store, log, signCapture, SCIENCE_DECK, Math.random, Date.now, () => crypto.randomUUID())` and passing `createSessionGame = (observer) => new SignChallengeService(signCapture, haptics, SCIENCE_DECK, Math.random, observer)`. The home menu does not link to research mode.
- [ ] **Step 4: Verify** with `npm run build`, then `npm run dev` and open `https://localhost:5173/#/research?p=k7m2qxab`: consent shows; "Tenho 18 anos" unchecked → ineligible screen and no `POST` in the network panel; a fresh code with all eligible answers → hub with "Começar: Teste inicial" and one queued `consent_given` (the `POST` fails in dev with 404; the event stays in `localStorage`). `#/research?p=abc` → invalid-link screen.
- [ ] **Step 5: Commit** `feat(research): add the research route with consent and hub`.

---

### Task 8: Production and reception tests

**Files:**
- Create: `src/adapters/driving/web/research/production-test.view.ts`, `src/adapters/driving/web/research/reception-test.view.ts`
- Modify: `research.controller.ts`, `research-text.data.ts`, `app.styles.css`

**Interfaces:**
- Consumes: `productionTerms`, `scoreProduction`, `receptionTest`, `answerReception` (Task 4); `CameraPanelController`; `youTubeFrame`; `openMojiImage`.

- [ ] **Step 1: Production screen.** For each term: the card face (image and word, as in the challenge), "Faça este sinal" and a "Gravar sinal" button that connects the camera and runs `scoreProduction` inside `camera.runCapture`. After the capture it shows only "Sinal registrado" and "Próximo", never stars. If the camera fails to connect, the screen shows `TEXT.camera.unavailable` and a "Pular esta parte" button that ends the step with no production events.
- [ ] **Step 2: Reception screen.** For each question: the sign video (`youTubeFrame` of the term's first variation), "Qual é este sinal?" and 4 large buttons with image and word in `options` order. The response time is measured from when the question renders to the tap (`performance.now()`). The tap calls `answerReception` and shows the next question with no right/wrong feedback. Progress copy "Pergunta {n} de {total}".
- [ ] **Step 3: Route the `production` and `reception` steps** in the controller.
- [ ] **Step 4: Verify** with `npm run build` and the dev server: the pre-test with a fresh code walks 10 production cards, then 10 reception questions, then the hub shows "Começar: Sessão de jogo 1". The queue in `localStorage` has 10 `production_scored`, 10 `capture_performance`, 10 `reception_answered` and `session_started`/`session_ended` for `pretest`. Touch targets are at least 48 × 48 px.
- [ ] **Step 5: Commit** `feat(research): add production and reception tests`.

---

### Task 9: Play sessions and questionnaire

**Files:**
- Create: `src/adapters/driving/web/research/questionnaire.view.ts`, `src/adapters/driving/web/research/questionnaire-text.data.ts`
- Modify: `src/adapters/driving/web/sign-challenge/sign-challenge.controller.ts`, `sign-challenge.view.ts`, `research.controller.ts`, `research-text.data.ts`, `app.styles.css`

**Interfaces:**
- Consumes: `sessionDecks`, `recordCardAttempt`, `answerQuestionnaire` (Task 4); `isQuestionnaireComplete`, `QUESTIONNAIRE_ITEM_IDS`, `OPEN_TEXT_MAXIMUM_LENGTH` (Task 3).
- Produces: `export type MatchSeries = { playerName: string; decks: readonly (readonly string[])[]; onSeriesFinished(): void }` in `sign-challenge.controller.ts`, accepted as an optional third constructor parameter. `SignChallengeView.showFinished` gains an optional `action?: { label: string; run(): void }` that replaces "Jogar de novo".

- [ ] **Step 1: Match series in the challenge.** With a `MatchSeries`, setup hides the player-count choice and starts one player named `playerName` with `decks[matchIndex]` (`game.start([playerName], deck.length, deck)`). At the end of a match the finished screen shows "Próxima partida" while decks remain, then "Concluir sessão", which calls `onSeriesFinished`. Without a series, behavior is unchanged.
- [ ] **Step 2: Route the `play` step**: the controller builds `createSessionGame((round, term) => research.recordCardAttempt(round, term))` and mounts a `SignChallengeController` with `{ playerName: 'Você', decks: research.sessionDecks(), onSeriesFinished: <end step> }`.
- [ ] **Step 3: Write `questionnaire-text.data.ts`.** Scale labels 1 "Discordo totalmente" to 5 "Concordo totalmente". Exact item copy:
  - sus01 "Eu acho que gostaria de usar este jogo com frequência."
  - sus02 "Eu achei o jogo desnecessariamente complexo."
  - sus03 "Eu achei o jogo fácil de usar."
  - sus04 "Eu acho que precisaria da ajuda de uma pessoa com conhecimentos técnicos para usar o jogo."
  - sus05 "Eu achei que as várias funções do jogo estão bem integradas."
  - sus06 "Eu achei que o jogo tem muitas inconsistências."
  - sus07 "Eu imagino que a maioria das pessoas aprenderia a usar este jogo rapidamente."
  - sus08 "Eu achei o jogo muito complicado de usar."
  - sus09 "Eu me senti muito confiante usando o jogo."
  - sus10 "Eu precisei aprender muitas coisas antes de conseguir usar o jogo."
  - fun "Eu me diverti jogando."
  - playAgain "Eu jogaria de novo."
  - perceivedLearning "Eu sinto que aprendi os sinais."
  - fairStars "As estrelas que o jogo deu aos meus sinais pareceram justas."
  - helped "O que mais ajudou você a aprender?" (open, optional)
  - hindered "O que mais atrapalhou?" (open, optional)

  The SUS items adapt the word "sistema" to "jogo". Before the study, Alvaro checks them against the validated Brazilian Portuguese version he cites in the thesis and records the citation in decision 9.
- [ ] **Step 4: Questionnaire screen.** All items on one page, 5 radio buttons per agreement item, `textarea` with `maxlength` 1000 for the open items. "Enviar" stays disabled until `isQuestionnaireComplete`. It then calls `answerQuestionnaire` and ends the step.
- [ ] **Step 5: Verify** with `npm test`, `npm run build` and the dev server: the normal "Jogar aqui" flow is unchanged; in research mode, session 1 plays 5 + 5 cards with distinct terms and returns to the hub showing the 20-hour wait. To reach the post-test, edit `completedAt` in the stored journey (dev tools) to move time back; the post-test ends with the questionnaire, and the queue holds 14 or 16 `questionnaire_answered` events.
- [ ] **Step 6: Commit** `feat(research): play sessions and the final questionnaire`.

---

### Task 10: Researcher tooling and documentation

**Files:**
- Create: `scripts/generate-participant-codes.script.mjs`, `docs/guia-da-pesquisa.md`
- Modify: `package.json` (script `"participants": "node scripts/generate-participant-codes.script.mjs"`), `docs/decisoes/0010-coleta-de-dados-da-pesquisa.md`, `docs/limitacoes-conhecidas.md`, `README.md`, `CLAUDE.md`

**Interfaces:**
- Consumes: `generateParticipantCode` (Task 2), loaded with Vite's `runnerImport('/src/domain/research/participant-code.model.ts')`, because Node cannot resolve the extensionless imports of the domain.

- [ ] **Step 1: Write the script.** `npm run participants -- 20 https://<site>` prints a CSV `code,link` with 20 unique codes and links `<site>/#/research?p=<CODE>`, using `crypto.getRandomValues` as the random source.
- [ ] **Step 2: Run** `npm run participants -- 3 https://example.org` → 3 lines plus header, codes of 8 characters from the alphabet.
- [ ] **Step 3: Write `docs/guia-da-pesquisa.md`** in pt-BR: create the D1 database, apply migrations and set the token (the commands from Task 5 Step 5); generate codes and keep the private spreadsheet; send links and reminders; export with `curl -H "Authorization: Bearer $TOKEN" https://<site>/api/research/export -o eventos.csv`; delete a participant with `npx wrangler d1 execute science-signs-research --remote --command "DELETE FROM research_events WHERE participant_code = 'CODIGO'"`; wipe everything after the defense; analysis notes: use only codes in the spreadsheet and only attempts that have `session_ended`, the SUS score formula (odd items minus 1, 5 minus even items, sum times 2.5), and the Wilcoxon comparisons of decision 9.
- [ ] **Step 4: Update decision 10**: link format `#/research?p=CODE` with 8 characters; `consent_given` carries only the terms version because ineligible people send nothing; `learn_video_played` counts plays in the hub only (videos in the game reveal loop automatically and are not counted); events are idempotent by `id`; 400 batches are discarded. Add to the limitations: response time includes the video load time; production is missing when the camera is unavailable; the same code on two devices creates two separate journeys; free play from the home screen between sessions is not controlled.
- [ ] **Step 5: Update README and CLAUDE.md** with `npm run participants` and a link to the guide.
- [ ] **Step 6: Run** `npm test && npm run build` → PASS.
- [ ] **Step 7: Commit** `docs: add the research guide and participant code generator`.
