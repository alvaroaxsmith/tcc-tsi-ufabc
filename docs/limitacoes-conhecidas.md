# Limitações conhecidas

Estas limitações valem para o protótipo de 15/10/2026. Cada uma indica como pode ser tratada.

## Reconhecimento

- **Testes só com dados sintéticos.** As regras foram verificadas com mãos geradas no código e com a câmera simulada do navegador. Nenhum teste foi feito ainda com pessoas reais sinalizando. Os limiares precisam ser calibrados no "Laboratório" com crianças e intérpretes.
- **Configurações de mão parecidas.** As configurações 1, 2, 3 e 11 diferem só pelo polegar. A 45 e a 49 são iguais para a câmera, assim como a 17 e a 54 e a 9 e a 73. O jogo as trata como equivalentes.
- **Catálogo restrito ao deck.** Só as 17 configurações de mão usadas pelos 10 termos têm regras. Um termo novo pode exigir novas regras.
- **Mais rígido que antes.** Desde a decisão 5, o jogo exige 450 ms de mão mantida, duas mãos nos sinais de duas mãos e rosto visível para o local. Crianças podem ter sinais certos recusados até a calibração com pessoas reais. O juiz corrige esses casos.
- **Orientação da palma só nas regras que a pedem.** Os termos de ciências não conferem a palma, porque o glossário não informa a orientação. As letras do alfabeto conferem ([decisão 14](decisoes/0014-alfabeto-e-orientacao-da-palma.md)).
- **Frente e verso da palma dependem do rótulo da mão.** O MediaPipe às vezes erra se a mão é direita ou esquerda, principalmente vendo o dorso. Quando erra, "para a frente" e "para você" se invertem naquele quadro.
- **Palma conferida só em vídeo.** A palma foi conferida em 15 quadros do vídeo "Alfabeto em Libras", com uma única sinalizante destra. Falta conferir num celular, no Laboratório, com outras pessoas e com quem sinaliza com a mão esquerda.
- **Letras que o jogo não separa.** G e L, F e T, H, K, R e U, e I e J são aceitas uma pela outra, N e P são aceitas como H, e um H com a palma para você ou para o lado é aceito como N ou P. A lista completa e o motivo estão na [decisão 14](decisoes/0014-alfabeto-e-orientacao-da-palma.md).
- **Regras das letras não revisadas.** As regras e os trechos de vídeo de cada letra foram tirados do vídeo pelo autor e ainda não foram revisados por uma pessoa fluente em Libras.
- **Polegar e abertura das letras sem calibração.** As letras exigem o polegar e a abertura dos dedos certos. A posição do polegar e os novos limites de abertura (10° e 16°) foram verificados só com mãos sintéticas.
- **Espaço neutro e tronco se confundem.** Uma câmera comum não mede profundidade, então uma mão na frente do peito e uma mão encostada no peito parecem iguais. Ambas valem como as duas locações.
- **Local sem rosto.** Se o rosto não aparece, o local não vale estrela, exceto "mãos" com as duas mãos juntas.
- **Locações "braços" e "pernas".** "Braços" é aceita quando as duas mãos ficam próximas. "Pernas" fica fora do enquadramento e não é conferida.
- **Movimentos sutis.** "Vibrar os dedos", "torcer o pulso" e "de esfregar" são detectados de forma aproximada, pelas famílias "mudança dos dedos", "giro do pulso" e "toque".
- **Sinais diferentes com os mesmos parâmetros** contam como certos. A conferência é tolerante por escolha, para não frustrar as crianças.
- **Sem expressão facial.** As expressões não manuais da Libras não são conferidas.

## Jogo

- **Prática ao vivo gasta mais bateria.** No Laboratório, as mãos são detectadas o tempo todo, e não só durante a gravação.
- **Retorno específico vem das regras.** As dicas como "anelar deveria estar fechado" seguem as mesmas regras do reconhecimento, que ainda não foram testadas com pessoas sinalizando. Se uma regra estiver errada, a dica também estará.
- **Avisos de enquadramento sem calibração.** Os limites de tamanho e posição do rosto foram escolhidos por cálculo e verificados só com rostos sintéticos. Precisam ser conferidos com celulares e pessoas reais.
- **Nível Fácil sem calibração.** Os valores do Fácil, 75% de semelhança e 250 ms de mão mantida, são uma primeira proposta. Eles foram verificados só com mãos sintéticas e precisam ser ajustados com pessoas reais no Laboratório.
- **Alfabeto sem Ç.** O vídeo usado como fonte não tem a letra Ç, então o baralho tem 26 letras.
- **Trechos curtos das letras.** Cada letra dura menos de um segundo no vídeo. O trecho toca em câmera lenta e em repetição, e o player do YouTube pode mostrar um ícone de carregamento a cada volta.

- **Enquadramento de vários jogadores.** Com 3 ou 4 jogadores, todos precisam caber na câmera frontal. Se um rosto sumir, as mãos daquela pessoa podem ficar sem dono naquele quadro.
- **Ordem dos jogadores.** Os jogadores são numerados da esquerda para a direita na tela. Se trocarem de lugar no meio da partida, os pontos vão para a posição, não para a pessoa.
- **Conexão do modo online.** Sem servidor de retransmissão, redes de escola e algumas operadoras de celular podem bloquear a conexão direta entre aparelhos. O jogo avisa depois de 20 segundos sem resposta. Os retransmissores públicos da rede Nostr não têm garantia de funcionamento.
- **Anfitrião obrigatório.** Se o anfitrião sair ou perder a conexão, a partida termina para todos. Quem cai no meio da partida não consegue voltar, porque a sala só aceita novos jogadores antes do início.
- **Aviso de saída lento.** A saída de um aparelho pode levar uns 13 segundos para ser percebida pelos outros.
- **Confiança no aparelho de cada jogador.** No modo online, cada celular avalia o próprio sinal. Um aparelho alterado poderia enviar estrelas falsas, dentro do limite de 0 a 3. Para um jogo escolar, o anfitrião corrige pelo botão "Corrigir".

- **Visual não testado com crianças.** Os desenhos, o logotipo e as animações foram conferidos só no navegador, com regras de contraste e de movimento. Ainda não foram mostrados a crianças e adolescentes.
- **Tamanho da letra depende do navegador.** O jogo segue o tamanho de letra do celular quando o navegador repassa essa configuração. O Chrome no Android repassa; o Safari no iPhone só em parte.

## Conteúdo e dados

- **Vocabulário técnico.** O glossário não tem termos básicos como água, sol e chuva. O deck usa termos de biologia e física.
- **Direitos dos vídeos.** O glossário declara "Todos os direitos reservados". O autor do TCC informou em 11/11/2026 que tem a autorização da autora para usar os vídeos e os dados. O baralho do alfabeto usa o vídeo "Alfabeto em Libras", do mesmo canal, e o autor confirmou em 12/11/2026 que a autorização cobre também esse vídeo.
- **Site público.** O jogo publicado na Cloudflare fica acessível a quem tiver o endereço, com os dados do glossário dentro dele, mesmo com o repositório privado.
- **Dependência do YouTube.** A revelação precisa de internet e de que os vídeos continuem públicos e com incorporação permitida.
- **Sem API oficial.** O glossário não oferece uma API pública. O retrato do deck foi copiado em 15/10/2026 dos endereços internos do site, que podem mudar sem aviso. Se o glossário mudar, é preciso rodar `npm run glossary` de novo, ajustar o script se os endereços tiverem mudado e revisar o catálogo de mãos.

## Validação

- **Sem dados de crianças.** A coleta da fase 1 é só com adultos ouvintes. Com crianças, há apenas um teste de usabilidade observado, sem dados. Afirmar que crianças surdas aprendem com o jogo depende da fase 2, que precisa de aprovação do CEP.
- **Grupo único, sem controle.** Sem grupo de controle, a melhora do pré para o pós pode vir também do próprio teste repetido.
- **Sem teste de memória.** O estudo mede só a aprendizagem imediata, numa visita de cerca de 15 minutos.
- **Uma exposição por termo no jogo.** A partida tem 10 cartas, cada termo uma vez. O ganho esperado é pequeno.
- **Tempo estimado, não medido.** Os 15 minutos vêm de cálculo. O piloto com 2 ou 3 pessoas confirma ou ajusta o número de cartas.
- **Produção avaliada pelo reconhecedor.** A nota de produção depende do reconhecedor, que só será validado no estudo com avaliadores surdos. Por isso a medida principal é a recepção.
- **Participação remota sem supervisão.** Não há como garantir que o participante não consultou outras fontes durante a visita.
- **Endereço de coleta público.** Qualquer pessoa pode enviar eventos falsos ao Worker. A análise considera só os códigos distribuídos pelo autor.
- **Trechos dos vídeos da recepção.** O teste toca só o trecho do sinal de cada vídeo, medido quadro a quadro em 31/10/2026, com precisão de cerca de 0,3 segundo. Se o canal trocar um vídeo, o trecho precisa ser medido de novo. O começo e o fim de alguns sinais podem ficar alguns décimos de segundo de fora.
- **Tempo de resposta inclui o carregamento.** O tempo da recepção conta desde que a pergunta aparece, incluindo o tempo de o vídeo carregar.
- **Produção sem câmera.** Se a câmera não funcionar, o participante pode pular o teste de produção, e essa parte fica sem dados.
- **Partidas sem câmera não contam.** Se a câmera falhar na partida, a carta é revelada sem estrelas e não gera o evento `card_attempted`.
- **Um código em dois aparelhos.** Cada aparelho guarda a própria jornada. O mesmo código aberto em dois celulares gera duas jornadas separadas, com o mesmo código nos dados.
- **Código preso à aba.** O código sai do endereço ao abrir a pesquisa e fica só naquela aba. Numa aba nova, é preciso abrir o link de novo.
- **Saída no meio de uma etapa.** A seta de voltar fica escondida durante as etapas, mas o botão de voltar do navegador ainda funciona. Quem sai no meio recomeça a etapa inteira como nova tentativa.
- **Teste inicial interrompido.** Quem recomeça o teste inicial fica fora da medida principal, porque já viu os vídeos da recepção.

## Desempenho

- **Medição em ambiente simulado.** Os números de desempenho vieram de um navegador sem GPU num computador. É preciso medir em celulares reais, principalmente nos mais simples.
