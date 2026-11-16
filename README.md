# Sinais da Ciência

Protótipo do TCC em Tecnologias e Sistemas da Informação na UFABC. É um jogo de cartas de ciências em que crianças surdas e ouvintes respondem fazendo o sinal em Libras na câmera do celular.

O jogo roda no navegador, sem instalação. Todo o processamento da câmera acontece no próprio aparelho, e nada da câmera é guardado ou enviado. O único servidor é o da coleta de dados da pesquisa, usado só por quem abre o jogo com um link de participante.

## Como se joga

O jogo tem dois jeitos de jogar:

- **Jogar online:** uma pessoa cria uma sala e compartilha o convite. Cada jogador, até 8, joga no próprio celular, de qualquer lugar.
- **Jogar aqui:** de 1 a 4 jogadores ficam lado a lado na frente da mesma câmera.

Nos dois casos, a partida funciona assim:

1. Os jogadores se preparam na frente da câmera.
2. Uma carta do baralho é virada e mostra uma letra, como "A", ou uma imagem e uma palavra, como "Célula".
3. Todos têm 8 segundos para fazer o sinal ao mesmo tempo.
4. O jogo mostra o vídeo do sinal correto e quem acertou.
5. Cada parâmetro certo do sinal vale uma estrela: mão, local e movimento. Acertos seguidos dão bônus.
6. Qualquer resultado pode ser corrigido por um juiz com um toque.

Uma partida tem 6 cartas, sorteadas entre os baralhos ligados: o alfabeto, com as 26 letras, para iniciantes e ligado de início, e Ciências, com 10 termos do Glossário Librateca, intermediário.

## Telas

- **Jogar online:** cria ou entra numa sala pelo código ou pelo link de convite.
- **Jogar aqui:** o Desafio de Sinais numa câmera só.
- **Aprender os sinais:** uma aba por baralho, com o vídeo e as dicas de cada letra ou termo. As letras mostram só o seu trecho do vídeo "Alfabeto em Libras", em câmera lenta.
- **Laboratório:** no modo praticar, a câmera mostra ao vivo quais parâmetros do sinal já estão certos e o que corrigir. O botão "Registrar tentativa" grava 5 segundos e mostra o resultado nos níveis Fácil e Normal, lado a lado, além dos quadros por segundo. Serve para praticar, calibrar e medir o reconhecimento.
- **Baralhos e nível:** liga e desliga os baralhos e escolhe o nível Fácil ou Normal ([decisão 12](docs/decisoes/0012-baralhos-e-niveis.md)). A escolha fica salva no aparelho e vale para o jogo, o modo online e o Laboratório, mas não para a pesquisa.
- **Pesquisa:** aberta só pelo link pessoal de cada participante (`#/research?p=CÓDIGO`). Guia o participante, numa visita de cerca de 15 minutos, pelo consentimento, pelos testes, por uma partida e pelo questionário ([decisões 9](docs/decisoes/0009-plano-de-validacao.md) e [11](docs/decisoes/0011-pesquisa-em-uma-visita.md)). Como conduzir o estudo está no [guia da pesquisa](docs/guia-da-pesquisa.md).

## Como o reconhecimento funciona

O jogo não compara vídeos. Ele confere no gesto os três parâmetros da Libras que o Glossário Librateca descreve para cada sinal:

1. **Configuração de mão:** o MediaPipe encontra 21 pontos de cada mão, e regras dizem quais dedos estão estendidos, curvados ou fechados.
2. **Locação:** o MediaPipe encontra o rosto, e a posição da mão em relação a ele indica cabeça, pescoço, tronco ou espaço neutro.
3. **Movimento:** a trajetória da mão indica se o movimento é reto, circular, repetido, de toque, entre outros.

O sinal conta como certo quando a configuração de mão está certa e pelo menos mais um parâmetro também está.

As decisões e os motivos estão em [docs/decisoes/](docs/decisoes/README.md). As limitações estão em [docs/limitacoes-conhecidas.md](docs/limitacoes-conhecidas.md).

A documentação técnica completa está na [wiki](docs/wiki/Home.md), e o histórico de versões no [CHANGELOG.md](CHANGELOG.md). A versão de cada build aparece no rodapé da tela inicial.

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
npm run glossary   # copia de novo os dados do deck do site do Glossário Librateca
npm run participants -- 20 https://<site>   # gera 20 códigos e links de participante
```

## Arquitetura

O código segue a arquitetura hexagonal, de portas e adaptadores. As regras completas estão em [docs/specs/engineering-rules.md](docs/specs/engineering-rules.md).

```
src/
  domain/
    glossary/      retrato do deck e parâmetros do Glossário Librateca
    recognition/   mão, locação, movimento e avaliação do sinal
    challenge/     regras da partida, pontuação e sequência
    online/        sala, código, estado da partida online e validação das mensagens
    research/      jornada do participante, testes, questionário e eventos da pesquisa
    shared/        sorteio e códigos curtos
  application/
    ports/         interfaces de captura, prévia da câmera, vibração, sala, agendador e pesquisa
    services/      casos de uso: jogar uma rodada, jogar online, analisar no laboratório, conduzir a pesquisa
  adapters/
    driven/        MediaPipe, câmera, vibração, agendador, sala online com Trystero, jornada e fila da pesquisa
    driving/web/   telas: controllers e views
  main.ts          raiz de composição
worker/            Cloudflare Worker que grava e exporta os eventos da pesquisa no D1
migrations/        tabela do banco D1
tests/             especificações *.spec.ts com mãos sintéticas e fakes para cada porta
```

## Licenças e créditos

O código é MIT. Os sinais vêm do [Glossário Librateca](https://katekumada.com.br/glossario-librateca), e cada vídeo mostra a fonte original. Os créditos de bibliotecas, modelos, ícones e fontes estão em [docs/third-party-licenses.md](docs/third-party-licenses.md).
