# Referências para estudar antes da apresentação

Roteiro de leitura para a apresentação do TCC *Sinais da Ciência: módulo reutilizável de reconhecimento de sinais da Libras por câmera, validado em um jogo educacional de ciências*. Ele segue as 42 referências que o próprio texto cita, organizadas pelas partes que a banca deve explorar. O roteiro tem quatro partes:

1. Para cada referência, por que ela está no trabalho e o que saber dela.
2. O que no texto ficou desatualizado em relação ao código.
3. As perguntas prováveis da banca.
4. Uma ordem de leitura para quando o tempo for curto.

**Prioridade:**
- **[E] Essencial:** sustenta uma escolha central do trabalho, e a banca pode perguntar diretamente sobre ela.
- **[I] Importante:** dá contexto, e é bom saber explicar em uma frase.
- **[C] Complementar:** leia se sobrar tempo.

## 1. O que o TCC cita, por tema

### 1.1 Método de pesquisa: Design Science Research (seções 3.1, 3.2 e 3.8)

É o eixo do trabalho. A banca de uma especialização em sistemas de informação costuma perguntar sobre o método antes de perguntar sobre o código.

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| E | HEVNER et al. (2004). Design science in information systems research. *MIS Quarterly*. | 3.1 e 3.2 | O que é um artefato. Os ciclos de construir e avaliar. As 7 diretrizes, sobretudo "avaliação rigorosa" e "rigor da pesquisa". Saiba dizer qual diretriz o seu trabalho atende menos: a avaliação, com um avaliador só. |
| E | PEFFERS et al. (2007). A design science research methodology for information systems research. *JMIS*. | Quadro 2 | As 6 atividades da DSRM, e onde cada uma aparece no TCC. O Quadro 2 é um bom slide. |
| E | VENABLE; PRIES-HEJE; BASKERVILLE (2016). FEDS: a framework for evaluation in design science research. *EJIS*. | 3.8 | Avaliação formativa contra somativa, e artificial contra natural. Por que a estratégia escolhida foi formativa: o maior risco era técnico. |
| I | GREGOR; HEVNER (2013). Positioning and presenting design science research for maximum impact. *MIS Quarterly*. | 3.1 | O quadrante de contribuição. Melhoria é uma solução nova para um problema conhecido. Saiba por que não é "invenção" nem "adaptação". |
| I | DRESCH; LACERDA; ANTUNES JÚNIOR (2015). *Design science research*. Bookman. | 3.1 | Referência em português sobre a DSR. Útil para definições na fala. |
| I | GIL (2017). *Como elaborar projetos de pesquisa*. Atlas. | 3.1 | A classificação: pesquisa aplicada, exploratória e predominantemente qualitativa. |

### 1.2 Arquitetura e engenharia de software (seções 3.2 e 3.5)

É a base da palavra "reutilizável" no título. Prepare-se para explicar a Figura 1 sem ler.

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| E | EVANS (2004). *Domain-driven design*. Addison-Wesley. | 3.5 | Linguagem ubíqua, contextos delimitados, objetos de valor, serviço de domínio e camada anticorrupção. Os cinco aparecem no texto, e a banca pode pedir um exemplo de cada no código (Quadro 5, `HandPose`, `evaluateSign` e o adaptador do MediaPipe). |
| I | VERNON (2013). *Implementing domain-driven design*. Addison-Wesley. | 3.5 | O mapa de contextos e as relações entre eles. É o complemento prático de Evans. |
| E | COCKBURN (2005). Hexagonal architecture. | 3.5 | Portas e adaptadores, e por que o domínio não conhece a câmera. Saiba mostrar uma porta (`SignCapture`) e o adaptador dela. |
| I | MARTIN (2018). *Clean architecture*. Prentice Hall. | 3.5 | A regra de dependência: as setas sempre apontam para dentro. |
| I | BECK (2003). *Test-driven development: by example*. Addison-Wesley. | 3.2 e 3.8 | O ciclo vermelho, verde e refatorar. No trabalho ele vira "casos de quase acerto que precisam ser recusados". |
| I | NYGARD (2011). Documenting architecture decisions. | 3.2 | O formato do ADR: contexto, decisão e consequências. Os ADRs ficam em `docs/decisoes/`. |
| C | LUGARESI et al. (2019). MediaPipe: a framework for building perception pipelines. arXiv. | 3.6 | O que é um pipeline de percepção que roda no aparelho. |
| C | W3C (2021). WebRTC 1.0. | 3.5 | O que é WebRTC. Saiba explicar por que redes restritivas bloqueiam a conexão sem um servidor TURN. |

### 1.3 Libras, fonologia e educação de surdos (seções 1.1, 2.1, 2.4 e 3.3)

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| E | QUADROS; KARNOPP (2004). *Língua de sinais brasileira: estudos linguísticos*. Artmed. | 2.4 e 3.3 | O capítulo de fonologia: configuração de mão, locação, movimento, orientação e expressões não manuais. Os pares mínimos: dois sinais que diferem em um parâmetro. |
| I | STOKOE (1960). *Sign language structure*. | 2.4 e 3.3 | A ideia central: o sinal é formado por unidades menores e sem significado. Basta saber explicar isso. |
| I | XAVIER (2006). Descrição fonético-fonológica dos sinais da Libras. Dissertação, USP. | 2.4 e 3.3 | Descrição mais detalhada dos parâmetros. Útil se perguntarem sobre a orientação da palma. |
| C | FERREIRA-BRITO (1995). *Por uma gramática de línguas de sinais*. Tempo Brasileiro. | 3.3 | O inventário de configurações de mão e as categorias de movimento: tipo, direção e frequência. Elas são as mesmas características do Apêndice A. |
| E | BRASIL. Lei 10.436/2002, Decreto 5.626/2005 e Lei 14.191/2021. | 1.1 e 2.1 | O reconhecimento da Libras, a regulamentação e a educação bilíngue como modalidade da LDB. É a justificativa social. Saiba o ano de cada uma. |
| I | BRASIL. Lei 13.146/2015, Lei Brasileira de Inclusão. | 1.3 | Tecnologia assistiva na educação. |
| I | QUADROS (1997). *Educação de surdos: a aquisição da linguagem*. Artes Médicas. | 2.1 | A passagem do oralismo para a comunicação total e depois para o bilinguismo. |
| I | LACERDA (2006). A inclusão escolar de alunos surdos. *Cadernos CEDES*. | 2.1 | Por que só a presença do intérprete não basta. |

### 1.4 Glossário Librateca e sinais de ciências (seções 1.1, 2.2 e 3.3)

É o ponto mais original: o glossário vira a entrada do reconhecedor. Domine estes quatro textos.

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| E | CARVALHO (2024). *Librateca*: contribuições de uma plataforma virtual de registros da terminologia da Libras. Dissertação, UFABC. | 1.1 e 3.3 | Como a Librateca organiza termos, variações, fontes e parâmetros. A banca pode ter pessoas ligadas a ela. |
| E | CARVALHO; KUMADA; BENITEZ (2025). Análise de glossários terminológicos em Libras documentados na literatura. *Revista Espaço*. | 1.1, 2.2 e 3.3 | O levantamento de 2013 a 2019, a defesa de uma plataforma unificada e o exemplo das 6 variações de "molécula". |
| E | GLOSSÁRIO LIBRATECA (2023). | 3.3 e Apêndice A | Abra o site e veja como um termo descreve a configuração de mão, a locação e o movimento. Os 27 descritores e as 7 locações do Apêndice A vêm daí. |
| I | KUMADA et al. (2022). *Libras para iniciantes*. E-book, UFABC. | 4.5 e 5.4 | Indicado pelo avaliador como fonte de casos de uso. Sirva-se dele para falar de trabalhos futuros. |

### 1.5 Reconhecimento automático de sinais e trabalhos relacionados (seções 2.4 e 2.5)

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| E | ZHANG et al. (2020). MediaPipe Hands. arXiv:2006.10214. | 2.4 e 3.6 | O detector de palma e o modelo de 21 pontos, as coordenadas da imagem e em metros, e por que roda no celular. |
| I | BAZAREVSKY et al. (2019). BlazeFace. arXiv:1907.05047. | 2.4 e 3.6 | O modelo de rosto pequeno e rápido. Explica a troca do detector de pose (5,8 MB) pelo de rosto (230 KB). |
| E | KOLLER (2020). Quantitative survey of the state of the art in sign language recognition. arXiv:2008.09918. | 1.1 e 2.4 | A evolução das luvas para a visão computacional e depois para as redes profundas, e a falta de parâmetros não manuais na maioria dos sistemas. |
| E | RASTGOO; KIANI; ESCALERA (2021). Sign language recognition: a deep survey. *Expert Systems with Applications*. | 1.1 e 2.4 | Sinais isolados contra contínuos, e a dependência de bases grandes. É o contraste com a sua abordagem sem treino. |
| E | REZENDE (2021). Reconhecimento automático de sinais da Libras: MINDS-Libras e redes convolucionais. Tese, UFMG. | 2.4 e Quadro 1 | A principal referência brasileira. Saiba quantos sinais e sinalizantes a base tem, e a acurácia relatada, para dizer por que os números não são comparáveis aos seus (seção 4.8). |
| I | ALVES; SANTOS; SOUSA (2025), ERBASE. CASTRO; CALAIS (2026), REIC. LIMA; BRANDÃO (2025), SIA/UFV. MELO (2026), TCC IFPI. | Quadro 1 | Para cada um: técnica, número de sinais e por que exige treino ou gravação. O Quadro 1 resume isso, e você precisa defender a última linha dele. |

### 1.6 Jogos, retorno e avaliação (seções 2.3, 3.6, 3.7 e 3.8)

| Prior. | Referência | Onde o TCC usa | O que você precisa saber |
| --- | --- | --- | --- |
| I | DETERDING et al. (2011). From game design elements to gamefulness. MindTrek. | 2.3 | A definição de gamificação: elementos de jogo em contextos que não são jogo. Saiba dizer se o Sinais da Ciência é jogo ou gamificação. É um jogo, e o Laboratório é que usa elementos de jogo. |
| I | KAPP (2012). *The gamification of learning and instruction*. Pfeiffer. | 2.3 e 3.7 | O retorno imediato e o desafio na medida certa. |
| E | HATTIE; TIMPERLEY (2007). The power of feedback. *Review of Educational Research*. | 3.6 | As três perguntas do retorno: para onde vou, como estou indo e qual o próximo passo. O retorno específico por parâmetro responde a "qual o próximo passo". É o melhor argumento pedagógico do trabalho. |
| E | NIELSEN; MOLICH (1990). Heuristic evaluation of user interfaces. CHI. | 3.8 | Um avaliador sozinho encontra só parte dos problemas. Você mesmo cita isso como ressalva. Saiba dizer isso antes que a banca diga. |

## 2. Referências para responder sobre trabalhos futuros

O TCC não usa estas referências, mas a seção 5.4 fala de avaliação com usuários finais e de um modo pesquisa já pronto. Se a banca perguntar "como você mediria isso?", estas são as respostas que o projeto já planejou ([decisões 9](decisoes/0009-plano-de-validacao.md) e [11](decisoes/0011-pesquisa-em-uma-visita.md)).

| Referência | Para quê |
| --- | --- |
| BROOKE (1996). SUS: a "quick and dirty" usability scale. | Escala de usabilidade do questionário do modo pesquisa. |
| LOURENÇO; CARMONA; LOPES (2022). Tradução e adaptação transcultural da SUS para o português do Brasil. *Aquichan*, v. 22, n. 2, e2228. DOI 10.5294/aqui.2022.22.2.8. | A versão brasileira validada da SUS. |
| WILCOXON (1945). Individual comparisons by ranking methods. *Biometrics Bulletin*. | O teste pareado entre o pré e o pós-teste, para amostras pequenas. |
| READ; MACFARLANE (2006). Using the Fun Toolkit… IDC 2006. | Questionários adaptados para crianças, como o Smileyometer. |
| BRASIL. CNS, Resolução 510/2016, e Lei 13.709/2018 (LGPD), art. 14. | A ética com menores e os dados pseudonimizados. |
| Sinais-termos científicos em Libras: uma reflexão sobre a escassez e a necessidade de padronização. *Ciência & Educação*, v. 30, e24007, 2024. DOI 10.1590/1516-731320240007. | Reforça a seção 2.2 com um texto recente. Pode valer acrescentá-lo ao TCC. |

## 3. O que no texto está diferente do código

Conferi o texto contra o código em 16/11/2026. A banca pode abrir o repositório, que está citado na nota 3, então vale corrigir o texto antes da entrega final ou ao menos saber explicar na fala.

| Onde no TCC | O texto diz | O código hoje | Sugestão |
| --- | --- | --- | --- |
| 4.2 | `[INSERIR: capturas de tela…]` | O marcador ainda está no texto. | Inserir as capturas. A interface mudou nas versões 0.5.0 a 0.7.0, com ícones próprios, cabeçalho novo e sala online nova, então capture a versão atual. |
| Quadro 7 | OpenMoji, CC BY-SA 4.0, "ícones das cartas" | O OpenMoji foi removido na versão 0.5.0. Os ícones e as ilustrações agora são desenhos próprios, em SVG, no próprio código ([decisão 15](decisoes/0015-identidade-visual-e-acessibilidade.md)). | Trocar a linha por "Desenhos próprios em SVG, ícones e ilustrações, licença MIT, a mesma do código". Assim o RNF01 fica ainda mais limpo. |
| 3.6 (d) e Equação 1 | Os quatro atributos da pose usam os pontos em metros. | A orientação da palma usa os **pontos da imagem**. Os pontos em metros erravam com a mão apontando para baixo ([decisão 14](decisoes/0014-alfabeto-e-orientacao-da-palma.md), correção de 15/11/2026). Os dedos, o polegar e a abertura continuam em metros. | Dizer que a palma é calculada com os pontos da imagem. Vale contar que, em testes do autor, a palma estava invertida e foi corrigida em 15/11. É um bom exemplo do ciclo construir, avaliar e ajustar. |
| Quadro 9 | G e L; H, K, R e U; I e J; N e P aceitos como H; H aceito como N. | O teste também lista **F e T**, aceitas uma pela outra, e **H aceito como P** quando feito com outra palma permitida. | Acrescentar as duas linhas. |
| 4.6 | "J e K têm movimento reto, Z tem movimento de vaivém" | J pede reto ou semicircular (descritores 1 e 3). X pede giro do pulso ou repetido (10 e 15). Z pede vaivém ou repetido (13 e 15). | Opcional: citar os descritores, ou dizer "principalmente". |
| 3.2 | "O repositório reúne 14 ADRs" | São 16. A 15 trata da identidade visual e a 16 das versões. | Atualizar o número, ou dizer "14 ADRs até a versão avaliada". |
| 4.3 | "31 arquivos de especificação" | São 38 arquivos e 496 testes. | Atualizar. O número de testes impressiona mais que o de arquivos. |
| 5.4 | "registro **anônimo** de eventos" | Os eventos são **pseudonimizados**: o código do participante liga os eventos da mesma pessoa ([decisão 10](decisoes/0010-coleta-de-dados-da-pesquisa.md)). | Trocar por "pseudonimizado". Para a LGPD, anônimo e pseudonimizado são coisas diferentes, e a banca pode notar. |
| 4.4 | Só a medição na máquina de desenvolvimento. | Em 15/11/2026, o Lighthouse, com celular simulado e 4G lento, deu 97 a 99 de desempenho e 100 de acessibilidade. O primeiro conteúdo aparece em 1,7 s, e o código do jogo tem cerca de 110 kB compactado. | Opcional: acrescentar como medida de carregamento. A ressalva de que falta medir quadros por segundo em celular real continua. |

O que confere com o código:
- os limiares do Quadro 8 e da seção 3.6 (0,6 por dedo, margem de 0,1, 240°, 1,4 e 1,8, três larguras de rosto, 0,8, 60%, 180° e 50°);
- o enquadramento (9%, 32%, 18% e 0,75 s);
- o Laboratório (3 s, a cada 250 ms) e os limites do retorno (3 itens no Laboratório, 2 na revelação);
- as cerca de mil linhas do módulo (995);
- o fato de o Reconhecimento só importar o Glossário e de o Desafio não importar o Reconhecimento.

## 4. Perguntas prováveis da banca

| Pergunta | Onde está a resposta |
| --- | --- |
| Por que Design Science Research e não, por exemplo, um estudo de caso? | 3.1: o objetivo é construir e avaliar um artefato. Hevner et al. (2004), Peffers et al. (2007) |
| Um avaliador só é suficiente? | Não para generalizar, e o texto diz isso: 3.8 e 5.3, Nielsen e Molich (1990), FEDS formativa (Venable et al., 2016) |
| Por que regras e não um modelo treinado? | 1.1, 2.4, Quadro 6, Koller (2020), Rastgoo et al. (2021), Rezende (2021) |
| Se só 1 de 10 sinais teve nota máxima, o módulo funciona? | 4.8: a abordagem é viável, a precisão depende de calibração, e os números vêm de uma tentativa informal, sem comparação possível com as acurácias da seção 2.5 |
| O que torna o módulo reutilizável, na prática? | 3.5 e 4.1: o alfabeto entrou como dados, sem mudar `evaluateSign`. DDD (Evans), portas e adaptadores (Cockburn) |
| O que é DDD aqui, concretamente? | Quadro 5, objetos de valor, serviço de domínio e camada anticorrupção (3.5) |
| Os ajustes melhoraram o reconhecimento? | Não se sabe, e o texto diz isso: 4.6 e 5.3, ainda não foram reavaliados com pessoas |
| Por que o jogo não é bilíngue? | 1.4 e 3.7: a interface é em português, e o design não parte da modalidade espaço-visual |
| E a expressão facial? | 1.4 e 5.3: não é conferida. Quadros e Karnopp (2004) sobre expressões não manuais |
| Por que não distinguir tronco de espaço neutro? | 3.6 e Quadro 12: a câmera comum não tem profundidade |
| E a privacidade? | RNF03 e 3.9: a câmera é processada no aparelho e nenhuma imagem é enviada |
| Funciona em celular simples? | 4.4 e 5.3: ainda não foi medido. O Laboratório mostra os quadros por segundo. Hoje há medidas de carregamento pelo Lighthouse |
| Quais são os próximos passos? | 5.4: medir a acurácia pelo alfabeto, avaliar com pessoas fluentes e depois o público final, com o modo pesquisa |

## 5. Ordem sugerida se o tempo for curto

1. Hevner et al. (2004) e Peffers et al. (2007), com o Quadro 2 do TCC.
2. Venable et al. (2016), só a parte de estratégias de avaliação.
3. Evans (2004): os capítulos sobre contextos delimitados, objetos de valor e camada anticorrupção.
4. Carvalho (2024) e Carvalho, Kumada e Benitez (2025).
5. Quadros e Karnopp (2004), o capítulo de fonologia.
6. Zhang et al. (2020) e Rezende (2021).
7. Hattie e Timperley (2007).
8. A seção 3 deste roteiro, para corrigir o texto.
