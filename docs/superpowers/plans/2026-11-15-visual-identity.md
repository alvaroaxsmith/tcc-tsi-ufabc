# Visual Identity And Accessible UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every OpenMoji drawing with original flat SVG drawings and a fan-of-cards logo, make every screen meet the agreed accessibility rules, and add the seven agreed animations, with no new dependency.

**Architecture:** Drawings are data (`Drawing` trees of SVG shapes whose colors are CSS variables) in the web adapter, rendered by one `svgDrawing` function with `createElementNS`. Node-side specs check the data (every science term has an illustration, drawings only use declared tokens) and the color contrast of the tokens declared in `app.styles.css`. Animations are CSS keyframes on classes the views already set, with the existing global reduced-motion rule as the fallback.

**Tech Stack:** TypeScript, Vite, Vitest, inline SVG, CSS.

**Spec:** [docs/superpowers/specs/2026-11-15-visual-identity-design.md](../specs/2026-11-15-visual-identity-design.md). Mockups: `docs/superpowers/specs/2026-11-15-visual-identity-mockups/visual-style.html` (option B), `logo.html` (option 3), `animations.html`.

## Global Constraints

- No new dependency in `package.json`. Atkinson Hyperlegible stays.
- Style "B · Formas chapadas": filled flat shapes, no outlines, two or three tones, rounded corners.
- Contrast: text ≥ 4.5:1; meaningful graphics, state borders and the focus ring ≥ 3:1. Decorative fills and the logo's side cards and dot are exempt.
- Tokens that fail today are darkened keeping their hue: `--success`, `--danger` (on `--danger-soft`), `--player-1`, `--player-6`; any other failing pair the spec finds. The focus ring stops using `--sun`.
- Every icon sits next to a word; decorative drawings get `aria-hidden="true"`; the logo gets `role="img"` and `aria-label="Sinais da Ciência"`.
- Touch targets ≥ 48 × 48 px.
- Animations < 500 ms except the countdown ring; nothing flashes more than 3 times per second; the resting state of every animated element is its final state, so the existing `@media (prefers-reduced-motion: reduce)` rule (animation and transition `none`) leaves a correct screen.
- Research screens get the new look but no new information.
- pt-BR copy added by this plan: switch states "Ligado" / "Desligado".

## Review Focus

1. **Lab practice updates every 250 ms** → the chip bounce and the "Acertou!" celebration play once when the state changes, not on every update. Task 4 keeps the chip and banner elements and only toggles classes; browser check in Task 4.
2. **Reduced motion on** → card face, stars, verdict, logo and menu are visible and correct with no animation. Browser check with emulated `prefers-reduced-motion: reduce` in Task 7.
3. **Phone text size at 130%** → no horizontal scroll and no clipped button text at 360 px wide. Browser check in Task 7.
4. **A term without an illustration** (a future deck) → shows a neutral card drawing, never a broken image. Spec in Task 3.
5. **Online room with players 2 and 7** → their new darker colors still read as distinct and pass contrast. Covered by the contrast pairs in Task 1.

---

### Task 1: Accessible color tokens, focus and text size

**Files:** create `src/adapters/driving/web/shared/color-contrast.util.ts`, `src/adapters/driving/web/shared/contrast-pairs.data.ts`; modify `src/adapters/driving/web/shared/app.styles.css`; tests `tests/adapters/color-contrast.util.spec.ts`, `tests/adapters/contrast-pairs.data.spec.ts`.

**Produces:** `contrastRatio(foregroundHex: string, backgroundHex: string): number` (WCAG relative luminance); `CONTRAST_PAIRS: readonly { foreground: string; background: string; minimum: 3 | 4.5; use: string }[]`, token names without `--`.

- [ ] **Step 1: Specs.** `color-contrast.util.spec.ts`: black on white is 21, white on white is 1, `#5b3df5` on `#ffffff` rounds to 5.6 (one decimal). `contrast-pairs.data.spec.ts`: reads `app.styles.css` with `fs`, collects `--name: #hex` from `:root`, and for each pair asserts both tokens exist and `contrastRatio ≥ minimum`. The pair list covers at least: ink, ink-soft and primary text on paper and surface; white on primary, success, danger and each `player-0..7`; success on paper and on success-soft; danger on danger-soft; each player color on surface as text or border (4.5); the focus ring token on paper and surface (3).
- [ ] **Step 2: Run** `npx vitest run tests/adapters` → FAIL (missing module, then failing pairs).
- [ ] **Step 3: Implement.** Darken failing tokens keeping hue until the spec passes. Add `--focus-ring` (ink or primary) and change `:focus-visible` to `outline: 3px solid var(--focus-ring); outline-offset: 2px; box-shadow: 0 0 0 5px var(--paper)`. Keep the playing card's yellow border but give the card edge a 3:1 outline or shadow. Change `html, body { font-size: 18px }` to `font-size: 112.5%` on `html` and make other fixed `px` font sizes `rem`. Add `@media (prefers-contrast: more)` darkening `--ink-soft` and `--line`.
- [ ] **Step 4: Run** `npm test && npm run build` → PASS; dev server at 390 px: Tab through the home menu shows a dark ring on every link. Commit `style: meet contrast, focus and text size rules`.

### Task 2: SVG renderer, logo, UI icons and the home screen

**Files:** create `src/adapters/driving/web/shared/svg-drawing.view.ts`, `src/adapters/driving/web/shared/ui-icons.data.ts`, `src/adapters/driving/web/shared/logo.data.ts`, `public/logo.svg`; modify `home.view.ts`, `screen-header.view.ts`, `sign-challenge.view.ts` (trophy, streak flame), `index.html` (favicon `./logo.svg`), `app.styles.css`; create `tests/support/style-tokens.fixture.ts` (`declaredTokens(): Map<string, string>` read from `app.styles.css`, shared with Task 1's spec); tests `tests/adapters/ui-icons.data.spec.ts`, `tests/adapters/logo.data.spec.ts`.

**Produces:**

```ts
export type SvgNode = { tag: 'g' | 'path' | 'rect' | 'circle' | 'ellipse'; attributes: Record<string, string | number>; children?: readonly SvgNode[] };
export type Drawing = { viewBox: string; nodes: readonly SvgNode[] };
export function svgDrawing(drawing: Drawing, className: string, label?: string): SVGSVGElement;
export const UI_ICONS: Readonly<Record<UiIcon, Drawing>>;
export type UiIcon = 'online' | 'play' | 'learn' | 'lab' | 'decks' | 'trophy' | 'flame' | 'cameraOff' | 'check' | 'cross' | 'back';
export const LOGO: Drawing;
```

`svgDrawing` writes `fill` and `stroke` into the `style` attribute so `var(--token)` works; with `label` it sets `role="img"` and `aria-label`, without it `aria-hidden="true"` and `focusable="false"`. The logo's three cards carry classes `logo-card-left`, `logo-card-right`, `logo-card-front`.

- [ ] **Step 1: Specs**: `every UI icon uses only declared color tokens` and `the logo uses only declared color tokens` (walk all nodes; each `fill`/`stroke` is `none`, `currentColor` or `var(--name)` with `--name` declared in `app.styles.css`); `the logo has the three named cards`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** drawings per spec table (two phones linked, card with star, open book, flask with bubbles, card stack with slider, trophy, flame, camera with slash, check, cross, back arrow) and the fan logo (teal left, sun right, primary front with white open hand, pink dot; the hand is not a deck handshape). Home: logo with `label` "Sinais da Ciência", menu icons from `UI_ICONS`. Header back link uses the `back` icon, keeping its `aria-label`. `public/logo.svg` is a static copy of the logo with literal colors. Animations 1 and 6: side cards rotate out from behind the front card once (~400 ms) on `.home-logo`; `.home-menu .menu-link` slide in with 70 ms stagger; `button:active, .menu-link:active` scale 0.96.
- [ ] **Step 4: Run** `npm test && npm run build` → PASS; dev server at 390 px: home shows the fan logo opening, menu icons and labels; tab icon is the logo. Commit `feat(ui): draw the logo and interface icons`.

### Task 3: Science illustrations and the end of OpenMoji

**Files:** create `src/adapters/driving/web/shared/science-illustrations.data.ts`; modify `term-symbol.view.ts`, `src/domain/glossary/glossary-term.model.ts` (drop `openMojiCode`), `src/domain/glossary/science-deck.data.ts` (drop the field), `scripts/fetch-glossary-deck.script.mjs` (drop the codes); delete `public/openmoji/`, `src/adapters/driving/web/shared/openmoji.view.ts`; modify `docs/third-party-licenses.md`, `docs/specs/engineering-rules.md`; test `tests/adapters/science-illustrations.data.spec.ts`.

**Consumes:** `Drawing`, `svgDrawing` (Task 2). **Produces:** `SCIENCE_ILLUSTRATIONS: Readonly<Record<string, Drawing>>` keyed by slug; `NEUTRAL_CARD: Drawing`; `termSymbol(term, className)` → glyph span, else the slug's illustration, else `NEUTRAL_CARD`.

- [ ] **Step 1: Specs** in `science-illustrations.data.spec.ts`: `has an illustration for every science term` (keys equal `SCIENCE_DECK` slugs); `science illustrations use only declared color tokens`; `falls back to the neutral card for a term without an illustration` (pure helper `illustrationFor(slug): Drawing` returns `NEUTRAL_CARD` for `'unknown'`).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** the ten illustrations (célula, sistema solar, coração, calor, folha, corpo humano, floresta tropical, fotossíntese, vertebrado, molécula) in style B; remove OpenMoji from code, data, script, files and docs (licenses row and attribution, naming rule). `grep -ri openmoji src public index.html scripts docs/specs docs/third-party-licenses.md` returns nothing.
- [ ] **Step 4: Run** `npm test && npm run build` → PASS; dev server: Aprender os sinais › Ciências shows the ten illustrations. Commit `feat(ui): draw the science illustrations and drop OpenMoji`.

### Task 4: Card flip, stars, celebration and live chips

**Files:** `playing-card.view.ts` (card with back face using the logo motif and front face), `sign-challenge.view.ts` (flip, star row, verdict with ✓/✗ icon and celebration pieces), `recognition-lab.view.ts` (keep three chip elements and the banner; toggle `is-ok` and `hidden` only when the value changes), `app.styles.css`.

**Consumes:** `UI_ICONS.check`, `UI_ICONS.cross`, `LOGO` (Task 2).

- [ ] **Step 1: Implement** animations 2, 3, 4, 7 per the spec table: 3D flip ~450 ms replacing `flip-in`; stars fill in sequence 150 ms apart (delay from a `--star-index` style variable); a correct verdict rises, the ✓ badge pops and four `aria-hidden` pieces scatter once; a wrong verdict shows the ✗ icon and only fades in; a chip bounces once when it becomes `is-ok`. The Lab "Acertou!" banner uses the same celebration.
- [ ] **Step 2: Verify** `npm test && npm run build`; dev server: mount `SignChallengeView.showReveal` and `RecognitionLabView.showLive` through the module loader (as in earlier plans) — stars and celebration play once; calling `showLive` 5 times with the same result leaves the same chip elements (`===`) and starts no new animation. Commit `feat(ui): animate the card, stars, verdict and live chips`.

### Task 5: Camera panel ring and error state

**Files:** `camera-panel.view.ts`, `app.styles.css`.

**Consumes:** `UI_ICONS.cameraOff` (Task 2).

- [ ] **Step 1: Implement** animation 5: during the signing stage the number sits inside an SVG ring whose `stroke-dashoffset` follows `progress.fractionDone`; the "get ready" stage keeps the plain number; `.camera-progress` and the `tick` keyframes are removed. Error state: camera-off icon and the message on a calm surface with a `--danger` accent on the border and icon only; `has-error` is removed again by `showLoading`.
- [ ] **Step 2: Verify** `npm test && npm run build`; dev server: `#/play` with no camera shows the new error state; mount `CameraPanelView` and call `showProgress` with signing fractions 0, 0.5, 1 — the ring is full, half, empty. Commit `feat(ui): show the signing time as a ring and a calmer camera error`.

### Task 6: Settings controls

**Files:** `decks.view.ts`, `deck-text.data.ts` (`switchOn: 'Ligado'`, `switchOff: 'Desligado'`), `app.styles.css`.

- [ ] **Step 1: Implement** deck switches as styled `input[role=switch]` with the state word next to them and a 3:1 track border; the disabled last deck stays visibly locked with its existing note. Difficulty radios become two selectable cards (whole card clickable, selected card with a ✓ icon and a primary border). Native inputs stay in the DOM for keyboard and screen readers.
- [ ] **Step 2: Verify** `npm test && npm run build`; dev server at 390 px: switching decks and level still persists after reload; keyboard Tab and Space toggle a switch with a visible focus ring. Commit `feat(ui): restyle deck switches and level choice`.

### Task 7: Records and the accessibility sweep

- [ ] **Step 1: Docs.** `docs/decisoes/0015-identidade-visual-e-acessibilidade.md` (pt-BR): own drawings and logo, accessibility rules, animations, alternatives A/B/C and the darkened tokens; add it to `docs/decisoes/README.md`. `docs/limitacoes-conhecidas.md`: drawings and animations not tested with children; text size depends on the browser honoring system settings (iOS Safari only partly).
- [ ] **Step 2: Sweep** on the dev server, screenshots at 390 × 844 and 360 × 640 of home, play setup, decks, learn (both tabs), lab, online entry and research hub: (a) normal; (b) `prefers-reduced-motion: reduce` emulated — every screen correct and static; (c) `html { font-size: 146.25% }` injected (130% of 112.5%) at 360 px — no horizontal scroll, no clipped button text. Fix what fails in the task's own files.
- [ ] **Step 3:** `npm test && npm run build`; commit `docs: record the visual identity and accessibility rules`.
