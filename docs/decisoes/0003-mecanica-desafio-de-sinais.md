# 3. Mecânica do Desafio de Sinais

**Situação:** aceita, em 15/10/2026. Substitui o jogo da memória da primeira versão.

## Contexto

O jogo da memória da primeira versão não combinava o sinal feito na câmera com as imagens das cartas da forma esperada. A mecânica pedida é a de um jogo de tabuleiro com um deck de cartas viradas para baixo, em que todos os jogadores presentes sinalizam ao mesmo tempo.

## Decisão

1. A partida usa um **deck curto**: 6 cartas sorteadas entre os 10 termos, com no máximo 8. Isso mantém a partida em poucos minutos.
2. A cada rodada, **uma carta é virada** e mostra a imagem e a palavra.
3. **Todos os jogadores têm 8 segundos** para fazer o sinal ao mesmo tempo, na frente da mesma câmera. A janela começou com 5 segundos e foi ampliada, veja a revisão abaixo.
4. Depois do tempo, o jogo **revela o sinal correto**, com o vídeo do glossário e as dicas de mão, local e movimento, e mostra **quem acertou**.
5. **Pontuação:** cada estrela vale 1 ponto. Quem acerta várias cartas seguidas ganha um bônus que cresce: +1 na segunda seguida, +2 na terceira, e assim por diante. Um erro zera a sequência.
6. **Juiz por toque:** na revelação, qualquer resultado pode ser corrigido com o botão "Corrigir". Um aceite do juiz vale no mínimo 2 estrelas. Uma recusa vale 0. Se a câmera não funcionar, a rodada abre direto na revelação para o juiz decidir.

**Vários jogadores na mesma câmera:** o detector de rosto encontra cada pessoa. Cada mão é ligada ao rosto mais próximo. Os jogadores são numerados da esquerda para a direita, como aparecem na tela espelhada. Cabem de 1 a 4 jogadores.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Jogo da memória com confirmação por sinal | Foi a primeira versão. Não seguia a mecânica pedida. |
| Um celular por jogador, em rede | Exigiria sincronizar aparelhos e um servidor de sinalização. Fica para uma etapa futura. |
| Vez de cada jogador, um por rodada | Deixa a partida lenta e tira a disputa simultânea. |

## Consequências

- A câmera precisa enquadrar todos os jogadores com o rosto e as mãos visíveis. Com 3 ou 4 jogadores, o celular precisa ficar mais longe, em um suporte.
- O bônus por sequência recompensa a constância e não só a velocidade, o que combina com o objetivo de aprendizagem.
- O juiz por toque cumpre a regra de acessibilidade de que uma falha da câmera nunca bloqueia o jogo.

## Revisão em 15/10/2026: janela de 5 para 8 segundos

A janela foi ampliada a pedido do autor do projeto. Ela também combina com a decisão 5, que passou a exigir 450 ms de mão mantida e a descartar o movimento de preparação, o que consome parte da janela. Com 8 segundos, a criança tem tempo de ver a carta, levantar as mãos, formar a configuração e fazer o movimento. O custo de processamento cresce na mesma proporção, porque a câmera só processa as mãos durante a janela.
