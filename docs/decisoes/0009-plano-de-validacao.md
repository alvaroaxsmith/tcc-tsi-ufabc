# 9. Plano de validação da aprendizagem e da usabilidade

**Situação:** aceita, em 22/10/2026. A fase 1 foi implementada em 22/10/2026 no modo pesquisa do jogo ([decisão 10](0010-coleta-de-dados-da-pesquisa.md)). Em 30/10/2026, o desenho temporal da fase 1 foi substituído pela [decisão 11](0011-pesquisa-em-uma-visita.md): uma única visita de cerca de 15 minutos, sem sessões em dias diferentes e sem teste de retenção. As partes substituídas estão marcadas abaixo.

## Contexto

O TCC precisa de um objetivo que possa ser medido com dados. O público-alvo do jogo são crianças surdas e, em segundo plano, crianças ouvintes. Coletar dados de crianças exige aprovação do Comitê de Ética em Pesquisa (CEP), e o autor optou por não depender dessa aprovação na primeira fase.

Uma criança surda que já usa Libras não está aprendendo Libras. O que o jogo pode ensinar a qualquer público é o sinal dos termos científicos do deck, que poucas pessoas conhecem.

## Decisão

### Objetivo

Verificar se adultos ouvintes que não sabem Libras **aprendem os 10 sinais científicos do deck** jogando, e se o jogo é utilizável. O mesmo instrumento serve depois para crianças, na fase 2.

### Fase 1: adultos ouvintes

**Participantes.**
- No mínimo 15 adultos ouvintes, sem limite máximo. O autor tem acesso a professores e turmas, então a amostra pode ser maior.
- Critérios de inclusão, perguntados no consentimento: ter 18 anos ou mais e não saber Libras. Quem não atende fica fora da análise.
- Alunos menores de idade não entram na coleta, mesmo vindos das mesmas turmas.
- Se a amostra passar de cerca de 40 pessoas, é possível comparar subgrupos, como professores e não professores, sem mudar o desenho.

**Desenho.** *Substituído pela [decisão 11](0011-pesquisa-em-uma-visita.md).* Desenho original: um grupo só, sem grupo de controle, tudo remoto, no celular do próprio participante:

| Etapa | Quando |
| --- | --- |
| Consentimento e pré-teste | Dia 1 |
| Sessões de jogo 1, 2 e 3 | Em dias diferentes, com pelo menos 20 horas entre elas |
| Pós-teste e questionário | Logo depois da sessão 3 |
| Teste de retenção | 7 dias depois do pós-teste |

*Substituído pela [decisão 11](0011-pesquisa-em-uma-visita.md), que tem uma partida de 10 cartas.* Cada sessão de jogo tinha duração fixa de 2 partidas de 5 cartas, que juntas passam pelos 10 termos do deck uma vez cada. Assim, todos treinam os mesmos termos na mesma quantidade. O autor envia os lembretes à mão, e o app não pede contato.

No teste inicial e no final, a produção vem antes da recepção. Se a recepção viesse primeiro, os vídeos ensinariam o sinal antes de a pessoa tentar fazê-lo.

**Medida principal: teste de recepção.** O jogo mostra o vídeo do sinal e a pessoa escolhe a imagem certa entre 4. A nota vai de 0 a 10. O mesmo teste é aplicado no pré e no pós. A retenção saiu com a decisão 11.

**Medidas secundárias.**
- Teste de produção: o jogo mostra a imagem e a pessoa faz o sinal. A nota é dada pelo reconhecedor, de 0 a 3 estrelas, com a nota de cada parâmetro (mão, locação, movimento).
- Estrelas de cada carta da partida.
- Questionário depois do pós-teste: a SUS (System Usability Scale) na versão validada em português, 4 itens Likert (diversão, vontade de jogar de novo, aprendizagem percebida e se as estrelas pareceram justas) e 2 perguntas abertas (o que mais ajudou e o que atrapalhou). No jogo, os itens da SUS trocam "sistema" por "jogo". Antes do estudo, o autor confere o texto com a versão validada que vai citar no TCC e registra a citação aqui.

**Análise.**
- Teste de Wilcoxon pareado entre pré e pós, com tamanho do efeito. Ele funciona com amostra pequena e não supõe distribuição normal.
- Hipótese: a nota do pós é maior que a do pré.
- SUS acima de 68 é considerada boa usabilidade.
- A nota por parâmetro mostra qual parâmetro da Libras é mais difícil.

**Cuidados para o teste não ficar viciado.**
- Durante os testes, a tela "Aprender os sinais" e a revelação ficam bloqueadas, e o teste não mostra se a resposta está certa.
- O modo pesquisa não tem "Rever os sinais" ([decisão 11](0011-pesquisa-em-uma-visita.md)).
- A ordem das perguntas e a posição das alternativas são sorteadas em cada teste.
- As alternativas erradas são sorteadas entre os termos do próprio deck.

### Validação do reconhecedor

Um estudo à parte, pequeno, com surdos adultos ou intérpretes como avaliadores especialistas. Eles fazem cada sinal do deck do jeito certo e também com erros de propósito, como mão ou locação erradas. O resultado é a taxa de acerto nos sinais certos e a taxa de falso positivo nos sinais errados.

Os mesmos avaliadores dão uma entrevista curta e semiestruturada sobre a qualidade dos sinais, os vídeos e a adequação do jogo para crianças surdas. As respostas são anotadas pelo autor, fora do app. O consentimento deles é dado em Libras, com intérprete ou em vídeo.

### Crianças: teste de usabilidade sem coleta

Presencial, numa escola ou instituição, com autorização dela. O jogo roda **sem telemetria**, e o autor observa com um roteiro em papel: onde a criança travou, quando pediu ajuda e se pareceu se divertir. O TCC só usa achados qualitativos sem identificação, como "3 de 6 crianças não entenderam o botão X".

### Fase 2: crianças com coleta, condicional ao CEP

A orientadora, como pesquisadora responsável, pode submeter ao CEP da UFABC, em paralelo à fase 1, uma fase 2 com crianças usando o mesmo app e o mesmo modo pesquisa. A fase 2 só acontece se for aprovada, e exige:

| Requisito | Detalhe |
| --- | --- |
| Aprovação do CEP | Pela Plataforma Brasil, segundo as Resoluções CNS 466/2012 e 510/2016. Crianças são participantes vulneráveis. |
| TCLE dos responsáveis | Consentimento específico e em destaque de pelo menos um dos pais, em linguagem simples (LGPD, art. 14). Versão em Libras para responsáveis surdos. |
| TALE da criança | Assentimento adaptado à idade, em Libras para crianças surdas. A criança pode recusar mesmo com autorização dos pais. |
| Anuência da instituição | Autorização escrita da escola ou da secretaria de educação. |
| Instrumentos adaptados | A SUS e os itens Likert trocados por uma escala de carinhas, como o Smileyometer, e instruções em Libras. |

Se a fase 2 não for aprovada, o TCC fica com a fase 1 e o teste de usabilidade com crianças.

### Privacidade

- O código do participante é aleatório. A planilha que liga o código a uma pessoa fica só com o autor, separada dos dados. Por isso, os dados são **pseudonimizados**, e não anônimos, e o TCC deve usar essa palavra.
- Não há nome, e-mail, imagem nem IP nos dados.
- Quem desistir informa o código, e os eventos dele são apagados.
- O banco e a planilha são apagados depois da defesa. O TCC guarda só resultados agregados ou sem código.
- A orientadora decide se a fase 1 também precisa ir ao CEP. A coleta foi desenhada para facilitar a aprovação, caso precise.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Medir só usabilidade e engajamento | Não responde se o jogo ensina. |
| Objetivos diferentes para surdos e ouvintes | Exigiria dois instrumentos. O vocabulário científico é novo para os dois públicos. |
| Pré e pós-teste numa sessão só | Recusada aqui porque mede a memória do momento, não a retenção. *Adotada depois pela [decisão 11](0011-pesquisa-em-uma-visita.md)*, para a pesquisa caber em 15 minutos. |
| Sessões presenciais | O autor preferiu remoto, para alcançar mais pessoas. |
| Avaliador humano dando a nota da produção ao vivo | Exige o avaliador junto em cada teste, o que não funciona remoto. Gravar vídeo para avaliar depois guardaria rostos, que são dados sensíveis. |
| Reconhecedor como única medida de aprendizagem | Ele ainda não foi calibrado com pessoas reais. Por isso a recepção é a medida principal e o reconhecedor é validado à parte. |

## Consequências

- O TCC não pode afirmar, com dados, que crianças surdas aprendem com o jogo, a menos que a fase 2 seja aprovada e realizada.
- O jogo ganha um modo pesquisa, com consentimento, testes, questionário e uma jornada guiada, hoje numa visita só ([decisão 11](0011-pesquisa-em-uma-visita.md)). A coleta e o armazenamento estão na [decisão 10](0010-coleta-de-dados-da-pesquisa.md).
- A validação do reconhecedor também atende às pendências de calibração das decisões [2](0002-reconhecimento-por-parametros.md) e [5](0005-precisao-do-reconhecimento.md).
