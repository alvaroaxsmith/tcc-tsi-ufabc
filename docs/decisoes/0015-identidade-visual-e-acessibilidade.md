# 15. Identidade visual própria e acessibilidade

**Situação:** aceita e implementada em 15/11/2026.

## Contexto

O público do jogo são crianças e adolescentes, surdos e ouvintes, de cerca de 8 a 17 anos, jogando no celular. O jogo usava 18 desenhos do OpenMoji, de licença CC BY-SA, que exige crédito: o logotipo, os ícones do menu, as figuras das cartas de Ciências, o troféu e o foguinho da sequência. Algumas telas usavam os controles crus do navegador, e o erro da câmera era um bloco vermelho chapado. Algumas cores não atingiam o contraste mínimo para texto.

O autor pediu uma interface melhor focada em acessibilidade, sem nenhuma dependência nova. As escolhas foram feitas numa conversa com modelos no navegador.

## Decisão

**Estilo.** Formas chapadas, sem contorno, em duas ou três cores, com cantos arredondados. É o estilo de apps e jogos atuais: agrada crianças e não parece infantil para adolescentes.

**Logotipo.** Três cartas abertas em leque, com uma mão aberta branca na carta da frente. A mão aberta não é a configuração de nenhuma letra do baralho. O nome "Sinais da Ciência" aparece com "Ciência" em roxo. O logotipo vira o ícone da aba e o desenho das costas das cartas.

**Desenhos próprios.** Os 18 desenhos do OpenMoji foram trocados por desenhos próprios em SVG, escritos como dados no código (`ui-icons.data.ts`, `science-illustrations.data.ts`, `logo.data.ts`). As cores de cada desenho vêm das variáveis do CSS. Um termo sem figura mostra uma carta neutra. O OpenMoji saiu do projeto e da lista de licenças.

**Acessibilidade sem ajustes no jogo.** O jogo segue o que o celular já está configurado para fazer, sem uma tela própria de ajustes:

- contraste de pelo menos 4,5:1 para texto e 3:1 para ícones com sentido, bordas de estado e foco, conferido por um teste automático que lê as cores do CSS;
- as cores que falhavam ficaram um pouco mais escuras, mantendo o tom: o verde de acerto, o vermelho de erro e as cores dos jogadores 2, 3, 4 e 7;
- o foco do teclado virou um contorno escuro com uma margem clara;
- a letra segue o tamanho configurado no celular, e as telas cabem em 360 px com a letra em 130%;
- com "alto contraste" ligado, os textos secundários e as linhas ficam mais escuros;
- todo ícone aparece ao lado de uma palavra, e nenhuma informação depende só da cor: acerto tem ✓, erro tem ✗, e as chaves dos baralhos dizem "Ligado" ou "Desligado".

**Animações.** Sete animações curtas, todas com menos de meio segundo, exceto o tempo do sinal: o leque do logotipo abrindo, a carta virando de costas para a frente, as estrelas acendendo em sequência, a comemoração do acerto, o anel do tempo do sinal no lugar da barra, o menu entrando em cascata com os botões afundando ao toque, e os parâmetros do Laboratório dando um pequeno salto ao ficar certos. Nada pisca mais de 3 vezes por segundo, e com "reduzir movimento" ligado no celular as animações não tocam e a tela já aparece no estado final.

**Pesquisa.** As telas da pesquisa ganharam o visual novo, mas nenhuma informação nova sobre o desempenho do participante.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Contorno grosso, como adesivo | Muito lúdico, pode parecer infantil para adolescentes. |
| Só linha, traço fino | Menos legível para crianças pequenas e para quem tem baixa visão. |
| Logotipo com mão sobre uma carta | Boa opção, mas o leque lembra mais um jogo de cartas. |
| Logotipo com mão num átomo | A órbita some no tamanho de ícone. |
| Um arquivo `.svg` por desenho | Não muda de cor pelo CSS e impede animar partes do desenho. |
| Um arquivo com todos os desenhos | Limita as animações e fica fora do código conferido pelos testes. |
| Tela de ajustes de acessibilidade | Mais uma tela para manter. O autor preferiu seguir os ajustes do celular. |

## Consequências

- O jogo não tem mais desenhos de terceiros nem crédito obrigatório de licença de imagem.
- Uma figura nova de carta precisa ser desenhada no mesmo estilo e passar no teste de cores.
- As cores dos jogadores ficaram mais escuras, iguais em todos os aparelhos.
