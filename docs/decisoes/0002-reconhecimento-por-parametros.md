# 2. Reconhecimento por parâmetros da Libras

**Situação:** aceita, em 15/10/2026. Substitui o reconhecimento por comparação com gravações de referência. Os limiares e as regras de tempo foram ajustados pela [decisão 5](0005-precisao-do-reconhecimento.md).

## Contexto

A primeira versão comparava o gesto do jogador com gravações de referência usando DTW, ou Dynamic Time Warping. Isso exigia várias gravações de cada sinal, feitas por quem sabe Libras, antes de o jogo funcionar.

O Glossário Librateca descreve cada variação de sinal por três parâmetros da fonologia da Libras: a configuração de mão, a locação e o movimento. Esses dados permitem conferir o gesto sem nenhuma gravação.

## Decisão

O jogo confere os três parâmetros no gesto de cada jogador. Cada parâmetro certo vale uma estrela.

1. **Configuração de mão.** O MediaPipe Hand Landmarker entrega 21 pontos de cada mão. O domínio calcula quanto cada dedo está estendido e onde está o polegar. Cada configuração de mão do deck foi descrita em regras no arquivo `src/domain/recognition/handshape-catalog.data.ts`, a partir das fotos do glossário. A mão é aceita quando a semelhança fica acima de 85% por um tempo mínimo, definido na decisão 5.
2. **Locação.** O MediaPipe Face Detector encontra o rosto. A posição da mão em relação ao rosto define a região: cabeça, pescoço, tronco ou espaço neutro. Duas mãos próximas contam como a locação "mãos".
3. **Movimento.** A trajetória do punho e a forma da mão ao longo do tempo indicam famílias de movimento: reto, circular, vai e volta, repetido, toque, aproximação, separação, mudança dos dedos e giro do pulso. Os 27 tipos de movimento do glossário foram agrupados nessas famílias em `src/domain/recognition/librateca-mapping.data.ts`.

**Regra de acerto:** o sinal está certo quando a configuração de mão está certa e pelo menos mais um parâmetro também está. A configuração de mão é obrigatória porque é o parâmetro que mais distingue os sinais. Sem essa exigência, um movimento circular com qualquer mão contaria como "Sistema Solar".

**Variações:** quando um termo tem várias formas de sinal, vale a forma em que o jogador foi melhor.

**Mão dominante:** é a mão que mais se move. Isso aceita pessoas canhotas e destras.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| DTW contra gravações de referência | Exige gravações de cada sinal antes de jogar. Foi a abordagem da primeira versão. |
| Fingerpose, regras de dedos prontas | É um projeto antigo e pouco mantido. As regras próprias ficam no domínio, testadas. |
| Gesture Recognizer treinado com a base LSWH100 | Seria mais preciso para a configuração de mão, mas exige um treino em Python. É um passo futuro possível. |

## Consequências

- Qualquer termo do glossário pode entrar no jogo, desde que as configurações de mão dele estejam no catálogo de regras.
- A conferência é tolerante. Ela não distingue sinais que compartilham os três parâmetros. Veja as [limitações conhecidas](../limitacoes-conhecidas.md).
- As regras foram testadas só com mãos sintéticas geradas no código. Os limiares precisam ser calibrados com crianças reais, usando a tela "Laboratório".
