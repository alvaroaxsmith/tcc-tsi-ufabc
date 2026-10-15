# 5. Precisão do reconhecimento contra falsos positivos

**Situação:** aceita, em 15/10/2026. Ajusta a [decisão 2](0002-reconhecimento-por-parametros.md).

## Contexto

Uma análise feita com o Gemini apontou sete causas possíveis de falsos positivos, quando o jogo aceita um sinal errado. Conferimos cada causa contra o código. Algumas já estavam resolvidas, outras eram reais, e uma não se aplicava porque o jogo não usa mais o detector de pose.

Na mesma época encontramos um defeito que congelava o vídeo da câmera durante o temporizador do Desafio. Testes de precisão feitos no Desafio antes dessa correção avaliaram uma imagem parada e precisam ser repetidos.

## Decisão

| Causa | Situação antes | Mudança |
| --- | --- | --- |
| Proporção da imagem distorcendo ângulos | Já corrigida no adaptador | A configuração de mão passa a usar os pontos em metros do MediaPipe, mais estáveis que os da imagem. |
| Dedos meio dobrados aceitos | Faixas sobrepostas e margem larga | As faixas de dedo ganharam intervalos entre si, a margem caiu de 0,2 para 0,1, e cada dedo precisa de no mínimo 60% de semelhança. Um dedo errado reprova a mão. |
| Movimento de preparação contado como sinal | Real | O movimento e o local só são medidos depois que a postura certa se firma por 120 ms. Levantar a mão até a posição não conta. |
| Mão que passa pela forma certa por acaso | Exigia 3 quadros | A mão precisa ficar na forma certa por 450 ms. O tempo cai duas vezes mais rápido quando a forma se perde. |
| Contagem por quadros | Variava com o aparelho | Todos os tempos usam a hora de cada quadro, e o resultado é o mesmo a 15 ou a 60 quadros por segundo. |
| Sinal de duas mãos feito com uma | Real | O jogo deduz dos dados do glossário se o sinal usa uma mão, duas iguais ou duas diferentes, e exige as duas quando for o caso. |
| Local liberado sem rosto | Real | Sem rosto detectado, nenhum local é concedido, exceto "mãos" quando as duas mãos estão juntas. |
| Orientação da palma | Não verificada | Adiada. O glossário não informa a orientação, e cada variação precisaria ser anotada por quem sabe Libras. |

Cada regra nova tem especificações de quase acerto, que precisam ser recusadas: dedos meio dobrados, só o movimento de preparação, forma que aparece por um instante, uma mão só num sinal de duas e local sem rosto.

As regras ficaram registradas para agentes de IA na skill `.claude/skills/sign-recognition-precision/SKILL.md`.

## Consequências

- O reconhecimento fica mais rígido. Isso reduz os falsos positivos, mas pode aumentar as recusas de sinais certos feitos por crianças. O botão "Corrigir" do juiz compensa esses casos.
- Os limiares novos foram verificados só com mãos sintéticas. Eles precisam ser conferidos no Laboratório com pessoas reais, que agora mostra por quanto tempo a mão foi mantida.
