# 13. Enquadramento da câmera, Laboratório ao vivo e retorno específico

**Situação:** aceita, em 11/11/2026. Implementada em 12/11/2026.

## Contexto

O pesquisador da UFABC usou a tela "Laboratório" e apontou três dificuldades:

- O resultado aparece embaixo da câmera, e a pessoa precisa rolar a página a todo momento.
- A avaliação só acontece depois de uma gravação de tempo fixo, quando seria melhor ajustar o sinal vendo o resultado ao mesmo tempo.
- O retorno não diz em que ponto o sinal está errado. Essa foi a principal dificuldade dele.

Ele também sugeriu pedir ao usuário uma distância e um enquadramento na câmera.

## Decisão

**Enquadramento**, em todas as telas com câmera, inclusive a pesquisa:

- Uma silhueta tracejada de cabeça e ombros sobre a imagem mostra a posição ideal, com a área onde as mãos devem ficar. No "Jogar aqui", há uma silhueta para cada jogador.
- *Acrescentado em 17/11/2026:* a silhueta some quando o rosto fica bem enquadrado por 0,75 s, para não cobrir a imagem durante o jogo. Ela volta se o rosto ficar fora do enquadramento por 3 s seguidos. "Bem enquadrado" usa o mesmo critério dos avisos: o rosto foi encontrado, está na distância certa e no lugar certo. Faltar as mãos não traz a silhueta de volta. Os tempos usam o horário de cada quadro (`updateGuide` em `framing.model.ts`).
- Na primeira vez que a câmera abre, o jogo mostra dicas: fundo liso e neutro, luz de frente, roupa lisa de cor diferente da pele, celular apoiado na altura do peito, a cerca de 1 metro.
- Avisos ao vivo, calculados pelo tamanho e pela posição do rosto e das mãos: "Fique de frente para a câmera", "Chegue mais perto", "Afaste-se um pouco", "Centralize o rosto no contorno" e "Mostre as mãos para a câmera".

**Como os avisos são calculados**, em `src/domain/recognition/framing.model.ts`:

| Aviso | Regra |
| --- | --- |
| Chegue mais perto | O rosto ocupa menos de 9% da altura da imagem |
| Afaste-se um pouco | O rosto ocupa mais de 32% da altura da imagem |
| Centralize o rosto | O centro do rosto fica a mais de 18% da largura da imagem do lugar do jogador, ou fora da faixa de 12% a 50% da altura |
| Mostre as mãos | Nenhuma mão aparece, só durante a gravação |

O aviso só muda depois de se manter igual por 0,75 s, para o texto não piscar. Um rosto só conta se estiver entre os maiores, um por jogador, para que alguém ao fundo não gere aviso. As dicas aparecem uma vez por sessão, só quando a câmera abre fora de uma rodada, e somem ao começar a gravação. O aviso das mãos aparece só durante a gravação, porque a prévia da câmera detecta só rostos para economizar bateria ([decisão 4](0004-economia-de-processamento.md)). Ele pede "as mãos", e não "as duas mãos", porque há sinais feitos com uma mão só.

**Laboratório em dois modos:**

| Modo | Como funciona |
| --- | --- |
| Praticar (padrão) | A pessoa escolhe o sinal, e a câmera analisa continuamente os últimos 3 segundos. Configuração de mão, local e movimento acendem quando aparecem, com o retorno específico mudando ao vivo. Quando os três acendem, aparece "Acertou!". O resultado fica ao lado da câmera, sem rolar a página. |
| Registrar tentativa | Um botão grava 5 segundos e mostra o resultado nos níveis Fácil e Normal ([decisão 12](0012-baralhos-e-niveis.md)), lado a lado. É o que serve para medir a acurácia com avaliadores. |

No modo praticar, a detecção de mãos fica ligada o tempo todo, mas só enquanto o Laboratório está aberto e visível. Isso gasta mais bateria do que hoje.

**Retorno específico.** O jogo diz o que errou em cada parâmetro, por exemplo:

- "Anelar deveria estar fechado" ou "polegar deveria tocar os dedos";
- "Mão abaixo do queixo. Esperado: cabeça";
- "Movimento detectado: reto. Esperado: circular".

Os dados já existem nas regras de reconhecimento. O retorno aparece no Laboratório e na revelação do Desafio, mas **nunca no modo pesquisa**, para não mudar a intervenção do estudo.

**Como o retorno é montado**, em `src/domain/recognition/sign-feedback.model.ts`. Só entram os parâmetros que falharam, nesta ordem:

| Situação | Retorno |
| --- | --- |
| Nenhuma mão apareceu | "A câmera não viu suas mãos" |
| Sinal de duas mãos feito com uma | "Use as duas mãos" |
| A forma da mão apareceu, mas por pouco tempo | "A mão está certa. Segure a forma um pouco mais" |
| A forma da mão está errada | Um item por dedo, polegar ou abertura fora da regra, comparando com a pose mais parecida que a câmera viu |
| Local errado | Os locais esperados e os detectados |
| Movimento errado | Os movimentos esperados e os detectados |

O Laboratório mostra até 3 itens, e a revelação do Desafio até 2 por jogador. No modo online, cada jogador vê só o próprio retorno.

Desde 12/11/2026, a revelação mostra o retorno a todo jogador que ficou abaixo de 3 estrelas, mesmo quando acertou com 2, para dizer o que faltou. No Laboratório, a "Semelhança da mão" compara os dedos, o polegar e a abertura com a regra, sem contar a palma nem as partes exatas das letras. O ✓ ou ✗ ao lado diz se a mão passou. Assim, uma mão certa com a palma errada aparece com semelhança alta, um ✗ e a dica da palma.

**Prática ao vivo.** O Laboratório guarda os quadros dos últimos 3 segundos e reavalia no máximo a cada 250 ms, no nível escolhido em "Baralhos e nível". A tentativa registrada dura 5 segundos, depois de uma contagem de 3.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Laboratório só ao vivo | Perde a tentativa registrada, necessária para medir a acurácia. |
| Avaliação ao vivo também no Desafio | O Desafio é um jogo por rodadas, e a janela de tempo faz parte dele. |
| Retorno específico também na pesquisa | Mudaria o que o participante recebe no meio da coleta. |

## Consequências

- O Laboratório vira a ferramenta de prática e de medição da acurácia.
- O retorno específico depende de regras explicáveis, o que reforça a escolha da [decisão 2](0002-reconhecimento-por-parametros.md) por regras em vez de um classificador.
