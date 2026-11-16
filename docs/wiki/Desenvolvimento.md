# Desenvolvimento

## Requisitos

- Node.js 22 (versão em `.nvmrc`). O README pede no mínimo a 20.
- Um celular na mesma rede Wi-Fi para testar a câmera de verdade.

## Comandos

```bash
npm install        # instala e roda o postinstall, que copia o runtime do MediaPipe e baixa os modelos para public/mediapipe
npm run dev        # servidor HTTPS com certificado próprio, acessível pela rede local
npm test           # roda todas as especificações uma vez (Vitest)
npm run test:watch # roda as especificações a cada mudança
npm run build      # confere os tipos (tsc --noEmit) e gera dist/
npm run preview    # serve o dist/ para conferir a build
npm run glossary   # copia de novo o retrato do baralho de Ciências do Glossário Librateca
npm run participants -- 20 https://<site>   # gera 20 códigos e links de participante
```

- **Câmera no celular:** só funciona em HTTPS. O `npm run dev` usa `@vitejs/plugin-basic-ssl`, e o navegador avisa que o certificado não é confiável, o que é esperado.
- **Pasta `public/mediapipe`:** fica fora do git e é recriada pelo `npm install`.

## Convenções

As regras completas estão em [engineering-rules.md](../specs/engineering-rules.md). As principais:

- **Idiomas:** código, nomes e testes em inglês, e texto para o usuário em português do Brasil.
- **Comentários:** o código não tem comentários. Os nomes contam a intenção, e as funções são pequenas.
- **Arquitetura:** hexagonal, ligada só em `src/main.ts` (ver [Arquitetura](Arquitetura.md)).
- **Nomes de arquivo:** em kebab-case, com o papel no sufixo:

| Sufixo | Papel |
| --- | --- |
| `.model.ts` | Tipos do domínio e funções puras sobre eles |
| `.service.ts` | Serviço do domínio ou caso de uso |
| `.util.ts` | Ajudante genérico puro |
| `.data.ts` | Dados estáticos e textos |
| `.port.ts` / `.adapter.ts` | Porta e sua implementação |
| `.controller.ts` / `.view.ts` | Fluxo da tela e montagem do DOM |
| `.spec.ts` / `.fixture.ts` / `.fake.ts` | Teste, dados de teste e dublê de porta |
| `.script.mjs` | Script Node de apoio |

- **Dependências:** novas só de código aberto ou gratuito, sempre creditadas em [third-party-licenses.md](../third-party-licenses.md). A interface não usa nenhuma.

## Testes

- **Onde ficam:** em `tests/`, espelhando `src/`. O ambiente é Node, sem DOM.
- **Domínio e aplicação:** escritos primeiro o teste e depois o código. Os serviços usam falsos para todas as portas (`tests/support/*.fake.ts`).
- **Acaso:** é injetado. Os testes usam um gerador com semente (`seeded-random.util.ts`).
- **Reconhecimento:**
  - os testes usam mãos sintéticas (`synthetic-hand.fixture.ts`, `synthetic-sign.fixture.ts`, `letter-sign.fixture.ts`) e mãos reais gravadas (`recorded-hands.fixture.ts`);
  - cada sinal aceito precisa de testes de quase acerto que devem ser recusados.
- **Interface:** os testes conferem dados, como as cores dos desenhos e o contraste lido do CSS real (`style-tokens.fixture.ts`).
- **Worker:** os testes ficam em `tests/worker/` e usam um banco falso.

## Commits e registros

- **Mensagens:** seguem o Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`), separadas por assunto, e cada commit compila e passa nos testes.
- **Decisões:** toda decisão de arquitetura, reconhecimento, regra de jogo ou dados de terceiros vira um arquivo em [docs/decisoes/](../decisoes/README.md), em pt-BR.
- **Limitações:** toda limitação conhecida vai para [limitacoes-conhecidas.md](../limitacoes-conhecidas.md).
- **Histórico:** toda mudança que alguém usando o jogo percebe entra em "Não lançado" no [CHANGELOG.md](../../CHANGELOG.md).
- **Envio:** enviar para a `main` publica o site (ver [Implantação](Implantacao.md)).

## Planos e especificações

- **Onde ficam:** as funcionalidades maiores têm especificação em `docs/superpowers/specs/` e plano de implementação em `docs/superpowers/plans/`.
- **Rascunhos:** a pasta `.superpowers/` guarda rascunhos locais e fica fora do git.
