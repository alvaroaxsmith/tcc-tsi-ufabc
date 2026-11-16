# Referências para estudar antes da apresentação

Roteiro de leitura para a apresentação do TCC em formato de artigo. As referências estão agrupadas pelos temas que a banca provavelmente vai explorar. Cada uma tem o motivo de ler e o que procurar no texto.

**Prioridade:**
- **[E] Essencial:** sustenta uma decisão central do trabalho, e a banca pode perguntar diretamente sobre ela.
- **[I] Importante:** dá contexto e mostra que você conhece a área.
- **[C] Complementar:** leia se sobrar tempo.

**Antes de citar no artigo:** os dados de cada referência marcada com ✓ foram conferidos em 16/11/2026: título, autores, ano, local de publicação e DOI. As demais são clássicas e muito citadas, mas confira página, edição e formatação ABNT na fonte original antes de usar. Este roteiro não substitui a leitura dos textos.

## 1. Libras como língua e seus parâmetros

Base para explicar por que o jogo reconhece **parâmetros** (configuração de mão, locação, movimento e orientação da palma) em vez de comparar vídeos ([decisão 2](decisoes/0002-reconhecimento-por-parametros.md)).

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | QUADROS, R. M.; KARNOPP, L. B. **Língua de sinais brasileira: estudos linguísticos**. Porto Alegre: Artmed, 2004. ✓ | É a referência brasileira mais citada sobre a fonologia da Libras. | Capítulo de fonologia: configuração de mão, locação, movimento, orientação e expressões não manuais. Figura do espaço de sinalização (p. 57). |
| I | STOKOE, W. C. **Sign Language Structure: An Outline of the Visual Communication Systems of the American Deaf**. Studies in Linguistics, Occasional Papers 8. Buffalo: University of Buffalo, 1960. ✓ | Primeira análise que decompõe o sinal em unidades menores, sem significado próprio. É a origem da ideia de "parâmetros". | A divisão do sinal em forma da mão, lugar e movimento. Basta a ideia central, por fontes secundárias. |
| C | FERREIRA-BRITO, L. **Por uma gramática de línguas de sinais**. Rio de Janeiro: Tempo Brasileiro, 1995. | Base do inventário de configurações de mão e da análise do movimento usados por Quadros e Karnopp. | Categorias de movimento: tipo, direção, maneira e frequência. Elas se comparam com as famílias de movimento do jogo. |
| E | BRASIL. **Lei nº 10.436, de 24 de abril de 2002**. Dispõe sobre a Língua Brasileira de Sinais. | Reconhece a Libras como meio legal de comunicação. É a justificativa social do trabalho. | O artigo 1º. |
| I | BRASIL. **Decreto nº 5.626, de 22 de dezembro de 2005**. Regulamenta a Lei 10.436/2002. | Trata da educação bilíngue e do ensino de Libras. | Os capítulos sobre a educação de surdos e a formação de professores. |
| C | BRASIL. **Lei nº 13.146, de 6 de julho de 2015**. Lei Brasileira de Inclusão. | Dá base para falar de acessibilidade e de tecnologia assistiva. | As definições de acessibilidade e tecnologia assistiva. |

## 2. Ensino de ciências para surdos e sinais-termo

Base para justificar **por que um baralho de ciências**: faltam sinais para termos científicos, e os glossários são a resposta da área ([decisão 1](decisoes/0001-glossario-librateca-como-fonte.md)).

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | Sinais-termos científicos em Libras: uma reflexão sobre a escassez e a necessidade de padronização. **Ciência & Educação**, Bauru, v. 30, e24007, 2024. DOI: [10.1590/1516-731320240007](https://doi.org/10.1590/1516-731320240007). ✓ | Mostra o problema que o jogo ataca: faltam sinais-termo de ciências e há pouca padronização. | A conclusão de que é preciso unir os grupos que produzem glossários. Confira os autores no artigo. |
| E | KUMADA, K. M. O. **Glossário Librateca**. Disponível em: https://katekumada.com.br/glossario-librateca. | É a fonte dos 10 sinais de ciências e dos parâmetros de cada um. | Como o glossário descreve configuração, locação e movimento. A numeração foi copiada para o jogo. A autorização de uso também está em [docs/decisoes/0001](decisoes/0001-glossario-librateca-como-fonte.md). |
| E | KUMADA, K. **Alfabeto em Libras** (vídeo). YouTube, `mejVfgdIN0M`. | É a fonte das 26 letras do baralho do alfabeto, usada com autorização. | Os trechos de cada letra ([decisão 14](decisoes/0014-alfabeto-e-orientacao-da-palma.md)). |
| C | Artigos de Kate Kumada sobre glossários em Libras e uma plataforma que os una, publicados na revista *Espaço*, do INES. | Contextualizam a Librateca. | Procure pelo nome da autora no site seer.ines.gov.br. |

## 3. Reconhecimento automático de sinais

Base para situar o trabalho no estado da arte e defender a escolha por **regras sobre pontos da mão**, em vez de um modelo treinado ([decisões 2](decisoes/0002-reconhecimento-por-parametros.md), [5](decisoes/0005-precisao-do-reconhecimento.md) e [6](decisoes/0006-nucleo-em-c11-adiado.md)).

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | ZHANG, F. et al. **MediaPipe Hands: On-device Real-time Hand Tracking**. CVPR Workshop on Computer Vision for AR/VR, 2020. arXiv: [2006.10214](https://arxiv.org/abs/2006.10214). ✓ | É o modelo que dá os 21 pontos de cada mão usados pelo jogo. | Os dois estágios: detector de palma e modelo de pontos. As 21 marcações, as coordenadas 3D e por que roda no celular. |
| I | LUGARESI, C. et al. **MediaPipe: A Framework for Building Perception Pipelines**. arXiv: [1906.08172](https://arxiv.org/abs/1906.08172), 2019. | É o framework que roda os modelos no navegador. | A ideia de pipeline de percepção no próprio aparelho. |
| I | BAZAREVSKY, V. et al. **BlazeFace: Sub-millisecond Neural Face Detection on Mobile GPUs**. arXiv: [1907.05047](https://arxiv.org/abs/1907.05047), 2019. | É o detector de rosto usado para a locação e para separar os jogadores. | O tamanho e a velocidade do modelo. |
| E | KOLLER, O. **Quantitative Survey of the State of the Art in Sign Language Recognition**. arXiv: [2008.09918](https://arxiv.org/abs/2008.09918), 2020. ✓ | Panorama de cerca de 300 artigos da área. | A passagem de sensores intrusivos para câmera comum e a falta de parâmetros não manuais nos sistemas. Use para dizer onde o jogo se encaixa. |
| I | RASTGOO, R.; KIANI, K.; ESCALERA, S. **Sign Language Recognition: A Deep Survey**. Expert Systems with Applications, v. 164, 113794, 2021. DOI: [10.1016/j.eswa.2020.113794](https://doi.org/10.1016/j.eswa.2020.113794). ✓ | Revisão das abordagens com aprendizado profundo. | Sinais isolados contra sinais contínuos, e a necessidade de bases de dados grandes. Use como contraste: o jogo não precisa de base de treino. |
| C | Trabalhos brasileiros recentes com MediaPipe e Libras, na SOL da SBC (sol.sbc.org.br), por exemplo *Machine learning approaches for efficient recognition of Brazilian Sign Language* (SBSI). | Mostram que a maioria usa classificadores treinados sobre os pontos do MediaPipe. | A base de dados usada, a acurácia e se o trabalho avalia falsos positivos. Confira autores e ano no artigo. |

| I | Base de vídeos **V-LIBRASIL**. | Foi considerada como fonte na [decisão 1](decisoes/0001-glossario-librateca-como-fonte.md) e descartada, porque a licença CC BY-NC-ND não permite redistribuir os vídeos. | O artigo que descreve a base: quantos sinais tem, quem sinaliza e a licença. Confira a citação na página oficial da base. |

**O que você precisa saber explicar sem consultar nada:** o que são precisão e falso positivo, e por que o jogo prefere recusar um sinal duvidoso ([decisão 5](decisoes/0005-precisao-do-reconhecimento.md)). Também o que muda entre os níveis Fácil e Normal ([decisão 12](decisoes/0012-baralhos-e-niveis.md)).

## 4. Método de desenvolvimento

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | ROCHA, R. V. et al. **AIMED: Agile, Integrative and Open Method for Open Educational Resources Development**. In: IEEE International Conference on Advanced Learning Technologies (ICALT), 2017. DOI: 10.1109/ICALT.2017.104. ✓ | É o método do TCC. | As fases, os papéis e os artefatos, e como as iterações do projeto se encaixam neles. |
| I | ROCHA, R. V. et al. **An Agile Method for Developing OERs and Its Application in Serious Game Design**. Communications in Computer and Information Science, Springer, 2018. DOI: 10.1007/978-3-319-97934-2_12. ✓ | Mostra o AIMED aplicado a um jogo sério. | O estudo de viabilidade com um jogo. Ele serve de modelo para descrever o seu processo. |
| C | Artigos do SBGames de grupos da UFABC que usaram o AIMED, de 2019 a 2021, em sbgames.org. | Exemplos de relato de desenvolvimento de jogo educacional com o AIMED. | Como eles descrevem as etapas e a avaliação. |

## 5. Avaliação: usabilidade, aprendizagem e estatística

Base do plano de validação ([decisões 9](decisoes/0009-plano-de-validacao.md) e [11](decisoes/0011-pesquisa-em-uma-visita.md)).

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | BROOKE, J. **SUS: a "quick and dirty" usability scale**. In: JORDAN, P. W. et al. (ed.). *Usability Evaluation in Industry*. London: Taylor & Francis, 1996. ✓ | É a escala de usabilidade do questionário. | Os 10 itens e como calcular a nota de 0 a 100. |
| E | LOURENÇO, D. F.; CARMONA, E. V.; LOPES, M. H. B. M. **Tradução e adaptação transcultural da System Usability Scale para o português do Brasil**. Aquichan, v. 22, n. 2, e2228, 2022. DOI: [10.5294/aqui.2022.22.2.8](https://doi.org/10.5294/aqui.2022.22.2.8). ✓ | É a versão brasileira validada. A decisão 9 pede para citar a versão usada. | O texto exato de cada item. Confira se o texto do jogo (`questionnaire-text.data.ts`) bate com ele, trocando "sistema" por "jogo". |
| I | BANGOR, A.; KORTUM, P. T.; MILLER, J. T. **An Empirical Evaluation of the System Usability Scale**. International Journal of Human–Computer Interaction, v. 24, n. 6, p. 574–594, 2008. ✓ | Mostra que a SUS é confiável, com 2.324 questionários. | A confiabilidade e as faixas de interpretação da nota. |
| I | SAURO, J. **A Practical Guide to the System Usability Scale**. Denver: Measuring Usability, 2011. | É a origem da média 68 usada como corte na decisão 9. | De onde vem o 68 e o que significa ficar acima dele. |
| E | WILCOXON, F. **Individual Comparisons by Ranking Methods**. Biometrics Bulletin, v. 1, n. 6, p. 80–83, 1945. | É o teste pareado entre o pré e o pós-teste. | Por que ele serve para amostra pequena e sem distribuição normal. |
| I | FRITZ, C. O.; MORRIS, P. E.; RICHLER, J. J. **Effect size estimates: current use, calculations, and interpretation**. Journal of Experimental Psychology: General, v. 141, n. 1, p. 2–18, 2012. DOI: [10.1037/a0024338](https://doi.org/10.1037/a0024338). ✓ | Explica como relatar o tamanho do efeito, que a decisão 9 pede. | O tamanho de efeito *r* para testes não paramétricos e como interpretá-lo. |
| I | READ, J. C.; MACFARLANE, S. **Using the Fun Toolkit and other survey methods to gather opinions in child computer interaction**. In: Interaction Design and Children (IDC), 2006, p. 81–88. ✓ | É o Smileyometer, previsto para a fase com crianças. | Por que questionários de adultos não funcionam com crianças. |

**Para a banca:** saiba dizer por que não há grupo de controle, por que a medida principal é a recepção e não a produção, e por que a coleta é com adultos ouvintes na fase 1 (decisão 9).

## 6. Ética, dados e privacidade

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| E | BRASIL. Conselho Nacional de Saúde. **Resolução nº 510, de 7 de abril de 2016**. | Regras de pesquisa em ciências humanas e sociais. Explica por que a fase 1 é com adultos e a fase com crianças depende do CEP. | Consentimento, riscos mínimos e participantes vulneráveis. |
| I | BRASIL. Conselho Nacional de Saúde. **Resolução nº 466, de 12 de dezembro de 2012**. | Regra geral de pesquisa com seres humanos. | TCLE e assentimento. |
| E | BRASIL. **Lei nº 13.709, de 14 de agosto de 2018** (LGPD). | Os dados da pesquisa são pseudonimizados, e nenhuma imagem sai do celular ([decisão 10](decisoes/0010-coleta-de-dados-da-pesquisa.md)). | O artigo 14, sobre dados de crianças, e a definição de dado pseudonimizado. |

## 7. Engenharia e acessibilidade da interface

Menos provável de cair na banca, mas útil se perguntarem sobre a qualidade do software.

| Prior. | Referência | Por que ler | O que procurar |
| --- | --- | --- | --- |
| I | W3C. **Web Content Accessibility Guidelines (WCAG) 2.2**. W3C Recommendation, 2023. | Base das regras de contraste, foco e área de toque ([decisão 15](decisoes/0015-identidade-visual-e-acessibilidade.md)). | Os critérios 1.4.3 (contraste de texto), 1.4.11 (contraste de elementos), 2.5.8 (tamanho do alvo) e 2.3.3 (animação). |
| C | COCKBURN, A. **Hexagonal Architecture**. 2005. Disponível em alistair.cockburn.us. | Origem da arquitetura de portas e adaptadores usada no código. | Por que separar o domínio da câmera e do navegador facilita os testes. |
| C | NYGARD, M. **Documenting Architecture Decisions**. 2011. | Origem do formato dos registros de decisão em `docs/decisoes/`. | Contexto, decisão e consequências. |
| C | Braille Institute. **Atkinson Hyperlegible** (fonte). | Explica a escolha da fonte. | Para quem ela foi desenhada. |

## 8. Documentos do próprio projeto para revisar

A banca vai perguntar sobre o seu trabalho mais do que sobre a literatura. Releia nesta ordem:

1. [README](../README.md): visão geral para abrir a apresentação.
2. [Decisão 2](decisoes/0002-reconhecimento-por-parametros.md) e [decisão 5](decisoes/0005-precisao-do-reconhecimento.md): como o reconhecimento funciona e por que é rígido.
3. [Decisão 9](decisoes/0009-plano-de-validacao.md) e [decisão 11](decisoes/0011-pesquisa-em-uma-visita.md): o desenho da pesquisa.
4. [Limitações conhecidas](limitacoes-conhecidas.md): leia inteira. A banca costuma perguntar sobre limitações, e é melhor você citá-las primeiro.
5. [Decisão 3](decisoes/0003-mecanica-desafio-de-sinais.md), [decisão 12](decisoes/0012-baralhos-e-niveis.md) e [decisão 14](decisoes/0014-alfabeto-e-orientacao-da-palma.md): mecânica, níveis e alfabeto.
6. [Decisão 4](decisoes/0004-economia-de-processamento.md) e [decisão 6](decisoes/0006-nucleo-em-c11-adiado.md): desempenho no celular.
7. [Wiki técnica](wiki/Home.md), sobretudo a página de [Reconhecimento de sinais](wiki/Reconhecimento-de-sinais.md), com os números dos limiares.

## 9. Perguntas prováveis da banca

| Pergunta | Onde está a resposta |
| --- | --- |
| Por que regras escritas à mão e não um modelo treinado? | Decisão 2, Koller (2020), Rastgoo et al. (2021) |
| Como vocês sabem que o reconhecimento está certo? | Decisão 5, a validação do reconhecedor na decisão 9 e as limitações |
| O jogo reconhece expressões faciais? | Não. Veja as limitações, Quadros e Karnopp (2004) sobre expressões não manuais e Koller (2020) |
| Por que testar com adultos ouvintes se o público são crianças surdas? | Decisão 9, Resolução CNS 510/2016 |
| O que garante que a pessoa aprendeu e não decorou o teste? | Decisão 9: cuidados para o teste não ficar viciado |
| Os sinais do glossário estão certos? E as letras? | Decisões 1 e 14, e as limitações sobre a revisão por pessoa fluente |
| Funciona em celular simples? | Decisões 4 e 6, a página de Implantação da wiki e as medições do Laboratório |
| E a privacidade das imagens? | Decisão 10, LGPD e regras de engenharia (seção 6) |
| Qual método de desenvolvimento? | AIMED, Rocha et al. (2017, 2018) |

## Ordem sugerida se o tempo for curto

1. Quadros e Karnopp (2004), capítulo de fonologia.
2. Zhang et al. (2020), MediaPipe Hands.
3. Koller (2020), só a introdução e as conclusões.
4. O artigo de 2024 em *Ciência & Educação* sobre sinais-termo.
5. Rocha et al. (2017), AIMED.
6. Brooke (1996) e a versão brasileira de Lourenço et al. (2022).
7. As limitações conhecidas e as decisões 2, 5 e 9 do projeto.
