# Modo pesquisa

O modo pesquisa conduz o estudo de validação ([decisões 9](../decisoes/0009-plano-de-validacao.md), [10](../decisoes/0010-coleta-de-dados-da-pesquisa.md) e [11](../decisoes/0011-pesquisa-em-uma-visita.md)). Como conduzir o estudo com participantes, do banco de dados à análise, está no [guia da pesquisa](../guia-da-pesquisa.md). Esta página descreve o código.

## Entrada

Só pelo link pessoal `#/research?p=CÓDIGO`. O código do participante é pseudônimo, gerado por `npm run participants -- <quantidade> <url do site>`, e conferido por `participant-code.model.ts`. Sem um código válido, a tela mostra que o link não é válido.

## Jornada (`research-journey.model.ts`)

Uma visita de cerca de 15 minutos, em três etapas:

| Etapa | Passos |
| --- | --- |
| `pretest` | teste de produção, teste de recepção |
| `session` | uma partida do Desafio de Sinais, com o baralho de Ciências e janela de 5 s |
| `posttest` | teste de produção, teste de recepção, questionário |

- **Antes de começar:** vem o consentimento. Quem recusa ou não atende aos critérios termina ali (`declined` ou `ineligible`).
- **Onde a jornada fica:** no `localStorage` (`LocalStorageJourneyStore`), então recarregar a página continua de onde parou.
- **Botão Voltar:** fica escondido durante as etapas.
- **Nível:** a pesquisa não usa as configurações de baralho e nível do jogador.

## Testes

- **Produção** (`production-test.*`): o participante vê a palavra e faz o sinal. O reconhecimento dá as estrelas e cada parâmetro.
- **Recepção** (`reception-test.*`): o participante vê o vídeo de um sinal e escolhe a palavra. Os trechos de cada vídeo estão em `reception-sign-clips.data.ts` e podem ser conferidos em `#/research-videos` no ambiente de desenvolvimento.
- **Questionário** (`questionnaire.model.ts`): as 10 perguntas do SUS (escala de usabilidade), 4 perguntas sobre diversão, vontade de jogar de novo, aprendizagem percebida e justiça das estrelas, todas de 1 a 5, e 2 respostas abertas sobre o que ajudou e o que atrapalhou, com até 1000 caracteres.

## Eventos (`research-event.model.ts`)

Cada evento leva o código do participante, a etapa, o horário e a tentativa. Os tipos são:

- `consent_given`, `session_started` e `session_ended`;
- `production_scored`, `reception_answered` e `card_attempted`;
- `questionnaire_answered`;
- `capture_performance`, com os quadros por segundo e o tempo médio de processamento.

Nenhum evento leva imagem, ponto da mão ou dado da câmera.

## Envio

- **Fila:** os eventos entram numa fila no aparelho (`research-queue.model.ts`). O `HttpResearchLog` envia a fila para `POST /api/research/events`.
- **Quando envia:** ao voltar a conexão e quando a página fica escondida, além de tentar de novo depois de uma falha.
- **Quando apaga:** um evento só sai da fila quando o Worker o aceita ou o recusa de vez.

## Worker e banco

- **Código:** `worker/research-log.worker.ts` é a entrada. As regras das rotas ficam em `research-api.service.ts`, e o acesso ao banco em `d1-research-store.adapter.ts`, atrás da porta `research-store.port.ts`.
- **Rotas:**
  - `POST /api/research/events` grava os eventos válidos;
  - `GET /api/research/export` devolve tudo em CSV (`research-csv.util.ts`) e exige `Authorization: Bearer <token>`.
- **Token da exportação:** fica só no segredo `RESEARCH_EXPORT_TOKEN` do Worker. Ele nunca vai para o repositório.
- **Tabela:** `research_events`, criada em `migrations/0001_create_research_events.sql`. Ela tem id, código do participante, etapa, tipo, horário do evento, horário de chegada e o conteúdo em JSON.
