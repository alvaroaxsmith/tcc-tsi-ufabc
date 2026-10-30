# 11. Pesquisa em uma visita de 15 minutos

**Situação:** aceita, em 30/10/2026. Substitui o desenho temporal da fase 1 da [decisão 9](0009-plano-de-validacao.md).

## Contexto

O desenho da decisão 9 levava cerca de 10 dias e 4 visitas: o teste inicial e a primeira sessão de jogo num dia, mais duas sessões em dias diferentes, o teste final e, 7 dias depois, o teste de memória. O autor achou o intervalo grande demais. Cada volta ao link é uma chance de desistência, e pedir a mesma pessoa em 4 dias diferentes reduz quem aceita participar.

Requisito do autor: **a pesquisa inteira deve levar no máximo 15 minutos, numa única visita**, mantendo o teste de produção nos testes, os 10 termos do deck e o questionário completo.

Nenhum participante tinha começado quando o desenho mudou. O banco de produção estava vazio em 30/10/2026.

## Decisão

**Uma visita, sem esperas.** As etapas seguem uma depois da outra:

| Etapa | Conteúdo | Tempo estimado |
| --- | --- | --- |
| Consentimento | Termo `v2`, 18 anos ou mais, não sabe Libras | 1 min |
| Teste inicial | Produção dos 10 termos, depois recepção dos 10 | cerca de 3 min |
| Jogo | 1 partida de 10 cartas, cada termo uma vez | cerca de 4 a 5 min |
| Teste final | Produção, recepção e o questionário completo da decisão 9 | cerca de 6 min |
| **Total** | | **cerca de 14 a 15 min** |

**Janela de 5 segundos na pesquisa.** No modo pesquisa, a pessoa tem 5 segundos para fazer cada sinal, nos testes e no jogo. O jogo normal continua com 8 segundos. Para um adulto, 5 segundos bastam, porque o reconhecedor exige 450 ms de mão mantida ([decisão 5](0005-precisao-do-reconhecimento.md)).

**Exposição aos sinais.** Cada sinal aparece em vídeo no teste inicial de recepção e na revelação de cada carta do jogo. A pessoa vê cada sinal pelo menos duas vezes antes do teste final.

**Sem "Rever os sinais".** O teste final vem logo depois do jogo. Rever os vídeos no meio tomaria tempo e mostraria os sinais logo antes do teste. A opção sai do modo pesquisa, e o evento `learn_video_played` deixa de existir. A tela "Aprender os sinais" continua no jogo normal.

**Interrupções.** Quem sai no meio volta pelo mesmo link e retoma da etapa em que parou, como nova tentativa dessa etapa. As etapas concluídas ficam guardadas. Todo evento de uma etapa leva o número da tentativa (`attempt`), para a análise separar as tentativas sem depender dos horários.

**Teste inicial só na tentativa 1.** Quem recomeça o teste inicial já viu os vídeos da recepção na primeira tentativa, então o teste deixa de medir o que a pessoa sabia antes. A análise usa o teste inicial só na tentativa 1, e quem não a concluiu fica fora da medida principal.

**Seta de voltar escondida durante as etapas.** Um toque sem querer na seta faria a pessoa perder a etapa e, no teste inicial, sair da análise. A seta some durante os testes e a partida e volta no consentimento e na tela final.

**Conferência dos vídeos.** O servidor de desenvolvimento (`npm run dev`) tem a página `#/research-videos`, com os 10 vídeos da recepção começando no ponto configurado. Ela não existe no site publicado.

**Termo de consentimento `v2`.** Ele diz que a pesquisa é feita uma única vez, em cerca de 15 minutos.

**Piloto antes do estudo.** O autor aplica a pesquisa em 2 ou 3 pessoas antes do estudo. Cada evento registra o horário, então o tempo de cada etapa sai da exportação. Se sobrar ou faltar tempo, mudar o número de cartas exige alterar o código e registrar uma nova decisão.

**Análise.** A medida principal continua sendo a recepção, agora do teste inicial contra o final, pelo teste de Wilcoxon pareado com tamanho do efeito. A produção também é comparada do teste inicial para o final. A SUS e o questionário seguem a decisão 9.

## Pendências com a orientadora

Estas respostas estão em aberto. O projeto segue supondo que ela aprova:

- Se a fase 1 com adultos precisa ir ao Comitê de Ética em Pesquisa.
- A aprovação do texto do termo `v2`.
- A versão validada da SUS em português que o TCC vai citar.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Manter o desenho de 4 visitas | Longo demais para o participante. |
| Duas visitas, com teste de memória 48 horas depois | O autor quer uma visita só. |
| Testes só de recepção e 6 termos | O autor quer manter a produção nos testes e os 10 termos. |
| Questionário reduzido | O autor quer manter o questionário completo. |
| Três sessões de jogo seguidas | Não cabem em 15 minutos com os testes completos. |

## Consequências

- O estudo mede aprendizagem imediata, não retenção.
- O jogo vira uma exposição curta, com uma carta por termo. O ganho esperado do teste inicial para o final é menor, e o TCC precisa apresentá-lo como efeito de curto prazo.
- As estimativas de tempo vêm de cálculo, não de medida. O piloto confirma ou ajusta.
- A validação do reconhecedor com avaliadores surdos e o teste de usabilidade com crianças continuam como na decisão 9.
