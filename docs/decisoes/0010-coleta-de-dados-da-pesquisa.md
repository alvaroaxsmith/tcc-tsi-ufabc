# 10. Coleta de dados da pesquisa com um servidor próprio

**Situação:** aceita, em 22/10/2026. Ainda não implementada.

## Contexto

O plano de validação da [decisão 9](0009-plano-de-validacao.md) é remoto. Os eventos de cada participante precisam chegar ao autor. Até aqui, o projeto não tinha servidor ([decisões 7](0007-modo-online.md) e [8](0008-hospedagem-na-cloudflare.md)) e nenhum dado saía do aparelho além do que é trocado entre jogadores do modo online.

## Decisão

**Modo pesquisa, desligado por padrão.** A coleta só acontece quando o jogo é aberto pelo link pessoal do participante, com o código no endereço (`?p=K7M2QX`). Sem o código, o jogo funciona como antes e não envia nada. As sessões com crianças da decisão 9 usam o jogo sem código.

**Jornada guiada.** O link abre a jornada em etapas: consentimento, pré-teste, sessões de jogo 1 a 3, pós-teste com o questionário e retenção. Cada etapa libera a seguinte segundo os prazos da decisão 9.

**Eventos.** Todo evento leva o código do participante, a etapa e o horário. Só são registrados eventos que respondem ao objetivo:

| Evento | Dados |
| --- | --- |
| `consent_given` | Versão do termo, idade de 18 anos ou mais, se sabe Libras |
| `session_started` / `session_ended` | Etapa: pré, sessão 1 a 3, pós ou retenção |
| `reception_answered` | Termo, opção escolhida, acerto, tempo de resposta |
| `production_scored` | Termo, estrelas do reconhecedor, nota de cada parâmetro |
| `learn_video_played` | Termo, número da repetição |
| `card_attempted` | Termo, estrelas, número da tentativa na partida |
| `questionnaire_answered` | Item, resposta |
| `capture_performance` | Quadros por segundo e milissegundos de inferência |

Não há registro de cliques genéricos, rolagem, imagem nem landmarks.

**Armazenamento.** Um Cloudflare Worker com banco D1 (SQLite), no plano gratuito e na mesma conta que já hospeda o jogo.
- O endereço de escrita só aceita lotes de eventos. Cada evento é validado contra o formato esperado, e o que não confere é descartado.
- O IP e o navegador de quem envia não são gravados.
- Um endereço de exportação, protegido por um token secreto que só o autor tem, devolve todos os eventos em CSV. A análise é feita em planilha ou em Python. Não há painel no app.

**Envio.** No aparelho, os eventos entram numa fila guardada no navegador e são enviados em lote. Se a internet cair, o envio é tentado de novo depois.

**Arquitetura.** Uma porta `ResearchLogPort` em `src/application/ports`, um adapter para o Worker em `src/adapters/driven` e uma fake nos testes. O formato dos eventos e a jornada ficam no domínio.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Google Forms ou Planilhas | Não é de código aberto e não registra a jornada como eventos. |
| Umami ou Plausible | São de código aberto, mas contam visitas, e não respostas e notas por participante. |
| Google Analytics ou Tag Manager | Rastreiam por terceiros, usam cookies e não são de código aberto. |
| Supabase | Exige outra conta, e o plano gratuito pausa projetos parados. |
| Exportar um arquivo do aparelho no fim de cada sessão | Funciona em estudo presencial, mas é trabalhoso e frágil para o participante remoto. |

## Consequências

- **O projeto passa a ter um servidor**, usado só no modo pesquisa. A regra "sem servidor" das regras de engenharia vale para o jogo, mas não para a coleta da pesquisa.
- A promessa "nenhuma imagem sai do aparelho" continua valendo. Fora do modo pesquisa, nenhum dado sai do aparelho além do que o modo online já troca.
- O Worker é mais uma peça fora do requisito de código aberto, como a hospedagem da decisão 8.
- O endereço de escrita é público. Uma pessoa mal-intencionada poderia enviar eventos falsos com códigos inventados. A análise só considera códigos que constam na planilha do autor.
