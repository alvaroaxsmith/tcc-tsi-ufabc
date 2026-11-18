# Telas e modos de jogo

## Rotas

O `AppRouter` ([`app.router.ts`](../../src/adapters/driving/web/shared/app.router.ts)) lê o endereço depois de `#/`. Um endereço que não é uma tela leva à tela inicial.

| Rota | Tela | Controller |
| --- | --- | --- |
| `#/` | Início | `HomeController` |
| `#/online` | Jogar online | `OnlineRoomController` |
| `#/play` | Jogar aqui (Desafio de Sinais) | `SignChallengeController` |
| `#/learn` | Aprender os sinais | `LearnController` |
| `#/lab` | Laboratório | `RecognitionLabController` |
| `#/decks` | Baralhos e nível | `DecksController` |
| `#/research?p=CÓDIGO` | Pesquisa | `ResearchController` |
| `#/research-videos` | Conferência dos vídeos da pesquisa, só em desenvolvimento | `ReceptionVideoCheckController` |

Cada tela tem um controller, que cuida do fluxo e chama os serviços, e uma view, que monta o DOM. Os textos que o usuário lê ficam em arquivos `.data.ts`, em pt-BR, principalmente [`pt-br-text.data.ts`](../../src/adapters/driving/web/shared/pt-br-text.data.ts).

Todas as telas, menos a inicial, começam com `screenHeader(título, introdução?, ícone?)`. Ele mostra o botão "Voltar", que leva ao início, o logo pequeno, o título com o ícone da tela e a introdução.

## Desafio de Sinais (Jogar aqui)

Regras em [`sign-challenge.model.ts`](../../src/domain/challenge/sign-challenge.model.ts) e na [decisão 3](../decisoes/0003-mecanica-desafio-de-sinais.md).

- **Jogadores e cartas:** de 1 a 4 jogadores na frente da mesma câmera. São 6 cartas por partida, sorteadas dos baralhos ligados.
- **Ciclo de cada carta:** virar → sinalizar (janela de 8 s, `SIGNING_WINDOW_MS`) → revelar → próxima carta. As fases são `waitingCard`, `signing`, `revealing` e `finished`.
- **Pontos:** cada parâmetro certo vale uma estrela. Os pontos da carta são as estrelas mais o bônus da sequência, 1 ponto por acerto seguido além do primeiro (`pointsFor`).
- **Juiz:** pode inverter o resultado de qualquer jogador com um toque. Um acerto dado pelo juiz vale pelo menos 2 estrelas, e um erro dado pelo juiz vale 0.
- **Revelação:** mostra o vídeo do sinal correto, as estrelas e, para quem fez menos de 3 estrelas, o que corrigir.

## Modo online

Regras em [`online-match.model.ts`](../../src/domain/online/online-match.model.ts) e na [decisão 7](../decisoes/0007-modo-online.md).

- **Sala:** uma pessoa cria a sala e compartilha o código ou o link. Cabem até 8 jogadores, cada um no próprio celular, e ninguém entra depois que a partida começa.
- **Conexão:** feita com o Trystero, por WebRTC, e o primeiro contato passa por retransmissores Nostr públicos. Não há servidor próprio.
- **Resultados:** cada celular avalia o próprio sinal e manda só as estrelas e o veredito. O anfitrião é o dono do estado e o transmite aos outros.
- **Anfitrião:** se ele sai, a partida termina.
- **Apelidos:** são limpos e cortados em 20 caracteres.
- **Tela de entrada:** cada pessoa tem um apelido sorteado, que pode sortear de novo, e um círculo com a inicial na cor do jogador (`nicknameInitial`).
- **Tela da sala:** mostra o código, os jogadores e os lugares ocupados, por exemplo "2 de 8".
- **Animações:** as da sala usam só transparência e escala, que o navegador desenha sem recalcular o layout.

## Aprender os sinais

Uma aba por baralho. Cada carta mostra o símbolo ou a ilustração, a palavra, o vídeo e as dicas de cada parâmetro (`sign-hints.view.ts`). As letras tocam só o próprio trecho do vídeo, a meia velocidade (`SLOW_CLIP_PLAYBACK_RATE`). Os vídeos são incorporados do YouTube e nunca baixados.

## Laboratório

Ferramenta para praticar e calibrar ([decisão 13](../decisoes/0013-camera-e-laboratorio.md)).

- **Praticar:** a câmera acompanha o jogador ao vivo (`watchPlayer`), e os chips Mão, Local e Movimento ficam verdes quando cada parâmetro está certo.
- **Registrar tentativa:** conta 3 s, grava 5 s (`LAB_ATTEMPT_MS`) e mostra o resultado nos níveis Fácil e Normal lado a lado, com a semelhança da mão, os quadros por segundo e o tempo médio de processamento por quadro.

## Baralhos e nível

Chaves para ligar e desligar cada baralho, sendo que o último ligado não desliga, e dois cartões para escolher o nível Fácil ou Normal. O serviço é o `GameSettingsService`.

## Câmera compartilhada

O painel da câmera (`camera-panel.view.ts` e `camera-panel.controller.ts`) é o mesmo em todas as telas que usam a câmera. Ele mostra:
- a imagem espelhada;
- o guia de enquadramento e os conselhos ao vivo (`framing.model.ts`). A silhueta some quando o rosto fica bem enquadrado por 0,75 s e volta se ele sair do enquadramento por 3 s seguidos (`updateGuide`);
- o anel da contagem;
- o erro de câmera.

O erro de câmera tem duas mensagens: câmera negada ou indisponível (`CameraUnavailableError`) e falha no acompanhamento das mãos.
