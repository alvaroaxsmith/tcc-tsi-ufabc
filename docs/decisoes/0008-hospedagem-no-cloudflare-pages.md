# 8. Hospedagem no Cloudflare Pages

**Situação:** aceita, em 15/10/2026.

## Contexto

O modo online exige o jogo publicado na internet com HTTPS, porque o navegador do celular só libera a câmera em HTTPS. O repositório no GitHub é privado, e o GitHub Pages gratuito só publica repositórios públicos.

## Decisão

Manter o repositório privado e publicar no Cloudflare Pages, no plano gratuito, ligado ao repositório do GitHub.

- O Cloudflare Pages roda `npm run build` a cada envio para a branch `main` e publica a pasta `dist`.
- A versão do Node.js do build fica em `.nvmrc`.
- O arquivo `public/_headers` pede aos buscadores que não indexem o site, libera a câmera só para o próprio site e guarda os modelos do MediaPipe em cache por 30 dias.
- O GitHub Actions continua rodando os testes e o build a cada envio, mas não publica mais nada.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Tornar o repositório público e usar o GitHub Pages | Exporia o código e a cópia dos dados do glossário antes da autorização da autora. |
| Netlify | Também é gratuito e aceita repositório privado. O Cloudflare Pages foi escolhido por não limitar a transferência de dados no plano gratuito. |
| Testar só na mesma rede Wi-Fi | Não permite jogar de casas diferentes. |

## Consequências

- O Cloudflare Pages não é de código aberto. É a única peça do projeto fora desse requisito, e pode ser trocado por qualquer hospedagem de arquivos estáticos com HTTPS.
- **O repositório é privado, mas o site publicado é acessível a quem tiver o endereço.** Isso inclui os dados do glossário que vão dentro do jogo. O pedido de não indexação só reduz a chance de o site aparecer em buscadores.
- Cada arquivo publicado precisa ter no máximo 25 MiB. O maior hoje é o runtime do MediaPipe, com 13 MB.
