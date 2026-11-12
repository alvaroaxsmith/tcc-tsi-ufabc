# Decks And Difficulty Levels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let players switch decks on and off and choose an Easy or Normal level, with the choice saved on the device, used by the local and online games and the lab, and never by research mode.

**Architecture:** Decks are data in the domain (`src/domain/decks`). The recognition thresholds become a `RecognitionProfile` passed to `evaluateSign`, with `NORMAL_PROFILE` as the default, so research and existing callers keep today's behavior. A `GameSettingsService` reads and writes the settings through a new `SettingsStore` port. The online host sends the dealt cards and the difficulty in the match state, and guests evaluate with that difficulty.

**Tech Stack:** TypeScript, Vite, Vitest.

**Spec:** [docs/decisoes/0012-baralhos-e-niveis.md](../../decisoes/0012-baralhos-e-niveis.md). Rules: [docs/specs/engineering-rules.md](../../specs/engineering-rules.md) and `.claude/skills/sign-recognition-precision/SKILL.md` for the recognition change.

## Global Constraints

- Deck ids: `science` now. `alphabet` arrives with decision 14; until then the default active decks are `['science']`. The default switches to `['alphabet']` in the alphabet plan.
- Deck levels: `beginner` (pt-BR "Iniciante") and `intermediate` ("Intermediário"). Science is `intermediate`.
- Difficulty: `easy` ("Fácil", default, hint "Indicado para iniciantes") and `normal` ("Normal").
- `EASY_PROFILE = { handshapeMatchThreshold: 0.75, handshapeHoldMs: 250 }`; `NORMAL_PROFILE = { handshapeMatchThreshold: 0.85, handshapeHoldMs: 450 }`. The handshape stays mandatory for a correct sign at both levels.
- At least one deck is always active.
- Research mode keeps `SCIENCE_DECK` and `NORMAL_PROFILE`, with no settings involved.
- Settings live in localStorage under `science-signs.settings`; unreadable or invalid values fall back to the defaults.

## Review Focus

1. **Settings saved with a deck id that no longer exists** → that id is dropped; if nothing valid remains, the defaults apply. Test in Task 2.
2. **Turning off the last active deck** → refused; the deck stays on. Test in Task 2.
3. **An online guest receives a state with an unknown or missing difficulty** → the message is rejected, as today for malformed states. Test in Task 4.
4. **Research capture after this change** → still evaluated with `NORMAL_PROFILE`. Test in Task 3.
5. **Easy profile accepting a near miss that Normal rejects** → asserted explicitly, so the difference is intentional. Test in Task 1.

---

### Task 1: Recognition profile

**Files:** create `src/domain/recognition/recognition-profile.model.ts`; modify `src/domain/recognition/handshape.model.ts`, `src/domain/recognition/sign-evaluator.service.ts`, `src/adapters/driving/web/recognition-lab/recognition-lab.view.ts`; tests `tests/domain/recognition-profile.model.spec.ts`, `tests/domain/sign-evaluator.service.spec.ts`.

**Produces:**

```ts
export type Difficulty = 'easy' | 'normal';
export type RecognitionProfile = { handshapeMatchThreshold: number; handshapeHoldMs: number };
export const EASY_PROFILE: RecognitionProfile;
export const NORMAL_PROFILE: RecognitionProfile;
export const profileFor = (difficulty: Difficulty): RecognitionProfile;
export function evaluateSign(frames: readonly PlayerFrame[], term: GlossaryTerm, profile?: RecognitionProfile): SignEvaluation; // default NORMAL_PROFILE
```

`HANDSHAPE_MATCH_THRESHOLD` and `HANDSHAPE_HOLD_MS` are replaced by the profile; `matchesHandshape(pose, descriptor, threshold = NORMAL_PROFILE.handshapeMatchThreshold)`. The lab view reads the hold time from `NORMAL_PROFILE` until the lab plan.

- [ ] **Step 1: Specs.** `profileFor('easy')` is `EASY_PROFILE`; existing evaluator specs keep passing with no profile; new: `accepts on Easy a handshape held for 300 ms that Normal refuses` (synthetic solar-system sign held 300 ms: Easy `handshape: true`, Normal `false`); `accepts on Easy a handshape at 80% similarity that Normal refuses`; `still requires the handshape on Easy` (right location and movement, wrong hand → `correct: false`).
- [ ] **Step 2: Run** `npx vitest run tests/domain` → new specs FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(recognition): evaluate signs with an easy or normal profile`.

### Task 2: Decks and settings

**Files:** create `src/domain/decks/deck.model.ts`, `src/domain/decks/deck-catalog.data.ts`, `src/domain/decks/game-settings.model.ts`, `src/application/ports/settings-store.port.ts`, `src/application/services/game-settings.service.ts`, `tests/support/settings-store.fake.ts`; tests `tests/domain/game-settings.model.spec.ts`, `tests/application/game-settings.service.spec.ts`.

**Produces:**

```ts
export type DeckLevel = 'beginner' | 'intermediate';
export type Deck = { id: string; level: DeckLevel; terms: readonly GlossaryTerm[] };
export const DECKS: readonly Deck[]; // [{ id: 'science', level: 'intermediate', terms: SCIENCE_DECK }]
export const ALL_TERMS: readonly GlossaryTerm[];
export type GameSettings = { activeDeckIds: string[]; difficulty: Difficulty };
export const DEFAULT_SETTINGS: GameSettings; // { activeDeckIds: ['science'], difficulty: 'easy' }
export function toggleDeck(settings: GameSettings, deckId: string, decks: readonly Deck[]): GameSettings;
export function activeTerms(settings: GameSettings, decks: readonly Deck[]): GlossaryTerm[];
export function parseGameSettings(value: unknown, decks: readonly Deck[]): GameSettings;
export interface SettingsStore { load(): unknown; save(settings: GameSettings): void }
export class GameSettingsService {
  constructor(store: SettingsStore, decks: readonly Deck[]);
  get settings(): GameSettings;
  toggleDeck(deckId: string): GameSettings;
  setDifficulty(difficulty: Difficulty): GameSettings;
  activeTerms(): GlossaryTerm[];
  profile(): RecognitionProfile;
}
```

- [ ] **Step 1: Specs.** `toggleDeck` turns a deck on and off; `keeps the last active deck on`; ignores unknown ids; `parseGameSettings` drops unknown deck ids, falls back to defaults for `null`, `{}`, an empty deck list and an unknown difficulty; `activeTerms` returns the terms of active decks in catalog order. Service: loads from the store, saves on every change, `profile()` follows the difficulty.
- [ ] **Step 2: Run** `npx vitest run tests/domain tests/application` → FAIL.
- [ ] **Step 3: Implement.** Slugs are unique across decks; `ALL_TERMS` is the concatenation of every deck's terms.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(decks): model decks and saved game settings`.

### Task 3: Games use the settings

**Files:** modify `src/application/services/sign-challenge.service.ts`, `src/application/services/recognition-lab.service.ts`, `src/application/services/research.service.ts` (no behavior change, spec only); tests in `tests/application/`.

**Produces:** `SignChallengeService.start(playerNames, deckSize, cardSlugs, profile = NORMAL_PROFILE)` stores the profile and `playRound` evaluates with it; `RecognitionLabService.analyze(term, profile, onProgress?)`. Services keep `ALL_TERMS` (or the research deck) as their term lookup.

- [ ] **Step 1: Specs.** `scores a round with the profile chosen at the start` (a 300 ms hold scores the hand on Easy, not on Normal); lab `analyzes with the given profile`; research `keeps evaluating with the normal profile` (the 300 ms hold does not score the hand).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(decks): play and analyze with the chosen difficulty`.

### Task 4: Online match carries the difficulty

**Files:** modify `src/domain/online/online-match.model.ts`, `src/domain/online/room-message.model.ts`, `src/application/services/online-room.service.ts`; tests in `tests/domain/` and `tests/application/online-room.service.spec.ts`.

**Produces:** `OnlineMatch` gains `difficulty: Difficulty` (set in `createMatch` to `'normal'`); `startMatch(match, cardSlugs, deckSize, difficulty, random)`; `OnlineRoomService.startGame(deckSize, cardSlugs, difficulty)`; guests evaluate with `profileFor(match.difficulty)`; `isMatch` requires a valid difficulty.

- [ ] **Step 1: Specs.** `starts the match with the host's cards and difficulty`; `a guest scores with the host's difficulty`; `rejects a state without a valid difficulty`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `feat(online): share the host's decks and difficulty with guests`.

### Task 5: Screens

**Files:** create `src/adapters/driving/web/decks/decks.controller.ts`, `decks.view.ts`, `deck-text.data.ts`; create `src/adapters/driven/browser/local-storage-settings-store.adapter.ts`; modify `app.router.ts` (route `decks`), `home.view.ts`, `pt-br-text.data.ts`, `learn.controller.ts`/`learn.view.ts` (one tab per deck), `sign-challenge.controller.ts`/`.view.ts`, `online-room.controller.ts`/`online-lobby.view.ts`, `recognition-lab.controller.ts`, `app.styles.css`, `src/main.ts`.

- [ ] **Step 1: Text** (`deck-text.data.ts`): deck names `science` "Ciências"; levels "Iniciante", "Intermediário"; screen title "Baralhos e nível"; intro "Escolha quais baralhos entram na partida e o nível de exigência."; difficulty "Fácil" with "Indicado para iniciantes" and "Normal" with "Exige o sinal mais preciso"; last-deck note "Pelo menos um baralho precisa ficar ligado."; summary "{decks} · {nível}" and link "Mudar".
- [ ] **Step 2: Decks screen**: one switch per deck (name, level, number of cards) and two radio buttons for the level; the last active switch is disabled. Home menu gains "Baralhos e nível".
- [ ] **Step 3: Use the settings.** The challenge setup shows the summary with a link to `#/decks` and starts with `activeTerms()` slugs and `profile()`; deck size is `min(DEFAULT_DECK_SIZE, active terms)`. The online lobby shows the summary to the host, and `startGame` sends the host's slugs and difficulty. The lab lists `ALL_TERMS` and analyzes with `profile()`. "Aprender os sinais" shows one tab per deck. Research is not wired to settings.
- [ ] **Step 4: Verify** `npm test && npm run build`; HTTP dev server: switching difficulty and decks persists after reload; the last deck cannot be turned off; a local match starts with the summary shown; an online room created in two tabs uses the host's level; the research flow is unchanged.
- [ ] **Step 5: Commit** `feat(decks): choose decks and level on a settings screen`.

### Task 6: Docs

- [ ] Decision 12 status becomes implemented (alphabet pending decision 14); README lists the "Baralhos e nível" screen; limitations note that the Easy values are untested with real people. Run `npm test && npm run build`; commit `docs: record decks and levels as implemented`.
