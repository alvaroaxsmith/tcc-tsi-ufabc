# Visual Identity And Accessible UI Design

Date: 15/11/2026. Agreed with the author in a brainstorming session; mockups in `docs/superpowers/specs/2026-11-15-visual-identity-mockups/` (`visual-style.html`, `logo.html`, `animations.html`).

## Intent

Make Sinais da Ciência look like its own product and be easier to use for its real audience: deaf and hearing children and teenagers, roughly 8 to 17 years old, on phones. Accessibility for that audience is the reason for the work, not decoration. Today the app borrows 18 OpenMoji drawings (CC BY-SA, attribution required), several screens use raw browser controls, and the camera error is a flat red block.

## Goals

- An original logo and original icons and illustrations, drawn as SVG in our own code, replacing every OpenMoji use.
- One consistent visual style across every screen: flat shapes, the author's choice "B · Formas chapadas".
- Accessibility built in everywhere, with no setting to switch on:
  - contrast of at least 4.5:1 for text and 3:1 for icons, borders and focus rings;
  - every icon next to a word, so no meaning lives only in a drawing;
  - touch targets of at least 48 × 48 px;
  - a clearly visible keyboard focus;
  - respect for the phone's "reduce motion", larger text and higher contrast settings;
  - nothing conveyed by color alone (correct shows a color and a ✓, wrong shows a color and a ✗).
- Seven short animations, listed below, all chosen by the author.

## Non-goals

- A settings screen for accessibility (larger text, high contrast). The author chose to follow the phone's own settings.
- Dark mode.
- Changing any game rule, recognition behavior, text content or research flow. Only how things look and move.
- New dependencies of any kind: no icon library, no animation library, no CSS framework.

## Anti-goals

- A look that reads as babyish to a 15-year-old. The flat style was picked because it serves both ages.
- Animation that delays play, flashes, shakes the screen or is the only way something is communicated.
- Research mode showing anything new about the participant's performance. The research screens get the new look, not new information.

## Constraints

- No dependencies added. The Atkinson Hyperlegible font stays (it already ships through `@fontsource`, and it was designed for low-vision readers). This is the agent's call; the author did not object.
- Hexagonal architecture and the engineering rules: drawings live in the web adapter, user text stays in pt-BR `.data.ts` files, file names in kebab-case with role suffixes, no comments.
- Nothing may flash more than 3 times per second.
- Animations last under 500 ms each, except the signing countdown ring, which lasts the signing window.
- With `prefers-reduced-motion: reduce`, every animation becomes an instant change or a fade of at most 150 ms.

## Approaches considered

| Approach | Trade-off | Outcome |
| --- | --- | --- |
| A · Drawings built in TypeScript as inline SVG | Recolor through CSS variables, animate inner parts (fan, stars), no extra download, works offline after load. The bundle grows a few kB, and the favicon still needs a file. | **Chosen by the author.** |
| B · One `.svg` file per drawing in `public/` | Closest to today's OpenMoji files. Cannot be recolored by CSS, one request each, no animation of inner parts, so the fan and star animations would be lost. | Rejected. |
| C · One sprite file with `<symbol>`s used by name | One request and CSS color still works, but inner-part animation is limited and the file lives outside the type-checked code. | Rejected. |

## Decided

### Style

- Flat filled shapes, no outlines, two or three tones per drawing, rounded corners. Matches mockup B.
- The existing palette stays in spirit (`--primary` #5b3df5, `--sun` #ffb703, ink #1d1838, paper #fff8ec). New supporting tones are allowed for drawings (teal #2ec4b6 and pink #ff8fab appear in the mockups). Text never sits on `--sun` or teal unless the pair passes 4.5:1.
- Token values that fail the contrast rule today are darkened just enough to pass, keeping their hue (decided by the author after the builder check). The builder check measured these failures: white on `--success` (4.26:1), `--success` on paper (4.04:1) and on `--success-soft` (3.72:1), `--danger` on `--danger-soft` (4.13:1), `--player-1` (2.63:1) and `--player-6` (3.34:1) as text or borders. The focus ring stops using `--sun` (1.65:1) and becomes a dark ring (ink or `--primary`) with a light gap so it shows on any background. The playing card's yellow border may stay as decoration, but the card's edge must also reach 3:1 against the background, for example with a darker outline or shadow. Player colors change for every device at once, since all devices run the same build.
- Drawings take their colors from CSS variables, so state colors (selected, correct, wrong, disabled) apply without new drawings.

### Logo

- The fan of cards (mockup `logo.html`, option 3): three cards fanned out, teal on the left, sun on the right, purple in front with a white open hand, plus a small pink dot.
- The open hand is neutral: it must not be the handshape of any letter of the deck.
- Wordmark: "Sinais da Ciência", with "Ciência" in `--primary`, in the app font.
- Used on the home header, as the favicon (a static file `public/logo.svg`, replacing `./openmoji/1F91F.svg` in `index.html`), and as the motif on the back of the playing card.
- Must stay recognizable at 32 px and on a dark background, as the mockup checks.

### Drawings to replace

Every current OpenMoji use gets an original drawing:

| Where | Today | New drawing |
| --- | --- | --- |
| Home header, favicon | 1F91F | Logo (fan of cards) |
| Menu "Jogar online" | 1F310 | Two phones linked |
| Menu "Jogar aqui" | 1F0CF | Playing card with a star |
| Menu "Aprender os sinais" | 1F393 | Open book |
| Menu "Laboratório" | 1F52C | Flask with bubbles |
| Menu "Baralhos e nível" | 2699 | Stack of cards with a slider |
| Finished screen | 1F3C6 | Trophy |
| Streak badge | 1F525 | Flame |
| Science cards | 1F9A0 célula, 1FA90 sistema solar, 1FAC0 coração, 1F321 calor, 1F343 folha, 1F9CD corpo humano, 1F333 floresta tropical, 1F33F fotossíntese, 1F9B4 vertebrado, 269B molécula | One illustration per term, keyed by the term's slug |

- Afterwards `public/openmoji/` is deleted, the OpenMoji row and attribution leave `docs/third-party-licenses.md`, and the OpenMoji naming rule leaves `docs/specs/engineering-rules.md`.
- `openMojiCode` leaves the domain (`GlossaryTerm`, `science-deck.data.ts` and `scripts/fetch-glossary-deck.script.mjs`). The adapter picks the illustration by slug. A term without an illustration falls back to its glyph or to a neutral card drawing, never to a broken image.
- New UI icons where the app has none today: camera off (for the camera error state), check and cross (for correct and wrong), back arrow (screen header).

### Screens to restyle

- **Every screen:** header with the back arrow icon, cards, buttons and focus ring in the new style.
- **Home:** logo with the fan animation, menu buttons with the new icons.
- **Baralhos e nível:** raw checkboxes become large switches with a visible on and off state (text "Ligado" or "Desligado" next to the switch, not only color). Raw radio buttons become two selectable cards for "Fácil" and "Normal". The locked last deck shows why it is locked, as today.
- **Camera panel:** the error is no longer a red block. It shows the camera-off illustration on a calm surface, with the message and the existing text, and a "danger" accent only on the border or icon.
- **Challenge:** player count buttons, card back and flip, countdown ring, reveal stars and verdict, finished screen with the trophy.
- **Online, Aprender os sinais, Laboratório, research screens:** same components, no layout change beyond what the new components bring.

### Animations

All seven play once at the moment described. Each states its reduced-motion fallback.

| # | Name | When | What | Reduced motion |
| --- | --- | --- | --- | --- |
| 1 | Fan opening | Home screen mounts | Side cards of the logo rotate out from behind the front card, about 400 ms | Logo shown already open |
| 2 | Card flip | A card is turned in the challenge | The card shows its back (logo motif) and rotates in 3D to show the letter or illustration, about 450 ms, replacing today's `flip-in` | Face appears with a 150 ms fade |
| 3 | Stars lighting | Reveal | Each earned star fills in sequence with a small scale bounce, 150 ms apart | Stars shown filled |
| 4 | Correct celebration | Reveal row of a correct player, Lab "Acertou!" banner | Verdict rises in, the ✓ badge pops, four small colored pieces scatter once. A wrong result shows only the verdict, no motion beyond the fade | Verdict appears, no pieces |
| 5 | Countdown ring | During the signing window only; the "get ready" stage before it keeps the plain number | A ring around the seconds number empties continuously, driven by the capture progress. It replaces both today's `tick` pulse and the horizontal `.camera-progress-bar`, on every screen that uses the shared camera panel, research production test included: it shows the same time left the bar shows today, so research gets nothing new (agent's call, after the builder check) | Ring updates in steps, no easing |
| 6 | Menu and press | Home menu mounts; any button is pressed | Menu items slide in with a 70 ms stagger; pressed buttons scale to 0.96 | Items appear at once; no scale |
| 7 | Live chip | Lab practice, a parameter becomes right | The chip turns green with a single small bounce, next to its written ✓ | Color change only |

### Accessibility checks

- A spec reads the color tokens declared in `app.styles.css` and asserts the contrast ratio of every text-on-background pair the UI uses (4.5:1) and every icon or border pair (3:1). The list of pairs lives next to the spec.
- Base font size moves from a fixed `18px` to a relative value, so the phone's text size setting scales the whole interface. Layouts must still fit a 360 px wide screen at 130% text.
- `@media (prefers-contrast: more)` darkens `--ink-soft` and borders.
- The 3:1 rule for graphics covers only the parts that carry meaning: a UI icon's shape against its background, the check and cross, the camera-off icon, the hand on the front card of the logo, state borders and the focus ring. Decorative fills inside drawings and the logo's side cards and dot are exempt, as WCAG 1.4.11 exempts logos and decoration. (Agent's call, after the builder check.)
- Decorative drawings are `aria-hidden="true"`. The logo carries `role="img"` and an accessible name "Sinais da Ciência". Illustrations on cards are decorative because the word is printed next to them.
- Browser checks at 390 × 844 and 360 × 640, with reduced motion emulated and not.

### Records

- A new decision in `docs/decisoes/` (pt-BR): visual identity, original drawings, accessibility rules and animations, with the alternatives above.
- `docs/limitacoes-conhecidas.md`: illustrations and animations not yet tested with children; the text size check depends on the browser honoring system settings (iOS Safari does so only in part).

## Left to the builder

- The exact drawing of each icon and illustration, within the style and the table above. The mockup sketches are direction, not final art.
- How drawings are organized in code (for example one view module for UI icons, one for science illustrations, one for the logo), as long as they follow the engineering rules.
- Exact durations and easing within the limits above.
- Which supporting tones to add to the palette, as long as the contrast spec passes.
- The order of the work, as long as each step leaves the app building and the tests passing.
