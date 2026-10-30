# 1. Glossário Librateca como fonte dos sinais

**Situação:** aceita, em 15/10/2026. Corrigida em 22/10/2026 para descrever como os dados foram obtidos.

## Contexto

O jogo precisa de sinais de ciências em Libras para montar as cartas e mostrar o sinal correto. A primeira versão do protótipo dependia de gravações feitas pela equipe dentro do próprio jogo, e o jogo chegava vazio até alguém gravar. Bases públicas de vídeo, como a MINDS-Libras, exigiriam baixar vários gigabytes e não têm termos de ciências.

## Decisão

Usar o [Glossário Librateca](https://katekumada.com.br/glossario-librateca) como fonte dos termos, dos vídeos e da descrição de cada sinal.

- O jogo guarda um **retrato fixo** dos termos escolhidos em `src/domain/glossary/science-deck.data.ts`. O retrato é gerado pelo comando `npm run glossary`, que copia os dados do site do glossário uma única vez. Veja "Como os dados foram obtidos", abaixo.
- O jogo **não se comunica com o glossário durante a partida**. Assim ele funciona mesmo se o site mudar ou sair do ar.
- Os vídeos são **exibidos pelo player do YouTube**, no domínio `youtube-nocookie.com`. Nenhum vídeo é baixado nem hospedado pelo projeto.
- Cada sinal mostra a **fonte original** indicada pelo glossário, e a tela "Aprender os sinais" leva ao glossário.

O deck tem 10 termos: Célula, Sistema Solar, Coração, Calor, Folha, Corpo Humano, Floresta Tropical, Fotossíntese, Vertebrado e Molécula. Eles foram escolhidos por existirem no glossário, por terem uma imagem clara para a carta e por usarem sinais de uma ou duas mãos sem sequências longas.

## Como os dados foram obtidos

**A Librateca não oferece uma API pública.** Não há documentação, termos de uso nem anúncio de acesso para terceiros.

O site do glossário é feito em Next.js e, para montar as próprias páginas, busca os dados em endereços internos que devolvem JSON:

| Endereço | Conteúdo |
| --- | --- |
| `katekumada.com.br/api/v1/words/{termo}` | Nome do termo e variações do sinal: link do vídeo no YouTube, fonte, configurações de mão, locações e movimentos |
| `katekumada.com.br/api/v1/locations` | Nomes das locações |
| `katekumada.com.br/api/v1/movements` | Nomes e características dos movimentos |

Esses endereços foram encontrados inspecionando o JavaScript do próprio site. O script `scripts/fetch-glossary-deck.script.mjs` os consultou uma única vez, em 15/10/2026, com uma pausa entre as consultas para não sobrecarregar o site. Foram 10 termos, no total de 12 consultas. O resultado ficou gravado em `src/domain/glossary/science-deck.data.ts` e `src/domain/glossary/librateca-parameters.data.ts`.

Na prática, os dados foram **coletados do site de forma automatizada**, e não obtidos por um serviço oferecido pela autora. No texto do TCC, isso deve ser descrito como coleta dos dados do site, e não como uso de API.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Gravar os sinais no próprio jogo | O jogo ficaria vazio até alguém gravar. A ferramenta de gravação também aumentava o código e o armazenamento no aparelho. |
| Base MINDS-Libras, com licença CC BY 4.0 | Tem 20 sinais do dia a dia, nenhum de ciências, e exige baixar vários gigabytes. |
| Base V-LIBRASIL | A licença CC BY-NC-ND não permite redistribuir os vídeos sem autorização. |
| Avatar do VLibras | Gera qualquer palavra, mas a comunidade surda critica a naturalidade dos sinais. |

## Consequências

- O vocabulário básico de ciências para crianças, como água, sol e chuva, não existe no glossário. O deck usa termos um pouco mais técnicos.
- O site declara "Todos os direitos reservados". O uso atual se limita a exibir os vídeos pelo YouTube e a copiar dados descritivos dos sinais, com crédito. **A autorização formal da autora do glossário foi pedida em 30/10/2026**, inclusive para a coleta automatizada dos dados e o uso no estudo da [decisão 11](0011-pesquisa-em-uma-visita.md). Enquanto a resposta não chega, o projeto segue supondo que ela aceita. Se ela recusar algum uso, esse conteúdo sai do jogo.
- Alguns termos devolvem erro nos endereços internos do site, como "Ciclo da Água", "Oxigênio" e "Clima". Eles ficaram fora do deck.
