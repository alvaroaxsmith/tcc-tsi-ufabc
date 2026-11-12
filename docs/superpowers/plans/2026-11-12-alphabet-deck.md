# Alphabet Deck Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the manual alphabet (A to Z) as the beginner deck and the game's default, with one rule per letter, the letter's clip from Kate Kumada's "Alfabeto em Libras" video, and a big letter on the card.

**Architecture:** Letters are ordinary `GlossaryTerm`s whose handshape ids point at a new letter handshape table (ids 1001 to 1026), so the evaluator, stars and correctness rule stay the same. A handshape may now require its thumb (`thumbRequired`), as it may already require its palm. A variation may carry a `clip` (seconds inside the video), and a term may carry a `glyph` that the card shows instead of an OpenMoji symbol. The YouTube clip player gains a playback rate, and letters play at half speed.

**Tech Stack:** TypeScript, Vite, Vitest.

**Spec:** [docs/decisoes/0014-alfabeto-e-orientacao-da-palma.md](../../decisoes/0014-alfabeto-e-orientacao-da-palma.md), sections "Fonte", "Todas as letras", "Cartas e aprendizado" and "Revisão por um fluente", with the source change below. Rules: `.claude/skills/sign-recognition-precision/SKILL.md`.

**Source change (decided by the author on 12/11/2026):** frame-by-frame inspection showed that the e-book video `wlHuUHSsYkE` is a signer explaining the manual alphabet in continuous Libras, with no letter that can be cut out. The deck uses "Alfabeto em Libras" (`mejVfgdIN0M`, 26 s, Kate Kumada's channel), which shows A to Z one by one, played at half speed. The video has no Ç, so the deck has 26 letters.

## Global Constraints

- Deck id `alphabet`, level `beginner`, pt-BR name "Alfabeto". Catalog order: alphabet, then science. `DEFAULT_SETTINGS.activeDeckIds` becomes `['alphabet']`. Research keeps `SCIENCE_DECK` untouched.
- Letter terms: slug `letra-a` … `letra-z`, word `Letra A`, glyph `A`, one variation: `youTubeId: 'mejVfgdIN0M'`, `source: 'Kate Kumada'`, `dominantHandshapes: [1000 + position]` (A = 1001, Z = 1026), `baseHandshapes: []`, `locationIds: [1]` (neutral space), `movementIds` from the table, `clip` from the table.
- `thumbRequired: true` on a descriptor makes a different thumb give `handshapeScore` 0, like a wrong palm. Science descriptors never set it. The thumb stays tolerant for every other descriptor.
- Letter clips play at `LETTER_CLIP_PLAYBACK_RATE = 0.5`.
- Every letter is "não revisada" until a person fluent in Libras reviews it. The decks screen and the alphabet tab in "Aprender os sinais" show: "As regras das letras ainda não foram revisadas por uma pessoa fluente em Libras."
- Clip windows and rules come from the frames of `mejVfgdIN0M`, read by the agent. They are interpretation, not ground truth.

### Letter table

Fingers in order index, middle, ring, pinky: `e` extended, `c` closed, `u` curved. Thumb `*` means `thumbRequired`. Palm `—` means no palm requirement. Movement ids: 17 still, 1 linear, 3 semicircular, 10 wrist twist, 13 two-way, 15 repeated.

| Letter | Fingers | Thumb | Spread | Palm | Movement ids | Clip (s) | Description (pt-BR) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | c c c c | alongside* | any | front | 17 | 0.95–1.55 | Mão fechada, polegar ao lado do indicador |
| B | e e e e | across* | together | front | 17 | 1.85–2.45 | Quatro dedos estendidos juntos, polegar dobrado na palma |
| C | u u u u | extended* | together | side | 17 | 2.70–4.05 | Dedos e polegar curvados, formando um C |
| D | e u u u | touching* | any | — | 17 | 4.25–5.25 | Indicador para cima, outros dedos tocando o polegar |
| E | u u u u | across* | together | front | 17 | 5.45–6.15 | Dedos dobrados sobre o polegar |
| F | u e e e | touching* | any | side | 17 | 6.35–6.95 | Indicador curvado tocando o polegar, outros estendidos, palma para o lado |
| G | e c c c | extended | any | — | 17 | 7.10–7.65 | Indicador para cima, polegar aberto |
| H | e e c c | any | together | — | 10 | 7.75–8.50 | Indicador e médio estendidos, girando o punho |
| I | c c c e | across* | any | — | 17 | 8.75–9.50 | Só o mínimo levantado |
| J | c c c e | across* | any | — | 1, 3 | 9.70–10.40 | Mínimo levantado, desenhando um J |
| K | e e c c | any | together | — | 1 | 10.75–11.25 | Indicador e médio estendidos, subindo |
| L | e c c c | extended | any | front | 17 | 11.40–12.25 | Indicador para cima e polegar aberto, formando um L |
| M | e e e c | any | together | back | 17 | 12.70–13.20 | Três dedos apontando para baixo |
| N | e e c c | any | together | back | 17 | 13.30–13.90 | Dois dedos apontando para baixo |
| O | u u u u | touching* | together | side | 17 | 14.15–14.85 | Dedos curvados tocando o polegar, formando um O |
| P | e e c c | any | any | down | 17 | 14.95–15.80 | Indicador e médio estendidos, palma para baixo |
| Q | e c c c | any | any | back | 17 | 16.20–17.05 | Indicador apontando para baixo |
| R | e e c c | any | together | front | 17 | 17.35–17.95 | Indicador e médio cruzados |
| S | c c c c | across* | any | front | 17 | 18.05–18.85 | Mão fechada, polegar na frente dos dedos |
| T | u e e e | touching* | any | front | 17 | 18.95–19.95 | Indicador curvado tocando o polegar, outros estendidos, palma para a frente |
| U | e e c c | any | together | front | 17 | 20.20–20.70 | Indicador e médio estendidos juntos |
| V | e e c c | any | apart | front | 17 | 20.85–21.75 | Indicador e médio estendidos em V |
| W | e e e c | any | apart | front | 17 | 21.90–22.45 | Indicador, médio e anelar estendidos e separados |
| X | u c c c | any | any | — | 10, 15 | 22.55–23.35 | Indicador curvado como um gancho, com movimento |
| Y | c c c e | extended* | any | — | 17 | 23.75–24.40 | Polegar e mínimo estendidos |
| Z | e c c c | across* | any | — | 13, 15 | 24.55–25.40 | Indicador desenhando um Z |

## Review Focus

1. **A letter the recognizer cannot tell from another** (G and L, U and R, H and K) → the game accepts either; this must be listed, not hidden. The confusion spec in Task 2 pins the exact set and the docs list it.
2. **A letter whose only difference is movement** (I and J) → an I made for J still scores handshape and location, so it counts as correct with 2 stars; the 3rd star needs the movement. Spec in Task 2 states it.
3. **A player whose saved settings name only `science`** → keeps science; only new players start on the alphabet. Covered by the existing `parseGameSettings` specs; Task 2 updates the default spec.
4. **A thumb flicking between two classes for a frame** → the handshape hold already decays instead of resetting, so one bad frame does not drop a held letter. Spec in Task 1.
5. **Clip windows shorter than a second** → at half speed each loop lasts about 1 to 3 s; the reveal and the alphabet tab show the clip, never the whole video. Checked in the browser in Task 3.

---

### Task 1: Letter handshapes and the required thumb

**Files:** modify `src/domain/recognition/handshape.model.ts` (`thumbRequired?: boolean`), `src/domain/recognition/handshape-catalog.data.ts` (`findHandshape` also searches the letters); create `src/domain/recognition/alphabet-handshapes.data.ts`; tests `tests/domain/handshape.model.spec.ts`, `tests/domain/sign-evaluator.service.spec.ts`.

**Produces:** `ALPHABET_HANDSHAPES: readonly HandshapeDescriptor[]` (26 descriptors from the letter table, ids 1001–1026); `findHandshape(id)` returns science or letter descriptors.

- [ ] **Step 1: Specs.** `rejects a required thumb in the wrong position` (A's descriptor with a fist whose thumb is `across` → score 0); `keeps a wrong thumb tolerant when the rule does not require it` (catalog 39 with thumb `across` → score above 0); `finds letter handshapes by id` (`findHandshape(1001)?.description` is A's); `keeps a held letter through one frame with the wrong thumb` (evaluator: A held 600 ms with one frame of thumb `across` in the middle → `handshape: true` on Normal).
- [ ] **Step 2: Run** `npx vitest run tests/domain` → the new specs FAIL.
- [ ] **Step 3: Implement.** In `handshapeScore`, a required thumb that differs returns 0 before the finger check. No science descriptor changes.
- [ ] **Step 4: Run** `npm test` → PASS, all existing specs included.
- [ ] **Step 5: Commit** `feat(recognition): describe the manual alphabet handshapes`.

### Task 2: The alphabet deck

**Files:** modify `src/domain/glossary/glossary-term.model.ts` (`SignVariation.clip?: VideoClip`, `GlossaryTerm.glyph?: string`, `openMojiCode?: string`, `export type VideoClip = { startSeconds: number; endSeconds: number }`); create `src/domain/glossary/alphabet-deck.data.ts` (`ALPHABET_DECK`, `ALPHABET_SOURCE_URL = 'https://www.youtube.com/watch?v=mejVfgdIN0M'`); modify `src/domain/decks/deck-catalog.data.ts`, `src/domain/decks/game-settings.model.ts`; create `tests/support/letter-sign.fixture.ts`; tests `tests/domain/alphabet-deck.spec.ts`, `tests/domain/game-settings.model.spec.ts`.

**Consumes:** `ALPHABET_HANDSHAPES`, `findHandshape` (Task 1).

**Produces:** `DECKS = [{ id: 'alphabet', level: 'beginner', terms: ALPHABET_DECK }, { id: 'science', … }]`; `DEFAULT_SETTINGS = { activeDeckIds: ['alphabet'], difficulty: 'easy' }`; fixture `letterHand(descriptor, overrides?)` (label `Left`; palm `front` none, `back` yaw 180°, `side` yaw 90°, `up` pitch −90°, `down` pitch 90°; no palm → front) and `letterSign(letter: string, overrides?)` (30 frames at 66 ms, face `FACE`, wrist at (0.5, 0.65), size `HAND_SIZE`; still letters hold position; movement letters follow: 10 → `rotationRadians` sweeping 0 to 70°, 1 or 3 → `linePath` 0.15 down, 13 or 15 → `backAndForthPath` amplitude 0.08, 2 cycles).

- [ ] **Step 1: Specs** in `alphabet-deck.spec.ts`:
  - `has the 26 letters in order with unique slugs`, each with glyph, clip inside 0–26.3 s with start < end, and one letter handshape id.
  - `accepts every letter made as the rule describes` (loop: `letterSign(letter)` → 3 stars, `correct` on Normal).
  - `tells letters apart except for the known confusions` (loop over ordered pairs: the hand of letter X evaluated against letter Y's term with `handshape: true` only when `[X, Y]` is in `KNOWN_CONFUSIONS`). Fill `KNOWN_CONFUSIONS` by running the loop once, print the accepted pairs, and keep only pairs the letter table explains (same fingers, spread and thumb, palm absent on one side, or movement-only differences). Any other pair is a descriptor error to fix, not to list.
  - Near misses, per the skill: `rejects half-bent fingers for every letter with extended fingers` (loop); `rejects a letter that only flashes by` (A for 200 ms, hand moving); `does not grant the neutral space without a face` (A, `face: null` → location false); `rejects A made with the thumb across, which is S`; `rejects W made with the palm toward the signer, which is M`; `gives J only two stars when the little finger does not move` (I's still sign against J: correct, 2 stars, movement false).
  - In `game-settings.model.spec.ts`: default becomes `['alphabet']`.
- [ ] **Step 2: Run** `npx vitest run tests/domain` → FAIL.
- [ ] **Step 3: Implement** the data from the letter table and the catalog changes.
- [ ] **Step 4: Run** `npm test && npm run build` → PASS. A rule changed to make a spec pass gets a `Ruling:` line saying which letter and why it still matches the video.
- [ ] **Step 5: Commit** `feat(decks): add the manual alphabet as the beginner deck`.

### Task 3: Cards, clips and the alphabet tab

**Files:** rename `src/adapters/driving/web/shared/science-card.view.ts` to `playing-card.view.ts` (`playingCard(term, className?)`: glyph in `.playing-card-glyph` when present, else the OpenMoji symbol); create `src/adapters/driving/web/shared/term-symbol.view.ts` (`termSymbol(term, className)`) used by the learn title and the reception options; modify `youtube-clip.view.ts` (`ClipWindow` gains `playbackRate?: number`, applied with `setPlaybackRate` on ready and after every restart; `youTubeClipOnDemand(videoId, span, title)`: a button "▶ Ver o sinal" that mounts the clip); `sign-challenge.view.ts` (reveal shows `youTubeClip` at `LETTER_CLIP_PLAYBACK_RATE` when the variation has a clip, else today's frame); `learn.view.ts` (clip on demand for variations with a clip; review note on the alphabet tab); `decks.view.ts` (review note under the alphabet switch); `deck-text.data.ts` (`alphabet: 'Alfabeto'`, `DECK_NOTES.alphabet`); `pt-br-text.data.ts`; `app.styles.css`; `src/main.ts` (learn credits list both sources).

- [ ] **Step 1: Implement.** `LETTER_CLIP_PLAYBACK_RATE = 0.5` lives in `youtube-clip.view.ts`. Science cards and science reveals look exactly as before.
- [ ] **Step 2: Verify** `npm test && npm run build`; HTTP dev server at phone size: a fresh browser starts with "Alfabeto · Fácil" in the challenge setup; a local match shows letter cards with the big letter; the reveal plays only the letter's clip, slowly, in a loop; "Aprender os sinais" has the Alfabeto tab first, with the review note and one "Ver o sinal" per letter; the Lab lists letters; science cards are unchanged.
- [ ] **Step 3: Commit** `feat(decks): show letter cards and slow letter clips`.

### Task 4: Docs

- [ ] Decision 14: source changed to `mejVfgdIN0M` and why (with the frame inspection), half speed, no Ç, the letter table summary, `thumbRequired` for letters, the known confusions from Task 2, movement-only differences give 2 stars, the hold already requires the palm over several frames (the recommendation is met by `handshapeHoldMs` with decay), rules not reviewed. Decision 12: alphabet implemented, default deck switched. `docs/limitacoes-conhecidas.md`: confusable letters, Ç absent, rules unreviewed, thumb classification untested with real hands, authorization should cover the new video. README and `CLAUDE.md`: the alphabet deck and its source. Commit `docs: record the alphabet deck as implemented`.
