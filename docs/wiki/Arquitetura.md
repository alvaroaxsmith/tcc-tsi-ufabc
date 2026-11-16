# Arquitetura

O código segue a arquitetura hexagonal, de portas e adaptadores. O domínio não conhece navegador, câmera nem rede. Ele recebe dados e devolve dados. Tudo o que fala com o mundo de fora entra por uma porta e é implementado por um adaptador. As regras completas estão nas [regras de engenharia](../specs/engineering-rules.md), seção 3.

## Camadas

```
src/
  domain/            regras puras, sem DOM e sem efeitos
    recognition/     pose da mão, palma, locação, movimento e avaliação do sinal
    glossary/        termos, variações e os retratos dos baralhos
    decks/           catálogo de baralhos e configurações do jogo
    challenge/       partida, pontuação, sequência de acertos e juiz
    online/          estado da sala, código e validação das mensagens
    research/        jornada do participante, testes, questionário e fila de eventos
    shared/          sorteio e códigos curtos
  application/
    ports/           interfaces que o domínio e os serviços precisam
    services/        casos de uso: rodada, sala online, Laboratório, pesquisa, configurações
  adapters/
    driven/          implementações das portas: MediaPipe, câmera, Trystero, localStorage, HTTP
    driving/web/     telas: controller (fluxo) e view (DOM) para cada rota
  main.ts            raiz de composição: o único lugar que cria adaptadores e liga tudo
worker/              Cloudflare Worker da pesquisa, com a própria porta e adaptador do D1
```

A dependência sempre aponta para dentro: `adapters` usa `application` e `domain`, `application` usa `domain`, e `domain` não importa nada de fora dele.

## Portas

| Porta | Arquivo | Adaptador | Para quê |
| --- | --- | --- | --- |
| `SignCapture` | `sign-capture.port.ts` | `MediaPipeSignCaptureAdapter` | Grava uma rodada de sinais (`captureRound`) e acompanha um jogador ao vivo (`watchPlayer`) |
| `CameraPreview` | `camera-preview.port.ts` | o mesmo adaptador | Mostra a câmera, conta pessoas e dá conselhos de enquadramento. Define `CameraUnavailableError` |
| `Haptics` | `haptics.port.ts` | `VibrationHapticsAdapter` | Vibração diferente para acerto e erro |
| `RoomTransport` | `room-transport.port.ts` | `TrysteroRoomAdapter` | Conexão entre celulares no modo online |
| `Scheduler` | `scheduler.port.ts` | `BrowserSchedulerAdapter` | Temporizadores canceláveis |
| `SettingsStore` | `settings-store.port.ts` | `LocalStorageSettingsStore` | Baralhos ligados e nível |
| `JourneyStore` | `journey-store.port.ts` | `LocalStorageJourneyStore` | Etapa do participante e fila de eventos da pesquisa |
| `ResearchLog` | `research-log.port.ts` | `HttpResearchLog` | Envio dos eventos da pesquisa ao Worker |

Nos testes, as portas têm falsos em `tests/support/` (`*.fake.ts`), e mãos sintéticas ou gravadas em `*.fixture.ts`. Assim os serviços são testados sem câmera, sem rede e sem relógio real.

## Raiz de composição

[`src/main.ts`](../../src/main.ts) cria os adaptadores uma vez e monta uma fábrica por tela (`ScreenFactories`). O `AppRouter` lê o endereço depois do `#/`, chama a fábrica da rota e troca a tela. Cada tela recebe só os serviços de que precisa. A rota `research-videos` só existe em desenvolvimento (`import.meta.env.DEV`).

## Fluxo de uma rodada no Desafio de Sinais

1. O `SignChallengeController` pede ao `SignChallengeService` para virar a carta.
2. O serviço chama `SignCapture.captureRound` com a janela de 8 s e a carta.
3. O `MediaPipeSignCaptureAdapter` lê a câmera, roda o `HandLandmarker` e o `FaceDetector` cerca de 15 vezes por segundo, separa as pessoas pelo rosto e devolve uma lista de `PlayerFrame` por jogador. A cada quadro ele avisa o progresso, que vira o anel da contagem.
4. O serviço passa os quadros de cada jogador para `evaluateSign` no domínio, com o perfil do nível escolhido.
5. O domínio devolve as estrelas, se acertou e o retorno do que corrigir. `recordRound` aplica pontos, sequência e bônus.
6. A view mostra a revelação. O juiz pode inverter qualquer resultado com um toque (`toggleCorrect`).

## Fluxo no modo online

Cada celular reconhece o próprio sinal e envia só o resultado. O anfitrião é o dono do estado da partida (`OnlineMatch`) e o transmite aos outros. Toda mensagem recebida passa por `parseRoomMessage` em `room-message.model.ts` antes de ser usada, e só o anfitrião muda o estado. Os tipos de mensagem são `hello`, `state`, `score` e `refused`. Mais detalhes na [decisão 7](../decisoes/0007-modo-online.md).

## Worker da pesquisa

O Worker em `worker/` segue o mesmo desenho: `research-api.service.ts` tem as regras das rotas, `research-store.port.ts` é a porta, e `d1-research-store.adapter.ts` fala com o banco D1. Ver [Modo pesquisa](Modo-pesquisa.md).
