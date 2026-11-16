# Implantação

Decisão: [8](../decisoes/0008-hospedagem-na-cloudflare.md).

## Cloudflare

- **Projeto:** o site e o Worker da pesquisa formam um único projeto Cloudflare Workers, no plano gratuito, ligado ao repositório privado do GitHub.
- **Publicação:** a cada envio para a branch `main`, a Cloudflare roda `npm run build` e `npx wrangler deploy`. Enviar para a `main` publica em produção.
- **Configuração:** [`wrangler.jsonc`](../../wrangler.jsonc) define:
  - o Worker (`worker/research-log.worker.ts`);
  - os arquivos estáticos (`./dist`);
  - o banco D1 `science-signs-research` (`RESEARCH_DB`).
- **Segredos:** o token da exportação da pesquisa é o segredo `RESEARCH_EXPORT_TOKEN`, criado com `npx wrangler secret put`. Ele nunca vai para o repositório.
- **Banco:** as migrações do D1 ficam em `migrations/` e são aplicadas com `npx wrangler d1 migrations apply science-signs-research --remote`. O passo a passo está no [guia da pesquisa](../guia-da-pesquisa.md).

## Cabeçalhos e cache

O arquivo [`public/_headers`](../../public/_headers) define:

- `X-Robots-Tag: noindex, nofollow`: o protótipo não aparece em buscadores;
- `Permissions-Policy: camera=(self)`: a câmera só para o próprio site, sem microfone nem localização;
- `Referrer-Policy` e `X-Content-Type-Options`;
- cache de 30 dias, imutável, para `/mediapipe/*`. O runtime e os modelos somam cerca de 21 MB sem compressão e só são baixados na primeira vez.

## Build

- **Comando:** `npm run build` confere os tipos e gera `dist/` com o Vite, usando `base: './'` para funcionar em qualquer caminho.
- **Versão:** é lida do `package.json` na build e aparece no rodapé da tela inicial.
- **Ambiente:** a versão do Node.js da Cloudflare e do CI vem do `.nvmrc`.

## Integração contínua

O GitHub Actions ([`test-and-build.yml`](../../.github/workflows/test-and-build.yml)) roda `npm ci`, `npm test` e `npm run build` a cada envio para a `main` e a cada pull request. Ele não publica nada, quem publica é a Cloudflare.

## Desempenho medido

Lighthouse, celular simulado com 4G lento, em 15/11/2026:

| Medida | Valor |
| --- | --- |
| Nota de desempenho | 97 a 99 |
| Nota de acessibilidade | 100 |
| Primeiro conteúdo na tela | 1,7 s |
| Maior conteúdo na tela | 2,0 a 2,1 s |
| Tempo de bloqueio | 0 a 150 ms |
| Mudança de layout | 0 |
| Código do jogo | cerca de 110 kB compactado |

Quadros por segundo e bateria em celulares reais ainda não foram medidos. O Laboratório mostra esses números a cada tentativa registrada.
