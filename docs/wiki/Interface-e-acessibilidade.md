# Interface e acessibilidade

O público são crianças e adolescentes surdos e ouvintes, de cerca de 8 a 17 anos, jogando no celular. A acessibilidade vale sempre e não depende de nenhuma opção. Decisão: [15](../decisoes/0015-identidade-visual-e-acessibilidade.md). Desenho completo: [especificação da identidade visual](../superpowers/specs/2026-11-15-visual-identity-design.md).

## Sem dependências de interface

Não há framework de interface, biblioteca de ícones nem biblioteca de animação. As views montam o DOM com o `element()` de [`dom.util.ts`](../../src/adapters/driving/web/shared/dom.util.ts), e todo o estilo está em [`app.styles.css`](../../src/adapters/driving/web/shared/app.styles.css). A única dependência visual é a fonte Atkinson Hyperlegible, feita para pessoas com baixa visão.

## Desenhos em SVG como dados

- **Tipos e construtores:** `svg-shapes.util.ts` tem os tipos (`Drawing`, `SvgNode`) e os construtores `rect`, `circle`, `ellipse`, `path`, `line`, `group`, `openHand` e `token`.
- **Desenhos:** são dados, sem marcação escrita à mão:
  - `ui-icons.data.ts` tem os ícones da interface;
  - `logo.data.ts` tem o logo, um leque de três cartas com uma mão aberta;
  - `science-illustrations.data.ts` tem uma ilustração por termo de Ciências.
- **Desenho na tela:** `svgDrawing(drawing, className, label?)` em `svg-drawing.view.ts` cria o SVG. Sem `label`, o desenho é decorativo e fica `aria-hidden`. Com `label`, vira `role="img"` com nome acessível.
- **Cores:** as cores sempre vêm de variáveis CSS, com `token('nome')`. Um teste garante que nenhum desenho usa uma cor que não está declarada no CSS.
- **Ícone de navegador:** `public/logo.svg` é uma cópia estática do logo.

## Cores e contraste

- **Variáveis:** as cores são variáveis em `:root`, no começo do `app.styles.css`.
- **Teste de contraste:** `contrast-pairs.data.ts` lista cada combinação de cor usada na interface, e `tests/adapters/contrast-pairs.data.spec.ts` lê o CSS de verdade e confere o contraste. O mínimo é 4,5:1 para texto e 3:1 para ícones, bordas e foco.
- **Ao criar uma combinação nova:** acrescente-a à lista de pares.

## Regras que valem em toda tela

- **Toque:** áreas de toque com pelo menos 48 × 48 px (`--touch`).
- **Foco do teclado:** anel escuro visível com folga clara em volta.
- **Ícones:** todo ícone vem acompanhado de texto, e nenhum significado depende só da cor. Acerto tem cor e ✓, erro tem cor e ✗.
- **Tamanho de texto:** o tamanho base é relativo (`html { font-size: 112.5% }`), então acompanha o tamanho de letra do celular. As telas cabem em 360 px de largura.
- **Mais contraste:** `prefers-contrast: more` escurece texto secundário e bordas.
- **Menos movimento:** `prefers-reduced-motion: reduce` desliga todas as animações.
- **Sem som:** o jogo nunca depende de som. O retorno é visual e, quando o aparelho permite, por vibração.

## Animações

São sete, todas com menos de 500 ms, exceto o anel da contagem:

1. leque do logo ao abrir o início;
2. virada da carta;
3. estrelas acendendo uma a uma;
4. comemoração do acerto;
5. anel da contagem durante a janela de sinalizar;
6. entrada do menu e botão encolhendo ao ser tocado;
7. chip do Laboratório pulando quando o parâmetro fica certo.

As animações de resultado só tocam para resultados novos (classe `is-entering`), e não a cada atualização da tela.

## Cabeçalho das telas

`screenHeader(título, introdução?, ícone?)` em `screen-header.view.ts`:
- **Primeira linha:** o botão "Voltar" (seta e texto, com borda de contraste 3:1) e o logo pequeno.
- **Embaixo:** o ícone da tela, o mesmo do menu inicial, ao lado do título.
- **Introdução:** com uma barra roxa à esquerda.

## Como conferir uma mudança visual

- **Contraste:** `npm test` roda o teste de contraste.
- **Tamanhos de tela:** abra no navegador em 390 × 844 e em 360 × 640 e confira que nada passa da largura da tela.
- **Opções do celular:** confira também com "reduzir movimento" ligado.
- **Lighthouse:** `npx lighthouse` contra `npm run preview` mede desempenho e acessibilidade. Em 15/11/2026, as notas foram 97 a 99 em desempenho e 100 em acessibilidade.
