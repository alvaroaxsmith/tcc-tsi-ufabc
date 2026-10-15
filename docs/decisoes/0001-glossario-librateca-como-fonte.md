# 1. Glossário Librateca como fonte dos sinais

**Situação:** aceita, em 15/10/2026.

## Contexto

O jogo precisa de sinais de ciências em Libras para montar as cartas e mostrar o sinal correto. A primeira versão do protótipo dependia de gravações feitas pela equipe dentro do próprio jogo, e o jogo chegava vazio até alguém gravar. Bases públicas de vídeo, como a MINDS-Libras, exigiriam baixar vários gigabytes e não têm termos de ciências.

## Decisão

Usar o [Glossário Librateca](https://katekumada.com.br/glossario-librateca) como fonte dos termos, dos vídeos e da descrição de cada sinal.

- O jogo guarda um **retrato fixo** dos termos escolhidos em `src/domain/glossary/science-deck.data.ts`. O retrato é gerado pelo comando `npm run glossary`, que consulta a API pública do glossário uma única vez.
- O jogo **não consulta a API durante a partida**. Assim ele funciona mesmo se a API mudar ou sair do ar.
- Os vídeos são **exibidos pelo player do YouTube**, no domínio `youtube-nocookie.com`. Nenhum vídeo é baixado nem hospedado pelo projeto.
- Cada sinal mostra a **fonte original** indicada pelo glossário, e a tela "Aprender os sinais" leva ao glossário.

O deck tem 10 termos: Célula, Sistema Solar, Coração, Calor, Folha, Corpo Humano, Floresta Tropical, Fotossíntese, Vertebrado e Molécula. Eles foram escolhidos por existirem no glossário, por terem uma imagem clara para a carta e por usarem sinais de uma ou duas mãos sem sequências longas.

## Alternativas consideradas

| Alternativa | Por que não foi escolhida |
| --- | --- |
| Gravar os sinais no próprio jogo | O jogo ficaria vazio até alguém gravar. A ferramenta de gravação também aumentava o código e o armazenamento no aparelho. |
| Base MINDS-Libras, com licença CC BY 4.0 | Tem 20 sinais do dia a dia, nenhum de ciências, e exige baixar vários gigabytes. |
| Base V-LIBRASIL | A licença CC BY-NC-ND não permite redistribuir os vídeos sem autorização. |
| Avatar do VLibras | Gera qualquer palavra, mas a comunidade surda critica a naturalidade dos sinais. |

## Consequências

- O vocabulário básico de ciências para crianças, como água, sol e chuva, não existe no glossário. O deck usa termos um pouco mais técnicos.
- O site declara "Todos os direitos reservados". O uso atual se limita a exibir os vídeos pelo YouTube e a copiar dados descritivos dos sinais, com crédito. **Falta pedir autorização formal à autora do glossário**, o que também fortalece a parceria com a UFABC no TCC.
- Alguns termos da API devolvem erro, como "Ciclo da Água", "Oxigênio" e "Clima". Eles ficaram fora do deck.
