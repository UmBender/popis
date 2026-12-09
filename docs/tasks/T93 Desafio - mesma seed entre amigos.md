---
id: T93
title: Desafio - mesma seed entre amigos
status: review
wave: 0
branch: task/T93-shared-challenge
depends_on: [T90, T92, T94]
adrs: [ADR-T93-1]
tags: [task]
---

# T93 Desafio - mesma seed entre amigos

## Goal

Amigos fazem a mesma rodada com a mesma configuração e a mesma seed, ao
vivo (com horário marcado) ou de forma assíncrona, e comparam o placar —
sem servidor.

## Pedido do dono (2026-12-04)

- Uma opção que gere as atividades de forma homogênea, para competir, sem
  ênfase nos pontos fracos de cada um nem viés de nível.

## Decisões do dono (2026-12-04 e grill 2026-12-06)

- **Três modos no mesmo link (`#challenge=<payload>`):**
  1. **Ao vivo com horário marcado (`startAt`):** sala de espera com
     contagem regressiva usando o relógio local, sem revelar a 1ª questão;
     a rodada começa automaticamente no horário. Quem cria pode copiar o
     link e entrar direto na sala de espera.
  2. **Sem horário:** abre a tela de desafio pronto para começar, com a
     mesma configuração e seed.
  3. **Assíncrono com placar:** criado na tela de resultado após jogar,
     levando o placar de quem desafiou; o placar do rival fica oculto até
     quem abriu o link terminar.
- **Atraso no horário marcado:** se alguém abrir o link depois de
  `startAt`, o app mostra aviso de atraso (*"Começou há Xs"* / *"já
  encerrou"*) e deixa jogar com o tempo cheio, registrando o atraso
  (ex.: `+14s`) na tela de resultado e no resumo copiável.
- **Comparação e compartilhamento no resultado:**
  - botão **Copiar resultado** (texto compacto para chat com treino,
    configuração, placar e atraso se houver);
  - botão **Desafiar com meu placar** (gera `#challenge=...` com o placar
    embutido);
  - apelido opcional (vazio vira *"Desafiante"*); quando havia placar do
    rival no link, o resultado mostra a comparação lado a lado.
- **Escopo (19 treinos):** os 17 treinos cronometrados (7 de Cálculo, Vim
  Movimento/Edição, GDB Comandos/Saída, Shell Comandos, Regex Prática,
  Ler o erro, Caça ao WA, STL, Placar) mais **Digitação Código** e
  **Digitação Texto**. Ficam fora aulas (`*-learn`), Guia, Diário,
  Revisar, Pontos fracos (`typing-weak`), Referência e Contests. Nível
  automático sempre desligado; opção **Todos** (T92/T94) suportada.
- **Onde criar e abrir:** botão **Desafiar** na configuração de cada um
  dos 19 treinos (painel inline com escolha de início — agora, `+2 min`,
  `+5 min` ou horário `HH:MM` — e apelido opcional) e botão **Desafiar
  com meu placar** na tela de resultado. Sem tela separada de colar
  código; o hash é limpo da barra de endereço ao abrir (como na T58).
- **Histórico, configuração e rejogar:** a rodada de desafio entra
  normalmente no histórico, pontos fracos, Diário e revisão (como na
  T94). A configuração do desafio é temporária e não sobrescreve a
  configuração salva do usuário no `localStorage`. **Jogar de novo** gera
  uma seed nova normal e sai do modo desafio.
- **Compatibilidade entre versões:** payload com versão de formato
  (`v: 1`) e checksum automático das primeiras questões geradas. Link
  inválido/corrompido mostra aviso e abre o app normalmente; checksum
  divergente mostra aviso de versão diferente (sugerindo recarregar), mas
  ainda permite jogar.
- **Protótipo aprovado pelo dono (2026-12-06):**
  `docs/proposals/telas/b/desafio-digitacao.html`.

## Spec

Treinos do desafio (`ChallengeDrillId`, nesta ordem): `arithmetic`,
`factoring`, `division`, `algebra`, `estimation`, `sums`, `primes`,
`vim-motion`, `vim-edit`, `gdb-commands`, `gdb-output`, `shell-commands`,
`regex-practice`, `compile-read`, `wa-hunt`, `stl`, `icpc`, `typing`,
`text`. Formato do link e checksum: ADR-T93-1.

### Contrato da camada pura (`src/challenge/`, sem DOM)

- `types.ts`: `ChallengeDrillId`, `CHALLENGE_DRILLS`, `Score`
  (`{ name, score, detail }`), `Challenge`
  (`{ v: 1, drill, config, seed, checksum, startAt?, author?, rival? }`),
  `DecodeError` (`"malformed" | "version" | "drill"`), `DecodeResult`,
  `StartChoice`, `Timing`.
- `codec.ts`: `encodeChallenge(c)` devolve `"#challenge=<base64url>"`
  (base64url sem `=`, do JSON UTF-8). `decodeChallenge(hash)` devolve
  `null` quando o hash não começa com `#challenge=`; senão
  `{ ok: true, challenge }` ou `{ ok: false, error }`. Regras: JSON/base64
  inválido, `seed`/`checksum` não inteiros, `startAt` não número,
  `author` não string ou com mais de 24 caracteres, `rival` sem
  `name`/`score`/`detail` válidos → `malformed`; `v !== 1` → `version`;
  `drill` fora da lista → `drill`; `config` rejeitado por
  `parseChallengeConfig` → `malformed`. A decodificação devolve
  `config` já normalizado por `parseChallengeConfig`.
- `checksum.ts`: `fnv1a32(text)` (FNV-1a 32 bits sem sinal, sobre os
  bytes UTF-8 do texto), `challengeChecksum(drill, config,
  seed)` = `fnv1a32(challengePrompts(drill, config, seed, 5).join("\n"))`,
  `checksumMatches(challenge)`.
- `drills.ts` (adaptadores, ADR-T93-1): `isChallengeDrill(value)`,
  `defaultChallengeConfig(drill)` (as configurações padrão do treino,
  nível automático desligado), `parseChallengeConfig(drill, raw)` (`null`
  quando `raw` não é objeto ou é inválido para o treino; igual ao padrão
  quando dado o padrão), `challengePrompts(drill, config, seed, k)` (os
  textos das `k` primeiras questões que a tela mostraria com essa seed e
  configuração; puro, `k` strings não vazias),
  `challengeDurationMs(drill, config)` (> 0) e
  `challengeConfigLabel(drill, config)` (texto curto não vazio).
- `summary.ts`:
  - `displayName(nick)`: apara espaços, corta em 24; vazio → `"Desafiante"`.
  - `startAtFor(choice, nowMs, utcOffsetMin)`: `{ kind: "now" }` →
    `undefined`; `{ kind: "in", minutes }` → `nowMs + minutes*60000`;
    `{ kind: "at", hhmm }` → o próximo instante (hoje ou amanhã, no fuso
    `utcOffsetMin`) com aquele `HH:MM` e segundos zero, estritamente
    depois de `nowMs`; `hhmm` inválido → `undefined`.
  - `challengeTiming(startAt, nowMs, durationMs)`: sem `startAt` →
    `{ kind: "ready" }`; `nowMs < startAt` → `{ kind: "waiting",
    remainingMs }`; atraso `< durationMs` → `{ kind: "late", delayS }`;
    senão `{ kind: "ended", delayS }`; `delayS = floor(atraso/1000)`.
  - `formatCountdown(ms)`: `m:ss` com segundos arredondados para cima
    (`125000` → `"2:05"`, `900` → `"0:01"`, `0` → `"0:00"`).
  - `lateMessage(timing)`: `late` → `"Começou há <delayS>s"`, `ended` →
    `"Desafio já encerrou"`, outros → `""`.
  - `resultText({ drillLabel, configLabel, me, rival?, delayS })`: linhas
    separadas por `\n`:
    `popis · desafio <drillLabel> (<configLabel>)`,
    `<me.name>: <me.score> · <me.detail>` (+ ` · +<delayS>s` se
    `delayS > 0`) e, com rival, `<rival.name>: <rival.score> ·
    <rival.detail>`.

### Contrato da UI (`src/ui/challenge/`)

- `ChallengePanel` — props `{ drill, config, clock, newSeed, utcOffsetMin,
  onCopy(hash), onEnter(challenge) }`. Região `aria-label="Desafio"`;
  rádios **Agora** (padrão), **+2 min**, **+5 min**, **Horário**; com
  **Horário**, campo `Horário (HH:MM)`; campo `Apelido (opcional)`
  (`maxLength` 24); botões **Copiar link** e **Entrar no desafio**. A seed
  vem de um único `newSeed()` na montagem; `checksum` =
  `challengeChecksum`; `startAt` = `startAtFor(...)` com
  `clock.wallTime()` no clique; `author` = apelido aparado, omitido se
  vazio.
- `ChallengeLobby` — props `{ challenge, clock, drillLabel, configLabel,
  durationMs, checksumOk, onStart(delayS), onCancel() }`. Título (h1)
  **Desafio**; mostra `drillLabel`, `configLabel` e
  `Desafiante: <displayName(author)>`. Com `checksumOk` falso, `role=alert`
  com *"Versão diferente do app de quem desafiou: recarregue a página para
  garantir as mesmas questões."* e ainda permite jogar. Por
  `challengeTiming` (relido de `clock.wallTime()` a cada 250 ms):
  `waiting` → `Começa em <formatCountdown>` (`role=timer`), sem botão de
  começar, e `onStart(0)` automático ao chegar no horário; `ready` →
  botão **Começar desafio** (`onStart(0)`); `late`/`ended` →
  `lateMessage` e **Começar desafio** (`onStart(delayS)`). Com `rival`,
  texto *"O placar de <rival.name> aparece quando você terminar."* e
  nenhum número do rival. Botão **Cancelar** → `onCancel()`.
- `ChallengeResult` — props `{ score, detail, rival?, delayS,
  drillLabel, configLabel, onCopy(text), onChallenge(name), onAgain() }`.
  Região `aria-label="Resultado do desafio"` com campo `Apelido
  (opcional)` (`maxLength` 24); o nome do jogador é `displayName(apelido)`.
  Com `rival`, tabela `aria-label="Comparação"` com uma linha por jogador
  (primeiro o jogador, depois o rival: nome, `score`, `detail`); com
  `delayS > 0`, texto `Atraso: +<delayS>s`. Botões **Copiar resultado**
  (`onCopy(resultText({ ..., me: { name, score, detail } }))`),
  **Desafiar com meu placar** (`onChallenge(name)`) e **Jogar de novo**
  (`onAgain()`). Na rodada de desafio, o `App` mostra esta região junto
  do resultado do treino.
- **Integração no `App`** (lê `window.location.hash` na montagem): hash
  `#challenge=` é limpo com `history.replaceState`; erro → `role=alert`
  *"Link de desafio inválido."* e app normal; ok → `ChallengeLobby` no
  lugar da tela inicial. `onStart` abre o treino com a prop `challenge`
  (`{ challenge, delayS, onFinish(score) }`): a tela usa `config` e
  `seed` do desafio na primeira rodada (sem tela de configuração), não
  grava configuração, grava histórico/eventos como sempre, e no fim mostra
  `ChallengeResult` junto do seu resultado. **Desafiar com meu placar**
  copia o link de `encodeChallenge` com a mesma seed/config,
  `startAt` omitido, `author = name` e `rival = { name, score, detail }`; **Jogar de novo** sai do modo desafio com seed nova.
  **Desafiar** aparece ao lado de **Começar** nos 19 treinos e abre o
  `ChallengePanel` com a configuração atual; **Entrar no desafio** abre o
  `ChallengeLobby`; **Copiar link** usa `navigator.clipboard.writeText`
  com `origin + pathname + hash`.

### Critérios

- **AC-1** Codec: `src/challenge/codec.test.ts` (*codec round-trips…*,
  *decode returns null for other hashes*, *decode rejects malformed
  payloads*, *decode rejects unknown version*, *decode rejects unknown
  drill*, *decode rejects author longer than 24*) e
  `src/challenge/codec.prop.test.ts` (*codec round-trips any challenge*).
- **AC-2** Checksum: `src/challenge/checksum.test.ts` (*fnv1a32 matches
  reference vectors*, *checksum is stable for every drill*,
  *checksumMatches flags a different checksum*).
- **AC-3** Criação: `src/ui/challenge/ChallengePanel.test.tsx` (painel,
  link copiado, início `+2 min`/`HH:MM`, apelido) e
  `src/ui/challenge/App.challenge.test.tsx` (*every challenge drill shows
  a Desafiar button*).
- **AC-4** Sala de espera: `src/ui/challenge/ChallengeLobby.test.tsx`
  (contagem regressiva, sem questão, início automático) e
  `src/challenge/summary.test.ts` (`challengeTiming`, `formatCountdown`).
- **AC-5** Atraso e sem horário: `ChallengeLobby.test.tsx` (atraso,
  encerrado, pronto, rival oculto, aviso de versão) e `summary.test.ts`
  (`lateMessage`, `resultText` com atraso).
- **AC-6** Resultado: `src/ui/challenge/ChallengeResult.test.tsx` e
  `App.challenge.test.tsx` (*challenge round ends with the challenge
  result*, *Jogar de novo leaves challenge mode*).
- **AC-7** Isolamento: `App.challenge.test.tsx` (*challenge round keeps
  the saved settings and records history*).
- **AC-8** Link inválido e 19 treinos: `App.challenge.test.tsx` (*invalid
  challenge link warns and opens the app*, *challenge hash is cleared*) e
  `src/challenge/drills.test.ts` (*every drill yields the same prompts for
  the same seed*, *seeds change the prompts*, *default config round-trips*).
- E2E `tests/e2e/challenge.spec.ts`: criar em Aritmética → abrir o link →
  jogar → resultado do desafio (escrito no passo de comportamento).

## Out of scope

- Servidor, ranking global ou sincronização de relógio via NTP.
- Aulas (`*-learn`), Guia, Diário, Revisar, Pontos fracos
  (`typing-weak`), Referência e Contests.
- Tela dedicada para colar código curto fora da URL.

## Files owned

- `src/challenge/` (novo: `types.ts`, `codec.ts`, `checksum.ts`,
  `drills.ts`, `summary.ts` e testes unitários + de propriedade)
- `src/ui/challenge/` (novo: painel de criação, sala de espera/abertura,
  comparação de resultado e testes de componente)
- `src/ui/App.tsx`, `src/ui/ConfigScreen.tsx`, `src/ui/ResultScreen.tsx`
  e as telas dos 19 treinos (botão **Desafiar**, props de desafio e ações
  no resultado)
- `tests/e2e/challenge.spec.ts`
- `docs/decisions/ADR-T93-1 …`

## Subtasks (one commit each)

- [x] spec — `docs(T93): …` (inclui ADR-T93-1 sobre formato do link e checksum)
- [x] tests — `test(T93): …`
- [x] models — `feat(T93): …`
- [x] behaviour — `feat(T93): …`
- [x] quality — `chore(T93): …` (`npm run check`, coverage e e2e)
- [x] docs — `docs(T93): …`

## Log

- 2026-12-04: nota criada no refinamento da T90; falta refinar.
- 2026-12-06: refinada em `/grill-me` com o dono; decisões, spec em
  rascunho e protótipo aprovado (`docs/proposals/telas/b/desafio-digitacao.html`)
  registrados.
- 2026-12-08: spec (batch, fase 1): contrato puro e de UI, ADR-T93-1.
  UNATTENDED CHOICE: `drills.ts` com adaptadores por treino; o `App` lê
  `window.location.hash` direto (como a `RefScreen`), sem mexer no
  `main.tsx`; `utcOffsetMin` é prop do painel (testes usam 0).
- 2026-12-08: testes e modelos (batch, fase 1). Os testes novos falham só
  por `todo` ou elemento ausente; `tsc` e `eslint` passam. Falta (fase 2):
  - corpos de `src/challenge/*.ts` e dos três componentes de
    `src/ui/challenge/`;
  - adaptadores dos 19 treinos em `drills.ts` (Cálculo: configuração do
    modo com `durationS` no mesmo objeto, como em
    `App.challenge.test.tsx`);
  - integração no `App` e prop `challenge` nas telas dos 19 treinos
    (botão **Desafiar**, rodada com seed/config do desafio,
    `ChallengeResult` no fim);
  - E2E `tests/e2e/challenge.spec.ts`.
- 2026-12-08: passo 5 commitado; `npm run check` verde (6298 testes) e
  `tests/e2e/challenge.spec.ts` (chromium) passa. Falta:
  - BUG: `startChallenge` (`App.tsx`) não chama `chooseVimDrill`; desafio
    `vim-motion` abre Edição se esse foi o último treino Vim. Teste em
    `tests/regressions/` (vermelho) antes da correção;
  - passo 6: cobertura dos arquivos novos; limpar `Record_`, `WPM_SCORE`
    e import duplicado de `../typing/text` em `drills.ts`;
  - passo 7: subtasks, status `review` e registrar os desvios abaixo.
  UNATTENDED CHOICE: as telas não ganharam a prop `challenge`; o `App`
  entrega um `store`/`newSeed` do desafio, e **Desafiar** fica abaixo da
  tela (não ao lado de **Começar**), com a configuração salva.
  Conferência manual: duas abas ao vivo e link com placar; só a
  Aritmética tem teste da rodada completa.
- 2026-12-08: passo 6–7 (batch). Bug achado no passo 5: `startChallenge`
  não chamava `chooseVimDrill`, e um desafio `vim-motion` abria Edição se
  esse fosse o último treino Vim usado. Causa: só `choose` (árvore) salvava
  o treino Vim. Teste: `tests/regressions/T93-challenge-vim-motion-drill.test.ts`
  (vermelho antes da correção `fix(T93)`).
- 2026-12-08: TEST REPAIR: `tests/regressions/T93-challenge-vim-motion-drill.test.ts`,
  a asserção original procurava `vim-target`/`vim-code`, que só existem
  durante a rodada, e falhava também com a correção; agora confere o texto
  de descrição do treino aberto (mesmo número de `expect(`). Commit
  `test(T93): repair vim-motion regression assertion`.
- 2026-12-08: qualidade: `drills.ts` limpo (`PlainRecord`, `wpmScore`
  direto, import único de `../typing/text`); novos testes
  `src/challenge/storage.test.ts` e `src/ui/challenge/session.test.ts`
  (cobertura de `drills.ts` 99% linhas, `session.ts` 100%). `npm run check`
  verde (6348 testes) e `tests/e2e/challenge.spec.ts` (chromium) passa.
  A cobertura global e a suíte Playwright completa ficam para a integração.
  Desvios do spec: as telas dos 19 treinos não ganharam a prop `challenge`
  (o `App` entrega `store`/`newSeed` do desafio, ADR-T93-1 vale), e
  **Desafiar** fica abaixo da tela de configuração, não ao lado de
  **Começar**. Conferência manual: duas abas ao vivo (horário marcado) e
  link com placar; só a Aritmética tem teste de rodada completa.
- 2026-12-08: cobertura (pós-batch). A correção da T109 foi trazida por
  merge. Bug da própria feature: fora do Cálculo, **Começar desafio** parava
  na tela de configuração (e o horário marcado não começava a rodada).
  Causa: `startChallenge` só abria a tela do treino. Correção: o `App`
  aciona o botão de começar dessa tela. Teste:
  `tests/regressions/T93-challenge-stops-at-config.test.ts`.
- 2026-12-08: TEST REPAIR:
  `tests/regressions/T93-challenge-vim-motion-drill.test.ts` passa a conferir
  a rodada (`vim-target`, e sem `vim-after`, que só a Edição tem). Um commit
  intermediário usou `vim-code`, que os dois treinos têm; o seguinte corrige.
- 2026-12-08: `npm run check`, `npm run coverage` (6387 testes) e
  `npm run test:e2e` (123) verdes. Uma falha intermitente alheia virou a
  T110. Conferência manual: no navegador, começar um desafio fora do Cálculo.
