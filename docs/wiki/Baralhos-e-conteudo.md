# Baralhos e conteúdo

## Baralhos

O catálogo fica em [`deck-catalog.data.ts`](../../src/domain/decks/deck-catalog.data.ts). Cada baralho (`Deck`) tem um `id`, um nível (`beginner` ou `intermediate`) e a lista de termos.

| Baralho | id | Nível | Cartas | Fonte |
| --- | --- | --- | --- | --- |
| Alfabeto | `alphabet` | iniciante | 26 letras | Vídeo "Alfabeto em Libras", de Kate Kumada (`mejVfgdIN0M`) |
| Ciências | `science` | intermediário | 10 termos | Retrato do Glossário Librateca |

- **Configuração inicial:** só o alfabeto vem ligado, no nível Fácil (`DEFAULT_SETTINGS` em `game-settings.model.ts`).
- **Último baralho:** não pode ser desligado. Pelo menos um baralho fica sempre ligado.
- **Onde fica salvo:** as configurações ficam no `localStorage` (`LocalStorageSettingsStore`).
- **Modo online:** o anfitrião manda os baralhos e o nível dele para a sala.
- **Pesquisa:** usa sempre o baralho de Ciências.

Decisões: [12](../decisoes/0012-baralhos-e-niveis.md) e [14](../decisoes/0014-alfabeto-e-orientacao-da-palma.md).

## Formato de um termo

```ts
type GlossaryTerm = {
  slug: string;             // identificador estável, por exemplo "celula" ou "letra-a"
  word: string;             // palavra mostrada na carta
  glyph?: string;           // símbolo grande na carta, usado pelas letras
  variations: SignVariation[];
};

type SignVariation = {
  youTubeId: string;        // vídeo do sinal, só incorporado do YouTube
  source: string | null;    // página de origem, mostrada como crédito
  dominantHandshapes: number[];
  baseHandshapes: number[]; // vazio quando o sinal usa uma mão só
  movementIds: number[];
  locationIds: number[];
  clip?: VideoClip;         // trecho do vídeo, em segundos, usado pelas letras
};
```

Um termo pode ter várias variações. O sinal vale se qualquer uma delas for feita.

## Baralho de Ciências

- [`science-deck.data.ts`](../../src/domain/glossary/science-deck.data.ts) é um retrato versionado dos dados do Glossário Librateca. O jogo nunca chama o site enquanto roda.
- `npm run glossary` copia os dados de novo, a partir dos endpoints JSON internos do site, que não são documentados ([decisão 1](../decisoes/0001-glossario-librateca-como-fonte.md)).
- Os termos são célula, sistema solar, coração, calor, folha, corpo humano, floresta tropical, fotossíntese, vertebrado e molécula.
- Os números de configuração, locação e movimento usam a numeração do Librateca, traduzida em [`librateca-mapping.data.ts`](../../src/domain/recognition/librateca-mapping.data.ts).
- Cada termo tem uma ilustração própria, escolhida pelo `slug` em `science-illustrations.data.ts`. Um termo sem ilustração mostra uma carta neutra.

## Baralho do alfabeto

- [`alphabet-deck.data.ts`](../../src/domain/glossary/alphabet-deck.data.ts) tem as 26 letras. Cada letra tem o `slug` `letra-x`, o símbolo da letra, o trecho do vídeo e a configuração de mão de número 1001 a 1026.
- As regras de cada letra ficam em [`alphabet-handshapes.data.ts`](../../src/domain/recognition/alphabet-handshapes.data.ts).
- Letras com movimento, como H, J, K, X e Z, também pedem o movimento. As outras são feitas paradas no espaço neutro.
- Os trechos tocam a meia velocidade na tela Aprender os sinais.
- As regras ainda não foram revisadas por uma pessoa fluente em Libras. Isso está nas [limitações](../limitacoes-conhecidas.md).

## Como acrescentar um termo de Ciências

1. Acrescente o termo ao script `scripts/fetch-glossary-deck.script.mjs` e rode `npm run glossary`.
2. Confira se cada configuração de mão usada existe em `handshape-catalog.data.ts`. Se não existir, descreva-a, com testes de quase acerto.
3. Confira se cada número de locação e movimento está em `librateca-mapping.data.ts`.
4. Desenhe a ilustração em `science-illustrations.data.ts`, com as cores do tema.
5. Rode `npm test` e confira o sinal no Laboratório com pessoas sinalizando.
6. Registre a mudança no `CHANGELOG.md`.

## Como acrescentar um baralho

1. Crie o arquivo de dados em `src/domain/glossary/`.
2. Acrescente o baralho a `DECKS` em `deck-catalog.data.ts`.
3. Acrescente os textos do baralho em `src/adapters/driving/web/decks/deck-text.data.ts`.
4. Registre a decisão em `docs/decisoes/`, com a fonte e a licença do conteúdo, e o crédito em `docs/third-party-licenses.md`.
