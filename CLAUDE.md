# Science Signs

Prototype for a UFABC undergraduate thesis: a card game where children answer cards with Libras signs through the phone camera. Two decks: the manual alphabet (default, rules in `src/domain/recognition/alphabet-handshapes.data.ts`, clips from Kate Kumada's "Alfabeto em Libras" video) and science terms from a snapshot of the Glossário Librateca. Recognition checks the handshape (with palm orientation where a rule asks), location and movement parameters of each sign.

Follow every rule in [docs/specs/engineering-rules.md](docs/specs/engineering-rules.md). In short:

- Code, identifiers, file names and comments in English. User-facing text in Brazilian Portuguese.
- No comments in code. Clean code with intention-revealing names and small functions.
- Hexagonal architecture: `src/domain`, `src/application` with ports and services, `src/adapters`, wired only in `src/main.ts`.
- kebab-case file names with a role suffix: `.model`, `.service`, `.util`, `.data`, `.port`, `.adapter`, `.controller`, `.view`, `.spec`.
- Test-first for domain and application code, with fakes for every port.
- Record every architecture, recognition, game-rule or third-party-data decision in `docs/decisoes/` and every known limitation in `docs/limitacoes-conhecidas.md`, both in Brazilian Portuguese.
- Add every change a player would notice under "Não lançado" in `CHANGELOG.md`, and keep the technical wiki in `docs/wiki/` (pt-BR) in step with the code. Releases follow `docs/wiki/Versoes-e-lancamentos.md`: bump `package.json`, move the changelog entries, commit `chore(release): x.y.z`, tag `vx.y.z`.

Commands:

```bash
npm install     # also copies the MediaPipe runtime and downloads the models into public/mediapipe
npm test        # runs the specs
npm run dev     # HTTPS dev server reachable from a phone on the same network
npm run build   # type-checks and builds into dist/
npm run glossary # re-copies the deck snapshot from the Glossário Librateca site's internal, undocumented JSON endpoints (it offers no public API)
npm run participants -- <count> <site url> # prints research participant codes and links
```

Research mode (`#/research?p=CODE`) sends pseudonymized events to the Cloudflare Worker in `worker/`, stored in D1. How to run the study: [docs/guia-da-pesquisa.md](docs/guia-da-pesquisa.md).
