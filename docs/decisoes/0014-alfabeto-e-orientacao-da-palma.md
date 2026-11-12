# 14. Baralho do alfabeto e orientação da palma

**Situação:** aceita, em 11/11/2026. A orientação da palma foi implementada em 12/11/2026. O baralho do alfabeto ainda não.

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

**Orientação da palma.** A palma passa a ser classificada em para a frente, para trás, para o lado, para cima ou para baixo, calculada pelos pontos 3D da mão. Ela vira um critério opcional da configuração de mão: as letras que precisam dela informam a orientação. As cartas de Ciências continuam sem esse critério, porque o glossário não informa a orientação. Cada letra ganha testes de quase acerto, como exige a skill `sign-recognition-precision`.

**Como a palma é calculada**, em `src/domain/recognition/hand.model.ts`:

- O jogo calcula a direção perpendicular à palma pelo produto vetorial entre os vetores do punho até a base do indicador e do punho até a base do mínimo, nos pontos 3D da mão.
- O maior componente dessa direção decide a orientação: para a câmera é "para a frente", para quem sinaliza é "para você", para cima, para baixo ou para o lado.
- Uma regra de configuração de mão pode exigir uma orientação. Com a orientação errada, a mão não é aceita, mesmo com todos os dedos certos, e o retorno diz "Palma deveria estar para a frente", por exemplo.

**Para a frente e para você dependem do rótulo da mão.** Na imagem, uma mão direita com a palma para a câmera e uma mão esquerda mostrando o dorso ficam com o mesmo desenho: polegar de um lado, mínimo do outro. Só o rótulo de direita ou esquerda do MediaPipe separa os dois casos, e a profundidade não ajuda. Se o rótulo trocar por um quadro, a palma passa de "para a frente" a "para você". Antes de o alfabeto usar a palma, vale exigir que a orientação se mantenha por alguns quadros seguidos. Para cima, para baixo e para o lado não dependem do rótulo da mesma forma.

**Suposição a conferir no celular.** O MediaPipe identifica a mão como direita ou esquerda supondo uma imagem espelhada, como a de uma câmera de selfie. O jogo envia a imagem sem espelhar, então o rótulo vem trocado em relação à mão real. O cálculo da palma depende desse lado e está isolado na função `palmSideSign`. Se a palma aparecer invertida num teste real ("para você" quando está para a frente), basta inverter essa função.

**Cartas e aprendizado.** A carta mostra a letra grande, por exemplo "A", no lugar da figura. A revelação e a aba do alfabeto em "Aprender os sinais" mostram o trecho do vídeo daquela letra.

**Revisão por um fluente.** As regras de cada letra e os trechos do vídeo são revisados por uma pessoa fluente em Libras antes de valerem como base de acurácia.

**Autorização.** O autor do TCC informou em 11/11/2026 que tem a autorização da autora para usar o material.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Só as letras sem movimento e sem orientação da palma | O autor quer o alfabeto completo nesta versão. |
| Vídeo "Alfabeto em Libras", de 26 s | É rápido demais para iniciantes, cerca de 1 s por letra. |
| Imagens com licença aberta de outras fontes | O material da própria Librateca existe, está autorizado e é o usado na disciplina de Libras da UFABC. |
| Ilustrações próprias | Exigiriam revisão de alguém fluente para cada mão desenhada. |

## Consequências

- O reconhecedor ganha um parâmetro novo, a orientação da palma, que pode ser estendido a outros sinais quando houver dados de orientação.
- O baralho do alfabeto vira a base para medir a acurácia, como sugeriu o pesquisador.
- As regras das letras são interpretação do autor até a revisão por um fluente.
