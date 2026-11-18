# Histórico de versões

Todas as mudanças que alguém usando o jogo percebe ficam registradas aqui. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e os números seguem o [Versionamento Semântico](https://semver.org/lang/pt-BR/). Enquanto o projeto for um protótipo, a versão fica em `0.x.y`. Como versionar e publicar está na [decisão 16](docs/decisoes/0016-versoes-e-historico.md).

As versões de 0.1.0 a 0.5.0 foram marcadas depois, em 15/11/2026, nos commits que fecham cada etapa. Nesses commits o `package.json` ainda dizia `0.1.0`.

## [Não lançado]

## [0.8.0] - 17/11/2026

### Alterado

- Câmera: a silhueta de posição some quando o rosto está bem enquadrado e só volta se o rosto ficar fora do lugar por 3 segundos.

### Corrigido

- Laboratório: os chips Mão, Local e Movimento não aparecem mais por cima do aviso "Antes de começar".

## [0.7.0] - 15/11/2026

### Alterado

- Tela Jogar online:
  - **Entrada:**
    - o círculo com a inicial do apelido e o botão "Sortear outro";
    - "Criar uma sala" vem primeiro, e "Entrar numa sala" vem primeiro quando a pessoa abre um convite;
    - o campo do código mostra um exemplo, e a tecla Enter entra na sala.
  - **Conexão:** "Entrando na sala" aparece com um ícone animado.
  - **Sala:**
    - o código fica em destaque, com o convite como próximo passo para quem está sozinho na sala;
    - os jogadores aparecem com a cor e a inicial;
    - um contador mostra quantos lugares estão ocupados, por exemplo "2 de 8";
    - um lugar vazio mostra "Esperando mais gente entrar".

## [0.6.0] - 15/11/2026

### Adicionado

- Versão da build no rodapé da tela inicial, lida do `package.json` na hora da build.
- Este histórico de versões e as tags `v0.1.0` a `v0.6.0` no repositório.
- Wiki técnica em `docs/wiki/`, no formato de wiki do GitHub.

### Alterado

- Cabeçalho das telas internas: o botão de voltar mostra a palavra "Voltar", o logo aparece pequeno no canto, e o título vem com o ícone da tela, o mesmo do menu inicial.

## [0.5.0] - 15/11/2026

### Adicionado

- Identidade visual própria: logo com o leque de cartas, ícones e ilustrações desenhados em SVG no próprio código, sem dependências novas.
- Animações curtas: leque do logo, virada da carta, estrelas acendendo, comemoração do acerto, anel da contagem regressiva, entrada do menu e chips do Laboratório. Todas respeitam a opção "reduzir movimento" do celular.
- Teste automático de contraste das cores da interface.

### Alterado

- Cores escurecidas para chegar ao contraste mínimo, foco do teclado bem visível e texto que acompanha o tamanho de letra do celular.
- Chaves grandes com "Ligado" e "Desligado" nos baralhos, e cartões para escolher o nível.
- Erro de câmera mostrado com ícone, sem o bloco vermelho.

### Removido

- Desenhos do OpenMoji, substituídos pelos desenhos próprios.
- Aviso de que as regras das letras ainda não foram revisadas por uma pessoa fluente em Libras.

### Corrigido

- Orientação da palma, que estava invertida.
- Animações que repetiam a cada atualização da tela.

## [0.4.0] - 12/11/2026

### Adicionado

- Baralho do alfabeto manual, com as 26 letras, ligado de início e com trechos do vídeo "Alfabeto em Libras" em câmera lenta.

### Corrigido

- G, Q e Z confundidos com outras letras quando feitos de outro jeito permitido.
- Jogador com 2 estrelas agora recebe a dica do que faltou.
- Laboratório mostra a semelhança da mão quando só a palma está errada, e avisa quando não consegue acompanhar as mãos.
- Falha no acompanhamento das mãos diferenciada da câmera negada.
- Guia de enquadramento escondido com a câmera desligada.
- Vídeos das letras em câmera lenta desde a primeira repetição.
- Endereços que não são telas levam à tela inicial.

## [0.3.0] - 12/11/2026

### Adicionado

- Baralhos e níveis Fácil e Normal, escolhidos numa tela própria e compartilhados pelo anfitrião no modo online.
- Ajuda de enquadramento: posição ideal, dicas e conselhos ao vivo na frente da câmera.
- Laboratório com prática ao vivo e tentativas registradas nos dois níveis.
- Retorno específico do que corrigir depois de cada carta.
- Orientação da palma como parte da configuração de mão.

### Corrigido

- Sala online continua aberta quando o anfitrião olha o nível.
- Pessoas ao fundo ignoradas, conselhos mais estáveis e dicas fora das rodadas.

## [0.2.0] - 31/10/2026

### Adicionado

- Modo pesquisa por link pessoal: consentimento, testes de produção e de recepção, uma partida e questionário, numa visita de cerca de 15 minutos.
- Cloudflare Worker que guarda os eventos da pesquisa no D1 e exporta em CSV.
- Gerador de códigos de participante e guia da pesquisa.

### Corrigido

- Eventos guardados no aparelho até o servidor aceitar ou recusar.
- Vídeos do teste de recepção tocam só o sinal.

## [0.1.0] - 15/10/2026

### Adicionado

- Desafio de Sinais com o baralho de Ciências do Glossário Librateca, de 1 a 4 jogadores na mesma câmera.
- Reconhecimento por configuração de mão, locação e movimento, protegido contra falsos positivos.
- Modo online com salas compartilhadas, cada jogador no próprio celular.
- Hospedagem na Cloudflare.

[Não lançado]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.8.0...HEAD
[0.8.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/alvaroaxsmith/tcc-tsi-ufabc/releases/tag/v0.1.0
