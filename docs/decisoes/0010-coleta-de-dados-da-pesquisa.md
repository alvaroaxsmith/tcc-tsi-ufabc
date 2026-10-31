# 10. Coleta de dados da pesquisa com um servidor próprio

**Situação:** aceita, em 22/10/2026. Implementada em 22/10/2026. Banco D1 `science-signs-research` criado, com a tabela e o token de exportação configurados, em 30/10/2026.

## Contexto

O plano de validação da [decisão 9](0009-plano-de-validacao.md) é remoto. Os eventos de cada participante precisam chegar ao autor. Até aqui, o projeto não tinha servidor ([decisões 7](0007-modo-online.md) e [8](0008-hospedagem-na-cloudflare.md)) e nenhum dado saía do aparelho além do que é trocado entre jogadores do modo online.

## Decisão

**Modo pesquisa, desligado por padrão.** A coleta só acontece quando o jogo é aberto pelo link pessoal do participante, com o código no endereço (`#/research?p=K7M2QXAB`). O código tem 8 letras e números, sem caracteres que se confundem. Sem o código, o jogo funciona como antes e não envia nada. As sessões com crianças da decisão 9 usam o jogo sem código.

Assim que a tela da pesquisa abre, o código sai do endereço e fica guardado só naquela aba do navegador. O motivo é que o player do YouTube recebe o endereço da página, e o código não deve chegar a ele.

**Jornada guiada.** O link abre a jornada numa única visita, sem esperas: consentimento (termo `v2`), teste inicial, uma partida e teste final com o questionário, como define a [decisão 11](0011-pesquisa-em-uma-visita.md).

**Eventos.** Todo evento leva o código do participante, a etapa e o horário. Só são registrados eventos que respondem ao objetivo:

| Evento | Dados |
| --- | --- |
| `consent_given` | Versão do termo |
| `session_started` / `session_ended` | Etapa: `pretest`, `session` ou `posttest`, e o número da tentativa |
| `reception_answered` | Termo, opção escolhida, acerto, tempo de resposta |
| `production_scored` | Termo, estrelas do reconhecedor, nota de cada parâmetro |
| `card_attempted` | Termo, estrelas dadas pelo reconhecedor, posição da carta na partida (1 a 10) |
| `questionnaire_answered` | Item, resposta |
| `capture_performance` | Quadros por segundo e milissegundos de inferência |

Os eventos de etapa (`reception_answered`, `production_scored`, `card_attempted`, `questionnaire_answered` e `capture_performance`) também levam o número da tentativa (`attempt`).

Não há registro de cliques genéricos, rolagem, imagem nem landmarks.

**Quem não pode participar não envia nada.** Quem recusa o termo, tem menos de 18 anos ou já sabe Libras vê uma mensagem de agradecimento, e nenhum evento sai do aparelho, nem o de consentimento. Por isso o `consent_given` só leva a versão do termo.

**Vídeos do teste de recepção.** Todo vídeo do Glossário Librateca começa com uma vinheta que mostra o nome do termo, e o player do YouTube mostra o título do vídeo, como "Célula - Sinal". No teste de recepção, isso entregaria a resposta. Por isso, o teste usa a API de iframe do YouTube para tocar, em repetição, só o trecho do sinal de cada vídeo. O trecho de cada termo está em `src/adapters/driving/web/research/reception-sign-clips.data.ts`.

Os vídeos têm dois formatos. Sete deles (Célula, Coração, Calor, Folha, Corpo Humano, Floresta Tropical e Molécula) têm de 11 a 14 segundos, com uma vinheta de cerca de 3 segundos com o nome do termo no começo e cartões de crédito no fim. Os outros três (Sistema Solar, Fotossíntese e Vertebrado) têm de 3 a 5 segundos e mostram só o sinal. Os trechos foram medidos em 31/10/2026, quadro a quadro, e o player volta ao início do trecho antes de chegar aos créditos ou ao fim do vídeo. Assim, a tela final do YouTube, com miniaturas de outros vídeos, nunca aparece.

O player é quadrado, com o vídeo no centro e uma faixa preta em cima e outra embaixo. O YouTube mostra o título do vídeo e os botões "Mais vídeos" nessas faixas, e as duas ficam cobertas. O vídeo fica coberto até começar a tocar, e uma camada impede cliques que abririam o YouTube.

**Armazenamento.** Um Cloudflare Worker com banco D1 (SQLite), no plano gratuito e na mesma conta que já hospeda o jogo.
- O endereço de escrita só aceita lotes de eventos. Cada evento é validado contra o formato esperado, e o que não confere é descartado.
- O IP e o navegador de quem envia não são gravados.
- Um endereço de exportação, protegido por um token secreto que só o autor tem, devolve todos os eventos em CSV. A análise é feita em planilha ou em Python. Não há painel no app.

**Envio.** No aparelho, os eventos entram numa fila guardada no navegador e são enviados em lotes de até 50. Cada evento tem um identificador único, e o banco ignora um evento repetido, então reenviar não duplica dados. O lote só sai da fila quando o Worker o aceita ou o recusa como inválido (respostas 400 e 413). Em qualquer outra falha, como falta de internet ou o Worker fora do ar, a fila espera 30 segundos e tenta de novo. Ela também tenta ao voltar a internet, ao fechar a página e na próxima vez que o jogo abrir.

**Arquitetura.** As portas `ResearchLog` e `JourneyStore` ficam em `src/application/ports`, com adapters em `src/adapters/driven/browser` e fakes nos testes. O formato dos eventos, a validação, a jornada e os testes ficam no domínio, em `src/domain/research`, e são usados tanto pelo jogo quanto pelo Worker. O Worker fica na pasta `worker/`, e a tabela do banco em `migrations/`.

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
- O teste de recepção carrega o script da API de iframe do YouTube, de `youtube.com`. Os vídeos continuam sendo exibidos por `youtube-nocookie.com`.
- O endereço de escrita é público. Uma pessoa mal-intencionada poderia enviar eventos falsos com códigos inventados. A análise só considera códigos que constam na planilha do autor.
