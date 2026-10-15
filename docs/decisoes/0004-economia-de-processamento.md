# 4. Economia de processamento

**Situação:** aceita, em 15/10/2026.

## Contexto

O jogo roda no navegador do celular. O processamento da câmera gasta bateria e pode deixar aparelhos simples lentos. A primeira versão rodava o detector de mãos e o detector de pose o tempo todo enquanto a câmera estava aberta.

## Decisão

| Medida | Efeito |
| --- | --- |
| Detector de rosto no lugar do detector de pose | O modelo cai de 5,8 MB para 230 KB. O rosto basta para a locação e para separar os jogadores. |
| Mãos detectadas só durante os 8 segundos da rodada | Fora da rodada, a prévia roda só o detector de rosto, 4 vezes por segundo. |
| Nenhum processamento com a câmera fora da tela | A detecção para quando o painel da câmera não está visível. |
| Limite de 15 quadros por segundo durante a rodada | É suficiente para os três parâmetros e reduz o trabalho pela metade em relação a 30 quadros. |
| Processamento na CPU, e não na GPU | Medição abaixo. A CPU tem desempenho previsível em qualquer aparelho. |
| Conferência por parâmetros, sem DTW | A comparação final custa quase nada. |
| Vídeos pelo YouTube, carregados só ao tocar | Na tela "Aprender os sinais", só a miniatura é carregada até a pessoa tocar. |

**Medição feita em 15/10/2026**, num Chromium sem aceleração de vídeo, com uma imagem de 640 por 480 pixels:

| Detector | GPU | CPU |
| --- | --- | --- |
| Mãos, até 2 mãos | 365 ms por quadro | 18,5 ms por quadro |
| Rosto | 102 ms por quadro | 2,6 ms por quadro |

Com essa configuração, a rodada rodou a 15 quadros por segundo e 19 ms por quadro. Na configuração anterior, com GPU, foram 2 quadros por segundo e 456 ms por quadro.

## Consequências

- Celulares com GPU boa poderiam ser mais rápidos na GPU. A tela "Laboratório" mostra os quadros por segundo e os milissegundos por quadro, o que permite repetir a medição em aparelhos reais antes de mudar a escolha.
- A primeira abertura baixa cerca de 21 MB sem compressão: 13 MB do runtime do MediaPipe, 7,5 MB do modelo de mãos e 0,2 MB do modelo de rosto. O servidor pode comprimir parte disso. Depois, o navegador guarda os arquivos em cache.
