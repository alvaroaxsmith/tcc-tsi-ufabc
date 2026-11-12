# 12. Baralhos e níveis de dificuldade

**Situação:** aceita, em 11/11/2026. Implementada em 11/11/2026 para o baralho de Ciências e em 12/11/2026 para o baralho do alfabeto ([decisão 14](0014-alfabeto-e-orientacao-da-palma.md)), que passou a ser o padrão. Quem já tinha escolhido os baralhos no aparelho mantém a escolha.

## Contexto

Depois de uma reunião com a orientadora e um pesquisador da UFABC, o pesquisador sugeriu partir do alfabeto em Libras e escalar para sinais mais complexos, e avaliar o reconhecimento com regras mais frouxas e mais rigorosas. Ele também comparou o aprendizado da Libras ao de outras línguas, o que pede níveis para iniciantes e para quem já avançou.

Até aqui, o jogo tinha um único baralho, os 10 termos de ciências, e uma única régua de reconhecimento.

## Decisão

**Baralhos independentes.** Cada baralho tem nome, nível indicado e cartas.

| Baralho | Nível indicado | Situação |
| --- | --- | --- |
| Alfabeto | Iniciante | Novo, [decisão 14](0014-alfabeto-e-orientacao-da-palma.md). É o baralho padrão do jogo. |
| Ciências | Intermediário | Os 10 termos atuais do Glossário Librateca. |

- Uma tela "Baralhos" tem um botão de ativar e desativar para cada baralho. Os baralhos ativos se misturam na partida, e pelo menos um precisa estar ligado.
- A escolha fica salva no aparelho.
- No modo online, vale a escolha do anfitrião.
- A tela "Aprender os sinais" ganha uma aba por baralho.
- Um baralho novo entra só como dados, sem mudar o motor de reconhecimento.

**Níveis de dificuldade.** O jogador escolhe o nível na mesma tela dos baralhos.

| Nível | Indicado para | Configuração de mão | Tempo de mão mantida |
| --- | --- | --- | --- |
| Fácil | Iniciantes. É o padrão. | Semelhança de cerca de 75% | Cerca de 250 ms |
| Normal | Quem já domina os sinais | 85%, como hoje | 450 ms, como hoje |

- Nos dois níveis, a configuração de mão continua obrigatória para acertar. Sem isso, um movimento circular com qualquer mão valeria "Sistema Solar".
- Os números do Fácil são uma primeira proposta. Eles serão ajustados com testes reais no Laboratório ([decisão 13](0013-camera-e-laboratorio.md)).

**Modo pesquisa sem mudança.** A pesquisa continua só com o baralho de Ciências, no nível Normal e com a janela de 5 segundos ([decisão 11](0011-pesquisa-em-uma-visita.md)). Ela não ganha seletor de baralho nem de nível, para o estudo continuar comparável. O piloto, o formulário e o texto do TCC ficam para depois do refinamento do jogo.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Um baralho único com todos os sinais | Mistura iniciantes e intermediários sem escolha. |
| Nível ligado ao baralho, sem escolha separada | Impede, por exemplo, um iniciante treinar ciências no Fácil. |
| Nível Fácil sem exigir a configuração de mão | Aceitaria sinais errados que só acertam local e movimento. |

## Consequências

- O jogo passa a abrir no baralho do alfabeto, no nível Fácil.
- A régua de reconhecimento deixa de ser constante e vira um perfil escolhido por partida.
- A acurácia passa a ser medida nos dois níveis, o que responde à sugestão de regras frouxas e rigorosas.
