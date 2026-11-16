# Reconhecimento de sinais

O jogo não compara vídeos nem usa um modelo treinado para cada sinal. Ele mede no gesto os três parâmetros da Libras que o Glossário Librateca descreve para cada sinal e confere cada um com regras escritas à mão. Os motivos estão nas decisões [2](../decisoes/0002-reconhecimento-por-parametros.md), [5](../decisoes/0005-precisao-do-reconhecimento.md) e [14](../decisoes/0014-alfabeto-e-orientacao-da-palma.md).

Antes de mudar qualquer regra ou limiar, leia a skill [`sign-recognition-precision`](../../.claude/skills/sign-recognition-precision/SKILL.md). Ela resume as regras que protegem contra falsos positivos.

## Do quadro da câmera ao `PlayerFrame`

1. **Câmera:** `BrowserCameraAdapter` abre a câmera frontal. A imagem enviada ao MediaPipe não é espelhada, só a imagem mostrada na tela é.
2. **MediaPipe:** `MediaPipeVisionAdapter` roda o `HandLandmarker` (21 pontos por mão, com pontos na imagem e pontos em metros, os `worldLandmarks`) e o `FaceDetector`, na CPU.
3. **Ritmo:** na espera, o adaptador procura só o rosto, 4 vezes por segundo (`PREVIEW_INTERVAL_MS = 250`). Durante a gravação procura também as mãos, cerca de 15 vezes por segundo (`CAPTURE_INTERVAL_MS = 66`). Ver a [decisão 4](../decisoes/0004-economia-de-processamento.md).
4. **Pessoas:** os maiores rostos, até o número de jogadores, viram os jogadores, ordenados da esquerda para a direita na tela. Rostos menores, de quem está ao fundo, são ignorados. Cada mão é atribuída ao rosto mais próximo, até 2 mãos por pessoa (`player-frame.model.ts`).
5. **Proporção:** o x dos pontos da imagem é multiplicado pela proporção da imagem, para que distâncias e ângulos não fiquem achatados.

O resultado é uma lista de `PlayerFrame` (`player-frame.model.ts`) por jogador, com o horário de cada quadro, as mãos e o rosto.

## Os três parâmetros

### Configuração de mão (`hand.model.ts`, `handshape.model.ts`)

- **Dedos:** cada dedo recebe uma medida de 0 (fechado) a 1 (estendido), feita com os pontos em metros e proporcional ao tamanho da palma. As faixas são: estendido de 0,7 a 1; curvado de 0,3 a 0,62; fechado de 0 a 0,25. Entre as faixas há folgas, e um dedo na folga não conta para nenhuma delas.
- **Polegar:** classificado como estendido, encostado ou atravessado na palma. O alvo `tucked` aceita encostado ou atravessado.
- **Abertura:** o ângulo entre o indicador e o dedo mais de fora que a regra não fecha (médio 10°, anelar 16°, mínimo 22°).
- **Palma:** para a frente, para a pessoa, para o lado, para cima ou para baixo. É calculada com os pontos da imagem e o lado da mão (`palmSideSign`), e não com os pontos em metros, que erram com a mão apontando para baixo.
- **Descritores:** cada configuração é um `HandshapeDescriptor` com o alvo de cada dedo, do polegar, da abertura e, se a regra pedir, da palma. As 26 letras (`alphabet-handshapes.data.ts`) são marcadas `exact`: polegar e abertura precisam bater, porque letras como A e S ou U e V só diferem aí.
- **Pontuação:** cada dedo precisa ter pelo menos 0,6. Um dedo errado reprova a configuração inteira. O polegar e a abertura pesam metade de um dedo.

### Locação (`body-region.model.ts`)

A posição da mão em relação ao rosto indica a região: cabeça, pescoço, tronco, espaço neutro, entre outras. A região precisa se manter por 150 ms. Sem rosto detectado, nenhuma região é concedida, a não ser mãos juntas.

### Movimento (`movement.model.ts`)

A trajetória da mão dominante, a partir do momento em que a postura trava (`POSTURE_LOCK_MS = 120`), é classificada em famílias: parado, reto, circular, ida e volta, oscilação, toque, aproximação, afastamento, troca de configuração e giro do punho. Levantar a mão até a posição nunca conta como movimento do sinal.

## Do Librateca para as regras

Os números de configuração, locação e movimento de cada variação vêm do retrato do Glossário Librateca. `librateca-mapping.data.ts` traduz cada número de locação para uma região do corpo e cada número de movimento para uma família. `handshape-catalog.data.ts` descreve as configurações de mão usadas pelo baralho de Ciências. As letras usam os números 1001 a 1026.

## Avaliação (`sign-evaluator.service.ts`)

1. Para cada variação do sinal, o avaliador confere a configuração de mão de cada quadro e mede quanto tempo ela se mantém. A contagem cresce com o tempo certo e cai duas vezes mais rápido nos quadros errados, sem zerar de uma vez.
2. Sinais com as duas mãos exigem as duas configurações. O uso das mãos vem dos dados do glossário (`handUseOf`).
3. Cada parâmetro certo vale uma estrela, até 3 (`MAXIMUM_STARS`).
4. O sinal está certo quando a configuração de mão está certa e há pelo menos 2 estrelas (`STARS_TO_BE_CORRECT`).
5. Entre as variações, vale a de mais estrelas, com desempate para a que acertou a mão.
6. O avaliador também devolve a pose mais próxima e a semelhança (`closestSimilarity`), que o retorno usa para dizer o que corrigir (`sign-feedback.model.ts`).

Toda duração é medida em milissegundos a partir do horário dos quadros, nunca em número de quadros. O resultado é o mesmo a 15 ou a 60 quadros por segundo.

## Níveis (`recognition-profile.model.ts`)

| Nível | Semelhança mínima da mão | Tempo mínimo segurando |
| --- | --- | --- |
| Fácil | 0,75 | 250 ms |
| Normal | 0,85 | 450 ms |

O jogo, o modo online e o Laboratório usam o nível escolhido em Baralhos e nível. A pesquisa usa sempre o nível Normal, para não misturar condições entre participantes.

## Como testar uma mudança

- **Primeiro o teste:** as especificações do domínio usam mãos sintéticas (`tests/support/synthetic-hand.fixture.ts`) e mãos reais gravadas (`recorded-hands.fixture.ts`).
- **Quase acertos:** todo sinal aceito precisa de testes de quase acerto que devem ser recusados, como dedos meio dobrados, só o movimento de preparação, a mão piscando e uma mão só num sinal de duas.
- **Letras:** cada letra é conferida contra todas as outras em `tests/domain/alphabet-deck.spec.ts`. As confusões aceitas estão listadas na [decisão 14](../decisoes/0014-alfabeto-e-orientacao-da-palma.md).
- **Pessoas reais:** depois de mudar um limiar, confira no Laboratório com pessoas sinalizando. Testes sintéticos não substituem a calibração.
