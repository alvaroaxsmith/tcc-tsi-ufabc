# 14. Baralho do alfabeto e orientação da palma

**Situação:** aceita, em 11/11/2026. A orientação da palma e o baralho do alfabeto foram implementados em 12/11/2026. A fonte do alfabeto mudou na implementação, como explica a seção "Troca da fonte".

## Contexto

O pesquisador da UFABC sugeriu partir do alfabeto em Libras como base para medir a acurácia e depois escalar para sinais mais complexos. O autor decidiu incluir o alfabeto nesta versão, como o baralho de nível iniciante e padrão do jogo ([decisão 12](0012-baralhos-e-niveis.md)).

O Glossário Librateca não tem o alfabeto manual: a busca por letra lista palavras, e não existe verbete "alfabeto" nem "letra". O canal da Kate Kumada no YouTube tem dois vídeos com o alfabeto completo:

| Vídeo | Duração | Origem |
| --- | --- | --- |
| "Ebook Libras para Iniciantes: Unidade 1 - Saiba mais - Alfabeto manual" | 55 s, cerca de 2 s por letra | Grupo SueLi, UFABC |
| "Alfabeto em Libras" | 26 s, cerca de 1 s por letra | Material para profissionais da saúde |

Algumas letras do alfabeto manual se distinguem pela orientação da palma, que o reconhecedor não conferia, e algumas têm movimento.

## Decisão

**Fonte.** O baralho usa o vídeo do e-book "Libras para iniciantes", que é mais lento, combina com o nível iniciante e é o material indicado pelo pesquisador. Cada letra é um trecho desse vídeo, tocado em repetição pela mesma técnica do teste de recepção ([decisão 10](0010-coleta-de-dados-da-pesquisa.md)), sem baixar nem hospedar nada. O trecho de cada letra é medido quadro a quadro.

**Todas as letras.** Cada letra vira um sinal do motor atual:

- a configuração de mão da letra, com a orientação da palma quando a letra precisar;
- o local "espaço neutro";
- o movimento "parado", ou o movimento da letra quando ela tiver, usando as famílias de movimento que já existem.

Assim, as 3 estrelas e a regra de acerto continuam as mesmas dos outros baralhos.

**Orientação da palma.** A palma passa a ser classificada em para a frente, para trás, para o lado, para cima ou para baixo, calculada pelos pontos da mão na imagem. Ela vira um critério opcional da configuração de mão: as letras que precisam dela informam a orientação. As cartas de Ciências continuam sem esse critério, porque o glossário não informa a orientação. Cada letra ganha testes de quase acerto, como exige a skill `sign-recognition-precision`.

**Como a palma é calculada**, em `src/domain/recognition/hand.model.ts`:

- O jogo calcula a direção perpendicular à palma pelo produto vetorial entre os vetores do punho até a base do indicador e do punho até a base do mínimo, nos pontos da mão na imagem, com a profundidade relativa que o MediaPipe estima para cada ponto.
- O maior componente dessa direção decide a orientação: para a câmera é "para a frente", para quem sinaliza é "para você", para cima, para baixo ou para o lado.
- Uma regra de configuração de mão pode exigir uma orientação. Com a orientação errada, a mão não é aceita, mesmo com todos os dedos certos, e o retorno diz "Palma deveria estar para a frente", por exemplo.

**Para a frente e para você dependem do rótulo da mão.** Na imagem, uma mão direita com a palma para a câmera e uma mão esquerda mostrando o dorso ficam com o mesmo desenho: polegar de um lado, mínimo do outro. Só o rótulo de direita ou esquerda do MediaPipe separa os dois casos, e a profundidade não ajuda. Se o rótulo trocar por um quadro, a palma passa de "para a frente" a "para você". Antes de o alfabeto usar a palma, vale exigir que a orientação se mantenha por alguns quadros seguidos. Para cima, para baixo e para o lado não dependem do rótulo da mesma forma.

**Correção de 15/11/2026: a palma estava invertida.** A primeira versão supunha que o MediaPipe trocava o rótulo de direita e esquerda numa imagem sem espelhar. No teste do autor num celular, a palma apareceu invertida. Para conferir, o reconhecedor do jogo foi rodado em 15 quadros do vídeo "Alfabeto em Libras", em que a sinalizante usa a mão direita e a direção da palma de cada letra é conhecida. O resultado:

- O MediaPipe rotula a mão direita da sinalizante como "Right". O rótulo corresponde à mão real, sem troca. Por isso todas as palmas para a câmera saíam como "para você". A função `palmSideSign` foi invertida.
- Os pontos 3D "do mundo" do MediaPipe erravam a palma de M, N, Q, L e V, apontando para cima ou para baixo. Os pontos da imagem acertaram todas. A palma passou a ser calculada pelos pontos da imagem. Os dedos continuam usando os pontos 3D.
- Com as duas mudanças, as 15 letras conferidas batem com o vídeo. Duas regras escritas pelo autor estavam erradas e foram corrigidas pelo vídeo: F tem a palma para a frente, e não para o lado, e P tem a palma para o lado, e não para baixo.
- Os pontos reais de A, B, C, M, Q e W ficaram guardados como teste em `tests/support/recorded-hands.fixture.ts`, para que a palma não volte a se inverter.

A câmera frontal do celular entrega a imagem sem espelhar, como o vídeo. O espelho que a pessoa vê na tela é só da exibição.

**Cartas e aprendizado.** A carta mostra a letra grande, por exemplo "A", no lugar da figura. A revelação e a aba do alfabeto em "Aprender os sinais" mostram o trecho do vídeo daquela letra.

**Revisão por um fluente.** As regras de cada letra e os trechos do vídeo são revisados por uma pessoa fluente em Libras antes de valerem como base de acurácia.

**Autorização.** O autor do TCC informou em 11/11/2026 que tem a autorização da autora para usar o material.

## Troca da fonte

Na implementação, os dois vídeos foram vistos quadro a quadro. O vídeo do e-book (`wlHuUHSsYkE`) não mostra as letras uma a uma: é uma pessoa explicando o alfabeto manual em Libras, em sinalização contínua, sem trecho que dê para recortar como uma letra. Só o vídeo "Alfabeto em Libras" (`mejVfgdIN0M`) mostra de A a Z em sequência, com fundo liso e a mão bem visível.

Em 12/11/2026 o autor escolheu o vídeo "Alfabeto em Libras". Para compensar a velocidade, de cerca de 0,8 s por letra, o trecho de cada letra toca em câmera lenta, na metade da velocidade, pelo próprio player do YouTube. O vídeo não tem a letra Ç, então o baralho tem 26 letras. O autor confirmou em 12/11/2026 que a autorização da autora cobre também esse vídeo.

## Como ficou o alfabeto

**Regras das letras.** Cada letra tem uma configuração de mão própria, em `src/domain/recognition/alphabet-handshapes.data.ts`, com os números 1001 (A) a 1026 (Z). Os trechos do vídeo e os movimentos ficam em `src/domain/glossary/alphabet-deck.data.ts`. Todas as letras ficam no espaço neutro. H e X têm giro do pulso, J e K têm movimento reto, e Z tem movimento de ida e volta. As outras letras são paradas.

**Regras exatas para as letras.** Nos sinais de ciências, um polegar ou uma abertura dos dedos diferentes só baixam a nota, para não frustrar as crianças. Nas letras, isso faria A aceitar S e U aceitar V. Por isso as regras das letras são exatas: quando a regra fala do polegar ou da abertura dos dedos, eles precisam estar certos. As regras de ciências não mudaram.

**Polegar dobrado sobre os dedos.** Com a mão fechada, a ponta do polegar dobrado fica perto das pontas dos dedos, e a câmera não separa "dobrado na palma" de "tocando a ponta dos dedos". As letras E, I, J, S e Z aceitam as duas posições, chamadas juntas de "dobrado sobre os dedos".

**Abertura dos dedos.** A abertura era medida entre o indicador e o mínimo, o que não serve quando o mínimo está fechado, como em U e V. Agora ela é medida entre o indicador e o último dedo que a regra não fecha: o médio (separados a partir de 10°), o anelar (16°) ou o mínimo (22°, como antes). Nos sinais de ciências esse dedo é sempre o mínimo, então nada mudou para eles.

**Palma mantida por vários quadros.** A recomendação de exigir a mesma orientação por alguns quadros seguidos já é cumprida: a palma faz parte da configuração de mão, e a mão precisa ficar certa por 250 ms no Fácil e 450 ms no Normal. Um quadro com a palma trocada desconta tempo, mas não zera a contagem.

**Letras que o jogo não separa.** Um teste confere todas as letras contra todas as outras com mãos sintéticas, inclusive com cada polegar, palma e abertura que a própria regra da letra permite. Estes pares são aceitos um pelo outro:

| Letras | Por quê |
| --- | --- |
| G e L | Mesmos dedos, polegar e palma. A câmera não mede o ângulo entre o polegar e o indicador. |
| H, K, R e U | Indicador e médio estendidos e juntos. A câmera não vê os dedos cruzados do R, e H e K diferem de U pelo movimento. |
| I e J | Diferem só pelo movimento. Um I feito para J ganha 2 estrelas, mão e local, e conta como certo. A terceira estrela exige o movimento. |
| N e P aceitos como H | H não tem regra de palma, porque a palma gira durante o sinal. |
| H aceito como N ou P | Um H feito com a palma para você fica igual a um N, e com a palma para o lado, igual a um P, pelo mesmo motivo. |
| F e T | Mesma regra: indicador curvado tocando o polegar, outros estendidos, palma para a frente. A câmera não vê se o indicador toca a ponta ou o meio do polegar. |

**Revisão pendente.** As regras foram escritas a partir do vídeo e não foram revisadas por uma pessoa fluente em Libras. Desde 15/11/2026, o jogo não mostra mais esse aviso nas telas, a pedido do autor; a revisão continua pendente.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Só as letras sem movimento e sem orientação da palma | O autor quer o alfabeto completo nesta versão. |
| Vídeo "Alfabeto em Libras", de 26 s | Descartado na decisão original por ser rápido demais. Acabou escolhido na implementação, tocado em câmera lenta, porque o vídeo do e-book não mostra as letras separadas. |
| Imagens com licença aberta de outras fontes | O material da própria Librateca existe, está autorizado e é o usado na disciplina de Libras da UFABC. |
| Ilustrações próprias | Exigiriam revisão de alguém fluente para cada mão desenhada. |

## Consequências

- O reconhecedor ganha um parâmetro novo, a orientação da palma, que pode ser estendido a outros sinais quando houver dados de orientação.
- O baralho do alfabeto vira a base para medir a acurácia, como sugeriu o pesquisador.
- As regras das letras são interpretação do autor até a revisão por um fluente.
