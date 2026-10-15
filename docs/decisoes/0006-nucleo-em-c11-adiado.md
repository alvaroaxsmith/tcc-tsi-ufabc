# 6. Núcleo de reconhecimento em C11 e WebAssembly adiado

**Situação:** rejeitada por enquanto, em 15/10/2026.

## Contexto

A mesma análise feita com o Gemini propôs reescrever o reconhecimento em C11, compilado para WebAssembly, mantendo a interface em TypeScript. Os argumentos eram desempenho, menos coleta de lixo, calibração em massa com testes nativos e portabilidade para aplicativos nativos.

## Medição

| Etapa | Custo |
| --- | --- |
| MediaPipe, por quadro da câmera | 19 ms |
| Avaliação completa de uma rodada, por jogador | 0,55 ms |

A avaliação roda uma vez por rodada. A medição usou a janela original de 5 segundos, com cerca de 75 quadros, e 4 jogadores gastaram cerca de 2 ms por rodada. Com a janela atual de 8 segundos, a estimativa é de cerca de 3,5 ms por rodada. O custo do jogo está no MediaPipe, que já é código C++ compilado para WebAssembly.

## Decisão

Manter o reconhecimento em TypeScript.

| Argumento | Avaliação |
| --- | --- |
| Desempenho | O ganho seria de menos de 1 ms por rodada. |
| Coleta de lixo | Uma rodada cria poucos milhares de objetos a cada 8 segundos, sem efeito perceptível. |
| Calibração em massa | Calibrar exige gravações de pessoas reais, não milhões de mãos sintéticas. O TypeScript já avalia milhares por segundo. |
| Portabilidade | É um ganho real, mas só se o jogo virar um aplicativo nativo, o que não está no escopo do TCC. |

## Consequências

- O projeto evita um compilador a mais, uma fronteira binária entre TypeScript e C e um gerador de código para manter os catálogos iguais nas duas linguagens.
- A decisão pode ser revista se o jogo for portado para um aplicativo nativo ou se uma medição em celular real mostrar o avaliador como gargalo.
