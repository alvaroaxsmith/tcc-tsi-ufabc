# Guia da pesquisa

Como preparar e conduzir a fase 1 do estudo de validação da [decisão 9](decisoes/0009-plano-de-validacao.md), com a coleta de dados da [decisão 10](decisoes/0010-coleta-de-dados-da-pesquisa.md).

## 1. Preparar o banco de dados, uma única vez

Os comandos usam a conta da Cloudflare que já hospeda o jogo. Na primeira vez, o `wrangler` abre o navegador para o login.

1. Crie o banco:

   ```bash
   npx wrangler d1 create science-signs-research
   ```

   O comando mostra um `database_id`.

2. Em `wrangler.jsonc`, acrescente o Worker e o banco, com o `database_id` do passo anterior:

   ```jsonc
   "main": "worker/research-log.worker.ts",
   "d1_databases": [
     {
       "binding": "RESEARCH_DB",
       "database_name": "science-signs-research",
       "database_id": "<database_id>",
       "migrations_dir": "migrations"
     }
   ]
   ```

3. Crie a tabela no banco:

   ```bash
   npx wrangler d1 migrations apply science-signs-research --remote
   ```

4. Crie o token secreto da exportação. Use um texto longo e aleatório e guarde-o num gerenciador de senhas:

   ```bash
   openssl rand -hex 32
   npx wrangler secret put RESEARCH_EXPORT_TOKEN
   ```

5. Envie o `wrangler.jsonc` para a branch `main`. A Cloudflare publica o jogo e o Worker juntos.

6. Confira se a coleta funciona. Abra um link de teste, aceite o termo e depois exporte os dados (seção 5). O código de teste deve aparecer no CSV. Apague os dados de teste em seguida (seção 6).

## 2. Conferir os vídeos do teste de recepção

Sete dos vídeos do glossário têm uma vinheta com o nome do termo no começo e créditos no fim. O teste toca, em repetição, só o trecho do sinal de cada vídeo.

Antes do estudo, rode `npm run dev` e abra `#/research-videos` no celular. A página mostra os 10 vídeos do teste, cada um repetindo só o trecho do sinal, com a mesma cobertura que o participante vê. Os trechos já foram medidos em 31/10/2026. Deixe a página aberta por alguns ciclos de cada vídeo. Se algum mostrar o nome do termo ou os créditos, ajuste o início ou o fim do trecho daquele termo em `src/adapters/driving/web/research/reception-sign-clips.data.ts`. A página só existe no servidor de desenvolvimento.

## 3. Gerar os códigos dos participantes

```bash
npm run participants -- 20 https://<endereço do jogo>
```

O comando mostra um código e um link por linha. Guarde a lista numa planilha **só sua**, separada dos dados, com uma coluna para a pessoa a quem você enviou cada link. É essa planilha que torna os dados pseudonimizados, e não anônimos.

## 4. Conduzir o estudo

- **Antes do piloto, limpe os aparelhos de teste.** Em cada celular e navegador onde você abriu um link de pesquisa, apague os dados do site do jogo nas configurações do navegador. Use códigos novos, gerados pelo `npm run participants`, para o piloto e para o estudo.

- Envie a cada pessoa o link dela. O link abre o termo de consentimento, e depois o jogo guia a pessoa pelas etapas.
- Quem recusa o termo, tem menos de 18 anos ou já sabe Libras vê uma mensagem de agradecimento, e nenhum dado é enviado.
- A pesquisa é feita numa única visita de cerca de 15 minutos: teste inicial, uma partida de 10 cartas e teste final com o questionário ([decisão 11](decisoes/0011-pesquisa-em-uma-visita.md)). Não há lembretes nem esperas.
- Se a pessoa sair no meio, ela volta pelo mesmo link, no mesmo celular e no mesmo navegador, e retoma da etapa em que parou.
- **Antes do estudo, faça um piloto** com 2 ou 3 pessoas. Exporte os dados e calcule o tempo de cada etapa pela diferença entre o `occurred_at` do `session_started` e o do `session_ended`. Se a visita passar de 15 minutos ou sobrar muito tempo, o número de cartas da partida precisa mudar. Hoje a partida mostra os 10 termos do deck uma vez cada (`dealSessionMatches` em `src/domain/research/research-journey.model.ts`). Mudar isso exige alterar o código e registrar uma nova decisão. Apague os dados do piloto depois (seção 6).
- Se a pessoa disser que o link não funciona numa aba nova, peça para abrir o link original de novo.

## 5. Exportar os dados

```bash
curl -H "Authorization: Bearer $TOKEN" https://<endereço do jogo>/api/research/export -o eventos.csv
```

O CSV tem uma linha por evento, com as colunas `id`, `participant_code`, `stage`, `type`, `occurred_at`, `received_at` e `payload`. A coluna `payload` tem os dados do evento em JSON. Respostas abertas que começam com `=`, `+`, `-` ou `@` recebem um apóstrofo na frente, para a planilha não as executar como fórmula.

## 6. Apagar dados

Quando alguém desistir, apague os eventos do código dessa pessoa:

```bash
npx wrangler d1 execute science-signs-research --remote --command "DELETE FROM research_events WHERE participant_code = 'CODIGO'"
```

Depois da defesa, apague todos os eventos e a planilha de códigos:

```bash
npx wrangler d1 execute science-signs-research --remote --command "DELETE FROM research_events"
```

## 7. Analisar

- Use só os códigos que estão na sua planilha. Qualquer pessoa pode enviar eventos com um código inventado.
- Uma etapa interrompida recomeça como nova tentativa. Todo evento de etapa tem o número da tentativa (`attempt`). Na partida e no teste final, use a tentativa que tem `session_ended`, ou seja, a que foi concluída.
- **Teste inicial só na tentativa 1.** Use o `pretest` só com `attempt` 1. Quem não concluiu a tentativa 1 do teste inicial fica fora da medida principal, porque na segunda tentativa já tinha visto os vídeos.
- **Medida principal:** para cada participante, conte os `reception_answered` com `correct: true` no `pretest` e no `posttest` (de 0 a 10). Compare pré com pós pelo teste de Wilcoxon pareado e informe o tamanho do efeito.
- **Produção:** some as estrelas dos `production_scored` no `pretest` e no `posttest`, compare pré com pós da mesma forma e veja qual parâmetro (`handshape`, `location`, `movement`) mais falha.
- **Partida:** as estrelas dos `card_attempted` mostram como foi a produção durante o jogo.
- **SUS:** para os itens ímpares (`sus01`, `sus03`, ...), subtraia 1 da resposta. Para os pares (`sus02`, `sus04`, ...), subtraia a resposta de 5. Some os 10 resultados e multiplique por 2,5. A nota vai de 0 a 100, e acima de 68 conta como boa usabilidade.
- **Desempenho:** os `capture_performance` mostram quadros por segundo e tempo de inferência em celulares reais, o que atende à limitação de desempenho já registrada.
