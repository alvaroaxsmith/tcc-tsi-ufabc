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

Os vídeos do glossário começam com uma vinheta que mostra o nome do termo. O teste começa cada vídeo 1,5 segundo depois do início para pular essa vinheta.

Antes do estudo, abra cada vídeo da primeira forma de cada termo no YouTube e anote em que segundo a vinheta termina e o sinal começa. Corrija o valor do termo em `src/adapters/driving/web/research/reception-video-starts.data.ts`, se for diferente. Depois, faça o teste de recepção com um código de teste e confirme que nenhum vídeo mostra o nome do termo.

## 3. Gerar os códigos dos participantes

```bash
npm run participants -- 20 https://<endereço do jogo>
```

O comando mostra um código e um link por linha. Guarde a lista numa planilha **só sua**, separada dos dados, com uma coluna para a pessoa a quem você enviou cada link. É essa planilha que torna os dados pseudonimizados, e não anônimos.

## 4. Conduzir o estudo

- Envie a cada pessoa o link dela. O link abre o termo de consentimento, e depois o jogo guia a pessoa pelas etapas.
- Quem recusa o termo, tem menos de 18 anos ou já sabe Libras vê uma mensagem de agradecimento, e nenhum dado é enviado.
- As etapas liberam sozinhas: a sessão 2 abre 20 horas depois da sessão 1, a sessão 3 abre 20 horas depois da sessão 2, e o teste de memória abre 7 dias depois do teste final.
- Mande os lembretes à mão, pelo WhatsApp ou outro meio, quando a próxima etapa abrir.
- A jornada fica guardada no celular da pessoa. Ela precisa usar sempre o mesmo celular e o mesmo navegador.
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
- Uma etapa interrompida recomeça como nova tentativa. Cada `session_started` e cada `session_ended` tem o número da tentativa (`attempt`). Use só a tentativa que tem `session_ended`, ou seja, a que foi concluída.
- **Medida principal:** para cada participante, conte os `reception_answered` com `correct: true` no `pretest`, no `posttest` e no `retention` (de 0 a 10). Compare pré com pós e pré com retenção pelo teste de Wilcoxon pareado e informe o tamanho do efeito.
- **Produção:** some as estrelas dos `production_scored` em cada etapa e veja qual parâmetro (`handshape`, `location`, `movement`) mais falha.
- **Curva das sessões:** média das estrelas dos `card_attempted` em `session1`, `session2` e `session3`.
- **SUS:** para os itens ímpares (`sus01`, `sus03`, ...), subtraia 1 da resposta. Para os pares (`sus02`, `sus04`, ...), subtraia a resposta de 5. Some os 10 resultados e multiplique por 2,5. A nota vai de 0 a 100, e acima de 68 conta como boa usabilidade.
- **Desempenho:** os `capture_performance` mostram quadros por segundo e tempo de inferência em celulares reais, o que atende à limitação de desempenho já registrada.
