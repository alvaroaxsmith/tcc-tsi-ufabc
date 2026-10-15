# Sinais da Ciência

Protótipo do TCC em Tecnologias e Sistemas da Informação na UFABC. É um jogo de cartas de ciências em que crianças surdas e ouvintes respondem fazendo o sinal em Libras na câmera do celular.

O jogo roda no navegador, sem instalação e sem servidor. Todo o processamento da câmera acontece no próprio aparelho, e nada da câmera é guardado ou enviado.

## Como se joga

O jogo tem dois jeitos de jogar:

- **Jogar online:** uma pessoa cria uma sala e compartilha o convite. Cada jogador, até 8, joga no próprio celular, de qualquer lugar.
- **Jogar aqui:** de 1 a 4 jogadores ficam lado a lado na frente da mesma câmera.

Nos dois casos, a partida funciona assim:

1. Os jogadores se preparam na frente da câmera.
2. Uma carta do deck é virada e mostra uma imagem e uma palavra, como "Célula".
3. Todos têm 8 segundos para fazer o sinal ao mesmo tempo.
4. O jogo mostra o vídeo do sinal correto e quem acertou.
5. Cada parâmetro certo do sinal vale uma estrela: mão, local e movimento. Acertos seguidos dão bônus.
6. Qualquer resultado pode ser corrigido por um juiz com um toque.

Uma partida tem 6 cartas, sorteadas entre 10 termos de ciências do Glossário Librateca.

## Telas

- **Jogar online:** cria ou entra numa sala pelo código ou pelo link de convite.
- **Jogar aqui:** o Desafio de Sinais numa câmera só.
- **Aprender os sinais:** os vídeos e as dicas de cada termo, com todas as formas do sinal.
- **Laboratório:** faz um sinal e mostra o que a câmera detectou em cada parâmetro, além dos quadros por segundo. Serve para calibrar e medir o reconhecimento.

## Como o reconhecimento funciona

O jogo não compara vídeos. Ele confere no gesto os três parâmetros da Libras que o Glossário Librateca descreve para cada sinal:

1. **Configuração de mão:** o MediaPipe encontra 21 pontos de cada mão, e regras dizem quais dedos estão estendidos, curvados ou fechados.
2. **Locação:** o MediaPipe encontra o rosto, e a posição da mão em relação a ele indica cabeça, pescoço, tronco ou espaço neutro.
3. **Movimento:** a trajetória da mão indica se o movimento é reto, circular, repetido, de toque, entre outros.

O sinal conta como certo quando a configuração de mão está certa e pelo menos mais um parâmetro também está.

As decisões e os motivos estão em [docs/decisoes/](docs/decisoes/README.md). As limitações estão em [docs/limitacoes-conhecidas.md](docs/limitacoes-conhecidas.md).

## Como rodar

É preciso ter o Node.js 20 ou mais recente.

```bash
npm install
npm run dev
```

O `npm install` também copia o runtime do MediaPipe e baixa os modelos para `public/mediapipe`.

Para testar no celular, conecte o celular na mesma rede Wi-Fi e abra o endereço `Network` que o `npm run dev` mostra. O navegador vai avisar que o certificado não é confiável, o que é esperado em desenvolvimento. A câmera só funciona em HTTPS.

Outros comandos:

```bash
npm test           # roda as especificações
npm run build      # verifica os tipos e gera a versão final em dist/
npm run glossary   # atualiza o retrato do deck a partir da API do Glossário Librateca
```

## Publicar de graça

O jogo é publicado no Cloudflare Pages, no plano gratuito, com o repositório privado. Para configurar uma única vez:

1. Crie uma conta gratuita em https://dash.cloudflare.com.
2. Abra **Workers e Pages**, toque em **Criar** e escolha **Pages**, depois **Conectar ao Git**.
3. Autorize o GitHub e escolha o repositório `tcc-tsi-ufabc`.
4. Use estas configurações de build:
   - Branch de produção: `main`
   - Comando de build: `npm run build`
   - Pasta de saída: `dist`
5. Salve. A cada envio para a `main`, o Cloudflare publica a nova versão num endereço `https://<nome>.pages.dev`.

O fluxo em `.github/workflows/test-and-build.yml` roda os testes e o build no GitHub a cada envio. O site publicado fica acessível a quem tiver o endereço, mesmo com o repositório privado.

## Arquitetura

O código segue a arquitetura hexagonal, de portas e adaptadores. As regras completas estão em [docs/specs/engineering-rules.md](docs/specs/engineering-rules.md).

```
src/
  domain/
    glossary/      retrato do deck e parâmetros do Glossário Librateca
    recognition/   mão, locação, movimento e avaliação do sinal
    challenge/     regras da partida, pontuação e sequência
    online/        sala, código, estado da partida online e validação das mensagens
  application/
    ports/         interfaces de captura, prévia da câmera, vibração, sala e agendador
    services/      casos de uso: jogar uma rodada, jogar online, analisar no laboratório
  adapters/
    driven/        MediaPipe, câmera, vibração, agendador e sala online com Trystero
    driving/web/   telas: controllers e views
  main.ts          raiz de composição
tests/             especificações *.spec.ts com mãos sintéticas e fakes para cada porta
```

## Licenças e créditos

O código é MIT. Os sinais vêm do [Glossário Librateca](https://katekumada.com.br/glossario-librateca), e cada vídeo mostra a fonte original. Os créditos de bibliotecas, modelos, ícones e fontes estão em [docs/third-party-licenses.md](docs/third-party-licenses.md).
