# Versões e lançamentos

Decisão: [16](../decisoes/0016-versoes-e-historico.md). Histórico: [CHANGELOG.md](../../CHANGELOG.md).

## Regras

- **Numeração:** segue o [Versionamento Semântico](https://semver.org/lang/pt-BR/), em `0.x.y` enquanto o projeto for protótipo. Sobe o `y` para correções e o `x` para funcionalidades novas ou mudanças percebidas por quem joga.
- **Fonte única:** o `package.json`. A tela inicial mostra "Versão x.y.z" no rodapé, por meio de [`app-version.data.ts`](../../src/adapters/driving/web/shared/app-version.data.ts), que importa a versão na hora da build.
- **Tags:** cada versão tem uma tag anotada `vx.y.z` no commit que a fecha.
- **Histórico:** o `CHANGELOG.md` conta o que mudou para quem usa o jogo, em pt-BR, nas seções Adicionado, Alterado, Removido e Corrigido.

## Como lançar uma versão

1. Confira que `npm test` e `npm run build` passam.
2. No `CHANGELOG.md`, mova os itens de "Não lançado" para uma seção nova `## [x.y.z] - DD/MM/AAAA` e atualize os links de comparação no fim do arquivo.
3. Suba a versão sem criar tag:

   ```bash
   npm version x.y.z --no-git-tag-version
   ```

4. Faça o commit e a tag:

   ```bash
   git add package.json package-lock.json CHANGELOG.md
   git commit -m "chore(release): x.y.z"
   git tag -a vx.y.z -m "x.y.z"
   ```

5. Envie, o que também publica o site:

   ```bash
   git push origin main --follow-tags
   ```

## Versões

| Versão | Data | Destaque | Tag no commit |
| --- | --- | --- | --- |
| 0.1.0 | 15/10/2026 | Protótipo, Desafio de Sinais, modo online e hospedagem | `5bc9151` |
| 0.2.0 | 31/10/2026 | Modo pesquisa e Worker com D1 | `8b20d6a` |
| 0.3.0 | 12/11/2026 | Baralhos e níveis, enquadramento, Laboratório ao vivo, palma | `e08fdc4` |
| 0.4.0 | 12/11/2026 | Baralho do alfabeto e correções | `7614e95` |
| 0.5.0 | 15/11/2026 | Identidade visual e acessibilidade | `a9e9976` |
| 0.6.0 | 15/11/2026 | Versão no rodapé, cabeçalho novo, histórico e wiki | commit `chore(release): 0.6.0` |
| 0.7.0 | 15/11/2026 | Tela Jogar online com jogadores, lugares e entrada mais clara | commit `chore(release): 0.7.0` |
| 0.8.0 | 17/11/2026 | Silhueta de posição some com o rosto enquadrado; chips do Laboratório não cobrem o aviso | commit `chore(release): 0.8.0` |

As tags de 0.1.0 a 0.5.0 foram criadas depois, em 15/11/2026. Os builds desses commits mostram `0.1.0` no `package.json` e não têm o rodapé com a versão.

## Wiki

- **Onde fica:** esta wiki está em `docs/wiki/`, versionada com o código. A wiki do GitHub não está disponível para repositório privado no plano gratuito.
- **Se o repositório ficar público:** ative a wiki nas configurações e copie a pasta:

  ```bash
  git clone https://github.com/alvaroaxsmith/tcc-tsi-ufabc.wiki.git
  cp docs/wiki/*.md tcc-tsi-ufabc.wiki/
  ```

  Os links para arquivos fora de `docs/wiki/` só funcionam dentro do repositório.
