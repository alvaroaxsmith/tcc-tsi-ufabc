# Wiki técnica do Sinais da Ciência

Documentação técnica do protótipo do TCC em Tecnologias e Sistemas da Informação na UFABC. É para quem vai manter, estender ou avaliar o código. Para uma visão geral do jogo, comece pelo [README](../../README.md).

## O que é

O Sinais da Ciência é um jogo de cartas no navegador. A pessoa vira uma carta e responde fazendo o sinal em Libras na frente da câmera do celular. O reconhecimento roda no próprio aparelho, com o MediaPipe e regras escritas à mão sobre os parâmetros da Libras: configuração de mão, locação e movimento. Nenhuma imagem da câmera sai do aparelho.

## Páginas

| Página | Conteúdo |
| --- | --- |
| [Arquitetura](Arquitetura.md) | Camadas, portas e adaptadores, raiz de composição e fluxo de uma rodada |
| [Reconhecimento de sinais](Reconhecimento-de-sinais.md) | Do quadro da câmera às estrelas: mão, palma, locação, movimento e níveis |
| [Baralhos e conteúdo](Baralhos-e-conteudo.md) | Alfabeto, Ciências, formato dos termos e como acrescentar cartas |
| [Telas e modos de jogo](Telas-e-modos-de-jogo.md) | Rotas, Desafio de Sinais, modo online, Aprender, Laboratório e Baralhos |
| [Modo pesquisa](Modo-pesquisa.md) | Jornada do participante, eventos, Worker e banco D1 |
| [Interface e acessibilidade](Interface-e-acessibilidade.md) | Desenhos em SVG, cores, contraste, animações e regras de acessibilidade |
| [Desenvolvimento](Desenvolvimento.md) | Como rodar, testar, convenções de código e de commit |
| [Implantação](Implantacao.md) | Cloudflare, Worker, cabeçalhos, cache e integração contínua |
| [Versões e lançamentos](Versoes-e-lancamentos.md) | Versionamento, tags, histórico e como lançar uma versão |

## Outros documentos do repositório

- [Decisões](../decisoes/README.md): cada decisão de arquitetura, reconhecimento, regra de jogo ou dados de terceiros, com contexto e alternativas.
- [Limitações conhecidas](../limitacoes-conhecidas.md).
- [Guia da pesquisa](../guia-da-pesquisa.md): como conduzir o estudo com participantes.
- [Regras de engenharia](../specs/engineering-rules.md), em inglês.
- [Licenças de terceiros](../third-party-licenses.md).
- [Histórico de versões](../../CHANGELOG.md).

## Números rápidos

| Item | Valor |
| --- | --- |
| Baralhos | Alfabeto (26 letras, iniciante) e Ciências (10 termos, intermediário) |
| Cartas por partida | 6 |
| Jogadores | 1 a 4 na mesma câmera, até 8 online |
| Janela para sinalizar | 8 s no jogo, 5 s na pesquisa |
| Dependências de execução | MediaPipe Tasks Vision, Trystero e a fonte Atkinson Hyperlegible |
