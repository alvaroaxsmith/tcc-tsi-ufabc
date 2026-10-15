# 7. Modo online com uma sala compartilhada

**Situação:** aceita, em 15/10/2026.

## Contexto

O autor quer que uma pessoa crie uma sala, compartilhe um convite e que cada jogador participe pelo próprio celular, de qualquer lugar. O requisito do projeto é usar só ferramentas de código aberto e sem custo, e o modo atual exige que todos caibam na mesma câmera.

## Decisão

**Conexão direta entre os celulares, sem servidor próprio.** A biblioteca [Trystero](https://github.com/dmotz/trystero), de licença MIT, conecta os aparelhos por WebRTC. O primeiro encontro entre eles passa por retransmissores públicos e gratuitos da rede Nostr. Depois disso, as mensagens vão direto de um celular para o outro, com criptografia.

**Sala e convite.**
- Quem cria a sala recebe um código de 6 letras e números, sem caracteres que se confundem, como O e 0.
- O convite é um link com o código, compartilhado pelo menu do celular ou copiado.
- O código também é a senha da sala. Sem ele, ninguém consegue se conectar.
- Cabem até 8 jogadores. Ninguém entra depois que a partida começa.

**Anfitrião como árbitro.**
- Quem cria a sala é o anfitrião. Ele sorteia o deck, vira as cartas, junta os resultados, aplica a pontuação e pode corrigir resultados com o botão "Corrigir".
- O anfitrião envia o estado da partida a todos depois de cada mudança.
- Se o anfitrião sair, a partida termina para todos.

**Cada celular reconhece o próprio jogador.** Quando a carta é virada, cada aparelho faz a própria captura de 8 segundos e a própria avaliação. Só as estrelas e o veredito, certo ou errado, são enviados ao anfitrião. Nenhuma imagem da câmera sai do aparelho.

**Mensagens recebidas não são confiáveis.** Toda mensagem de outro aparelho é validada antes de ser usada. Estrelas fora de 0 a 3 são descartadas, campos extras são ignorados e só o anfitrião pode mudar o estado da partida. Pontos não são aceitos de quem envia, só estrelas, e o anfitrião calcula a pontuação.

**Tempo limite.** O anfitrião espera os resultados por até 14 segundos depois de virar a carta. Quem não responder nesse tempo, ou sair da sala, fica sem estrelas naquela rodada. Um convidado que não recebe resposta da sala em 20 segundos vê um aviso de que a conexão falhou.

**Apelidos.** Cada jogador recebe um apelido divertido, como "Tatu Feliz", que pode ser trocado. A tela recomenda usar apelido e não o nome completo, porque o apelido é enviado aos outros aparelhos.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| PeerJS com o servidor público deles | Também é MIT e gratuito, mas depende de um único servidor de terceiros. O Trystero usa vários retransmissores públicos. |
| Supabase ou Firebase | Exigem conta e chave, e o plano gratuito tem limites. O Firebase não é de código aberto. |
| Servidor próprio com WebSocket | Exige hospedar e manter um servidor, com custo. |
| Servidor de retransmissão TURN | Melhoraria a conexão em redes restritivas, mas tem custo ou cota. Fica para quando houver necessidade comprovada. |

## Verificação

Num teste com dois navegadores separados, conectados de verdade pela internet em 15/10/2026:

| Etapa | Tempo |
| --- | --- |
| Convidado entra na sala | 1 segundo |
| Rodada completa, com revelação nos dois aparelhos | cerca de 8 segundos |
| Correção do anfitrião chega ao convidado | imediata |
| Convidado avisado da saída do anfitrião | 13 segundos |

## Consequências

- O processamento fica dividido: cada celular cuida só do próprio jogador.
- A conexão depende dos retransmissores públicos e da rede de cada aparelho. Veja as [limitações conhecidas](../limitacoes-conhecidas.md).
- O pedido ao Comitê de Ética deve citar que apelidos e estrelas são trocados entre os aparelhos, sem imagens.
