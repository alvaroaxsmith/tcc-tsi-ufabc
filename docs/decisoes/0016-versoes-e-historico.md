# 16. Versões, histórico e wiki técnica

**Situação:** aceita, em 15/11/2026.

## Contexto

Até a versão 0.5.0 o projeto não tinha versões marcadas. O `package.json` dizia `0.1.0` desde o primeiro commit, e quem testava no celular não tinha como saber qual build estava aberta. A documentação técnica estava espalhada entre o README, as decisões, as limitações e os planos.

## Decisão

- **Número da versão:** segue o Versionamento Semântico e fica em `0.x.y` enquanto o projeto for protótipo. Sobe o `y` para correções e o `x` para funcionalidades novas ou mudanças que alguém usando o jogo percebe.
- **Fonte única:** o `package.json`. A tela inicial mostra "Versão x.y.z" no rodapé, lida do `package.json` na hora da build (`app-version.data.ts`).
- **Tags:** cada versão ganha uma tag anotada `vx.y.z` no commit que a fecha. As versões 0.1.0 a 0.5.0 foram marcadas depois, nos commits que fecham cada etapa.
- **Histórico:** o `CHANGELOG.md` na raiz, em pt-BR, no formato Keep a Changelog. Ele conta o que mudou para quem usa o jogo, e não cada commit.
- **Como lançar:** registrar as mudanças em "Não lançado" no `CHANGELOG.md`, mover para a nova versão com a data, subir a versão no `package.json` (`npm version x.y.z --no-git-tag-version`), fazer o commit `chore(release): x.y.z`, criar a tag `git tag -a vx.y.z -m "x.y.z"` e enviar com `git push origin main --follow-tags`.
- **Wiki técnica:** fica em `docs/wiki/`, junto do código, no formato de wiki do GitHub (`Home.md` e `_Sidebar.md`), com links relativos que funcionam no próprio repositório. A wiki do próprio GitHub não está disponível para repositório privado no plano gratuito.

## Alternativas consideradas

| Alternativa | Por que não |
| --- | --- |
| Wiki do GitHub | Exige repositório público ou o GitHub Pro. Além disso, fica fora do repositório principal e não acompanha as mudanças do código no mesmo commit. |
| Versão gerada do hash do commit | Identifica a build, mas não diz nada a quem testa. O número de versão combina com o histórico e as tags. |
| Ferramenta de lançamento automático (semantic-release, changesets) | Dependência nova para um projeto de uma pessoa só. O processo manual tem cinco passos. |

## Consequências

- Esquecer de subir a versão no `package.json` faz a build mostrar a versão anterior. O processo de lançamento acima evita isso.
- Os builds dos commits marcados como 0.1.0 a 0.5.0 mostram "0.1.0", porque o rodapé ainda não existia e o `package.json` não mudava.
- Se o repositório ficar público, a pasta `docs/wiki/` pode ser copiada como está para o repositório da wiki do GitHub (`<repo>.wiki.git`).
