# Engineering rules

These rules apply to every file in this repository. A change that breaks one of them is not done.

## 1. Language

- All code is written in English: identifiers, file and folder names, package names, test names and commit messages.
- User-facing text is written in Brazilian Portuguese, because the players are Brazilian children.
- User-facing text lives only in views and in data files. It never appears in domain or application logic.
- Decision records and known limitations are written in Brazilian Portuguese, in `docs/decisoes/` and `docs/limitacoes-conhecidas.md`, because their readers are the thesis advisor and the UFABC team.
- Every decision that changes architecture, recognition, game rules or third-party data gets a numbered record in `docs/decisoes/`.

## 2. Clean code

- Do not write comments in code. When something needs explaining, rename it or extract a function with an intention-revealing name.
- Explanations that do not fit in a name go to `docs/`, not to the source.
- Functions are small and do one thing. A function longer than about 20 lines is a candidate for extraction.
- Replace magic numbers with named constants, such as `HANDSHAPE_MATCH_THRESHOLD` instead of `0.85`.
- Prefer pure functions and immutable data. Domain state transitions return a new state instead of mutating the old one.
- No dead code, no commented-out code, no unused exports.

## 3. Hexagonal architecture

The code is organized as ports and adapters. Dependencies always point inward.

| Layer | Folder | May depend on | Must not depend on |
| --- | --- | --- | --- |
| Domain | `src/domain` | nothing outside the domain | application, adapters, browser APIs, libraries |
| Application | `src/application` | domain | adapters, browser APIs, MediaPipe |
| Driven adapters | `src/adapters/driven` | application ports, domain types, libraries | driving adapters |
| Driving adapters | `src/adapters/driving` | application services, domain types | driven adapter internals |
| Research worker | `worker/` | domain | `src/application`, `src/adapters`, browser APIs |
| Composition root | `src/main.ts` | everything | nothing depends on it |

- **Domain** holds the sign recognition rules, the game rules and the glossary snapshot. It is pure TypeScript.
- **Ports** are interfaces in `src/application/ports`. They describe what the application needs from the outside world, such as capturing a round of signs or vibrating the phone.
- **Application services** in `src/application/services` implement the use cases. They receive ports through the constructor.
- **Driven adapters** implement ports with real technology: MediaPipe for the camera and the Vibration API for haptics.
- **Driving adapters** are the web interface. Controllers react to user events and call application services. Views only render.
- **The composition root** in `src/main.ts` is the only place that instantiates adapters and wires them into services.

## 4. File naming

- File and folder names use kebab-case.
- Every file ends with a role suffix before the extension, as in `sign-classifier.service.ts`.

| Suffix | Role | Example |
| --- | --- | --- |
| `.model.ts` | Domain types and the pure functions that operate on them | `hand.model.ts`, `sign-challenge.model.ts` |
| `.service.ts` | Domain or application service implementing behavior or use cases | `sign-evaluator.service.ts` |
| `.util.ts` | Generic pure helpers with no domain knowledge | `geometry.util.ts` |
| `.data.ts` | Static data, such as the glossary snapshot | `science-deck.data.ts` |
| `.port.ts` | Interface that the application needs from the outside | `sign-capture.port.ts` |
| `.adapter.ts` | Implementation of a port | `mediapipe-sign-capture.adapter.ts` |
| `.controller.ts` | Driving adapter that handles user events and calls services | `sign-challenge.controller.ts` |
| `.view.ts` | Rendering only, no business logic | `sign-challenge.view.ts` |
| `.worker.ts` | Cloudflare Worker entry point | `research-log.worker.ts` |
| `.router.ts` | Navigation between screens | `app.router.ts` |
| `.styles.css` | Stylesheets | `app.styles.css` |
| `.spec.ts` | Automated tests | `sign-evaluator.service.spec.ts` |
| `.fixture.ts` | Test data builders | `synthetic-hand.fixture.ts` |
| `.fake.ts` | Test doubles implementing ports | `sign-capture.fake.ts` |
| `.script.mjs` | Node scripts for setup and tooling | `prepare-mediapipe.script.mjs` |

- A spec keeps the full name of the file it covers, so `sign-evaluator.service.ts` is tested by `sign-evaluator.service.spec.ts`.
- Exceptions are entry points and tool configuration: `main.ts`, `index.html`, `vite.config.ts`, `tsconfig.json`, `.nvmrc`, `wrangler.jsonc`, the Cloudflare `public/_headers` file and the D1 migrations in `migrations/`, named `NNNN_description.sql` as wrangler expects.
- Third-party assets keep their upstream names, such as the MediaPipe models in `public/mediapipe/models`. Icons and illustrations are our own SVG drawings, kept as data in the web adapter (`ui-icons.data.ts`, `science-illustrations.data.ts`, `logo.data.ts`).

## 5. Tests

- Tests are named `*.spec.ts` and live in `tests/`, mirroring the `src/` folder they cover.
- Domain and application code is developed test-first: write a failing spec, make it pass, then refactor.
- Application services are tested with fakes for every port. Specs never touch the camera, the network or the DOM.
- Randomness is injected. Specs use a seeded generator so every run is reproducible.
- Test names describe behavior in plain English, such as `accepts a left-handed signer`.
- Recognition changes follow `.claude/skills/sign-recognition-precision/SKILL.md`: every accepted sign needs near-miss specs that must be rejected.

## 6. Open source and cost

- Only open source or free tools and assets with a license that allows reuse in an open repository.
- Every third-party asset is credited in `docs/third-party-licenses.md`.
- No paid service and no server for the game. The game runs in the browser and processes the camera on the device. The only server is the research log of decision 10, used only in research mode.
- Camera frames never leave the device and nothing from the camera is stored.
- Third-party content that the project may not redistribute, such as the glossary videos, is only embedded from its original host, never downloaded or re-hosted.
- Messages from other devices in the online mode are untrusted. They are parsed and validated in the domain (`room-message.model.ts`) before any use, and only the host may change the match state.
- Only nicknames, stars and verdicts may travel between devices. Camera data never does.
- The game never calls an undocumented external endpoint at runtime. Data from such endpoints is copied into a versioned snapshot by a script.

## 7. Accessibility

- The game never depends on sound. All feedback is visual and, when available, haptic.
- Text on screen is short. Every card shows an image, the Portuguese word and the Libras sign.
- Touch targets are at least 48 by 48 CSS pixels.
- Every camera action has a touch alternative, so a recognition failure never blocks the game. In the sign challenge, a referee can correct any result by touch.
- Signing has no time pressure inside the game.

## 8. Versions and documentation

- The version lives only in `package.json`, follows Semantic Versioning and stays at `0.x.y` while the project is a prototype. The home screen footer shows it.
- Every change a player would notice goes under "Não lançado" in `CHANGELOG.md`, in Brazilian Portuguese.
- Each release is one `chore(release): x.y.z` commit with an annotated tag `vx.y.z`, as described in `docs/wiki/Versoes-e-lancamentos.md` and decision 16.
- The technical wiki in `docs/wiki/` is written in Brazilian Portuguese and updated in the same commit as the code it describes.
