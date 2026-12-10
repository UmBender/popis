---
id: T28
title: GDB - revisão e treino do dia
status: review
depends_on: [T53]
branch: task/T28-gdb-adaptive
adrs: []
tags: [task]
---

# T28 GDB - revisão e treino do dia

## Goal

Ligar os treinos de GDB ao treino adaptativo da T24 (ADR-T24-1):
- os itens errados ou lentos viram cartões do Revisar com FSRS;
- o Treino do dia passa a intercalar habilidades de GDB;
- a Saída ganha nível automático por Elo;
- o painel Evolução da T23 mostra os drills de GDB.

## Spec

Já existiam antes desta task (não mudam): o Treino do dia sorteia `gdb.cmd`
e `gdb.out` (`buildDailyPlan`), o nível automático por Elo cobre o
Comandos e a Saída (`drillLevelCount("gdb-output") === 6`, ADR-T98-1) e o
`popis.gdb` já vai no backup pelo perfil. Esta task completa o resto.

- **AC-1 Cartões** (`src/storage/review.ts`). Três tipos novos em
  `ReviewCard`, todos guardando o item literal (ADR-T06-1), não a seed:
  - `GdbCmdReviewCard` `{ id, kind: "gdb-cmd", kc, item: GdbCommandItem,
    label, card }`, com `id = "gdb.cmd#<seed>#<index>"` e
    `label = item.prompt`;
  - `GdbOutReviewCard` `{ id, kind: "gdb-out", kc, item: GdbOutputItem,
    label, card }`, com `id = "gdb.out#<seed>#<index>"` e
    `label = "<item.command> → <item.canonical>"`;
  - `GdbSessionReviewCard` `{ id, kind: "gdb-session", kc, item:
    SessionItem, label, card }`, com `id = "gdb.session#<item.id>"`,
    `kc = sessionKc(item.bug)` e `label = item.title`.
  - `recordGdbCommandReview(store, entries, allEvents, now)`, em que
    `entries: readonly GdbReviewEntry<GdbItemResult, GdbCommandItem>[]`
    (`{ result, item }`). Cria cartão para o resultado pulado, errado
    (`!ok`) ou lento (`timeMs > SLOW_FACTOR * kcTargetTimeMs(allEvents,
    kc, now)`, quando a mediana existe). Resultado certo e no tempo não
    cria nada.
  - `recordGdbOutputReview(store, entries, now)`: cria cartão só para o
    valor errado ou pulado.
  - `recordGdbSessionReview(store, item, correct, timeMs, now)`: cria
    cartão para a sessão falha.
  - Em todos: se o cartão com o mesmo `id` já existe, ele não é duplicado e
    é reagendado com `gradeAttempt({ ok, corrections: 0, timeMs, medianMs })`
    (a nota de 1 a 4, como na T24; `medianMs` é `null` na Saída e na
    sessão). Os cartões novos nascem com `newCard(now)`.
  - `loadReviewCards` aceita os três tipos e descarta um cartão GDB sem o
    item literal.
  - A nota de um cartão revisado usa a função existente
    `reviewVimCardAttempt` (genérica por `id`).
  - Testes: `src/storage/review-gdb.test.ts` (`describe("gdb review
    cards (T28 AC-1)")`).
- **AC-2 Treino do dia** (`src/stats/recommend.ts`): eventos `gdb.session`
  entram no sorteio como os de `gdb.cmd`/`gdb.out`; o bloco tem
  `drill: "gdb-session"`, o `kc` `gdb.session.*` e `level: null`. Como o
  sorteio só usa KCs com eventos, a habilidade só entra depois de treinada
  (atende à condição "lição concluída ou tipo já treinado").
  Testes: `src/stats/recommend-gdb.test.ts`, `describe("gdb daily plan
  (T28 AC-2)")`.
- **AC-3 Nível automático** na Saída com os 6 níveis, meta de 70% a 95% e
  passo máximo de 1: já existe (`AutoLevelDrill` `"gdb-output"`,
  ADR-T98-1). O teste `src/stats/recommend-gdb.test.ts` → `describe("gdb
  output auto level (T28 AC-3)")` fixa isso; o Comandos segue manual na
  tela (decisão do dono).
- **AC-4 Evolução** (`src/stats/recommend.ts`): `recommendAll` passa a
  tratar `gdb-session` (filtra `drill === "gdb.session"`) e, para
  `gdb-commands`, `gdb-output` e `gdb-session`, chama `findLesson` como no
  Vim, de modo que um KC travado cita a lição do GDB (`lessonId` e a
  mensagem com "Aprender"). Testes: `src/stats/recommend-gdb.test.ts`,
  `describe("gdb recommendations (T28 AC-4)")`.
- **AC-5 Dados** (`src/storage/backup.ts`): `BACKUP_KEYS` inclui
  `GDB_LEARN_KEY`; exportar e importar levam `popis.gdb-learn`,
  `popis.gdb` e os cartões GDB. Testes: `src/storage/backup-gdb.test.ts`,
  `describe("gdb backup (T28 AC-5)")`.
- **AC-6 Telas** (sem teste automático; verificação manual do dono):
  - `CommandDrill`, `OutputDrill` e `SessionDrill` chamam as funções do
    AC-1 ao fim da rodada (o Comandos e a Saída guardam o
    `GdbCommandItem`/`GdbOutputItem` de cada resultado num `useRef`).
  - O Revisar mostra os cartões GDB com o `label` e, ao abrir um, mostra o
    código (`CodeView`) e o item literal; a resposta é conferida com
    `checkCommand`/`checkOutput` (ou `checkSessionAnswer`) e a nota vai
    por `reviewVimCardAttempt`.
  - O Treino do dia abre o bloco `gdb-session` na tela da sessão.
  - A Evolução lista `gdb.session` e passa `findLesson` do currículo do
    GDB a `recommendAll`.

## Out of scope

- Mudar o FSRS, o Elo ou o algoritmo do Treino do dia.

## Files owned

- `src/storage/review.ts`, `src/stats/recommend.ts`, `src/storage/daily.ts`,
  `src/storage/backup.ts`
- `src/ui/gdb/`, as telas de Revisar, Treino do dia e Evolução
- `src/stats/progress.ts`: só a seção `gdb-session` da Evolução (AC-6)
- Testes novos: `src/ui/GdbReview.test.tsx`, `src/storage/review-gdb.test.ts`,
  `src/stats/recommend-gdb.test.ts`, `src/storage/backup-gdb.test.ts`

## Subtasks

- [x] AC-1: tipos e funções de cartão GDB em `review.ts`
- [x] AC-2: `gdb.session` no `buildDailyPlan`
- [x] AC-4: `recommendAll` com `gdb-session` e lições do GDB
- [x] AC-5: `GDB_LEARN_KEY` no backup
- [x] AC-6: telas (drills, Revisar, Treino do dia, Evolução)

## Notas para o batch

- **Ordem:** depende da T53 (a sessão simulada, que saiu da T27 em
  2026-11-26) só para incluir as sessões. Se a T53 demorar ou for
  adiada, esta task pode vir antes dela, sem o tipo `gdb-session`. Nesse
  caso, corrija `depends_on` para `[T26]` e tire as menções a sessão
  antes de começar.

## Log
- 2026-12-10 — Planejamento do batch: a T53 está `done`, então o tipo
  `gdb-session` fica no escopo. O dono decidiu que o AC-3 cobre os 6 níveis
  da Saída e que o Comandos continua com escolha manual.
- 2026-12-09 — UNATTENDED CHOICE: a Saída cria cartão só para valor
  errado ou pulado (o spec fala em "valores errados"); o Comandos também
  para o lento, como no Vim. O cartão de sessão guarda o `SessionItem`
  inteiro. O spec registra que AC-3 e o `popis.gdb` no backup já existiam.
- 2026-12-09 — UNATTENDED CHOICE: as telas (AC-6) ficam sem teste de
  componente para caber no orçamento do batch; as regras ficam nos testes
  das funções puras, e a tela é verificação manual.
- 2026-12-09 — Fase de spec concluída (passos 1–4). Modelos: os tipos
  `GdbCmdReviewCard`, `GdbOutReviewCard`, `GdbSessionReviewCard`,
  `GdbReviewEntry` e as três funções `recordGdb*Review` (corpo `todo`) em
  `review.ts`; `"gdb-session"` em `DailyBlock.drill`, com o
  `DailyScreen` devolvendo `null` para ele, como os outros drills de GDB.
  Falta (passos 5–7): implementar as funções, aceitar os tipos em
  `isReviewCard`, `gdb.session` em `buildDailyPlan`/`eventsForDrill`/
  `drillOfEvent`, `findLesson` para os drills de GDB em `recommendAll`,
  `GDB_LEARN_KEY` em `BACKUP_KEYS`, e as telas do AC-6.
- 2026-12-10 — Passos 5–6 concluídos. `src/stats/progress.ts` entrou em
  *Files owned*: a Evolução monta as seções nele, e sem isso o
  `gdb.session` não apareceria (AC-6).
- 2026-12-10 — A importação do backup soma as lições de GDB concluídas às
  já guardadas, como no Vim; teste vermelho em commit próprio antes do
  código (`import adds the completed gdb lessons…`). Os cartões de revisão
  continuam só preenchendo um perfil sem baralho, como antes.
- 2026-12-10 — UNATTENDED CHOICE: a Evolução liga um KC à primeira lição
  que o pratica (`practiceKinds`/`practiceOutputKinds`). Nenhuma lição
  pratica um `gdb.session.*`, então a recomendação de sessão não cita lição.
- 2026-12-10 — **Para o dono revisar:** o AC-1 define o rótulo do cartão de
  Saída como `<comando> → <valor>` e o AC-6 manda o Revisar mostrá-lo. Foi
  seguido à risca, mas o rótulo mostra a resposta antes de abrir o cartão.
  Sugestão: usar só o comando no rótulo, numa task nova.
- 2026-12-10 — Bug de fora da feature, já na `main`: os eventos
  `gdb.session` são datados com `clock.now()`. Registrado na T124.
- *Manual checks:* uma resposta errada na Saída aparece no Revisar, abre,
  confere e some após *Concluir*; o Treino do dia intercala um item de GDB;
  a Evolução lista os treinos de GDB (a Sessão depende da T124 para ter a
  hora certa) e o botão da lição abre o Aprender do GDB.
- 2026-12-10 — Qualidade: `src/ui/GdbReview.test.tsx` cobre o cartão, o
  Revisar e a Evolução (o AC-6 previa só verificação manual, mas os
  limiares de `src/ui/` pediam testes). Resultados: 6851 testes passam (2
  pulados), `npm run build` ok, `npm run test:e2e` 129/129. O
  `npm run coverage` falha nos limiares de `src/ui/**` e `src/typing/**`.
- 2026-12-10 — BLOCKED (batch, owner): `npm run check:full` não passa por
  cobertura baixa em arquivos que esta branch não muda
  (`NotebookTypingScreen.tsx`, `src/typing/`), registrada na T125. Todas
  as linhas novas da T28 estão cobertas. Recomendação: fazer a T125 na
  `main`, juntar à branch, rodar `npm run check:full` (conferir os ramos
  de `src/ui/**`) e mudar o status para `review`.
- 2026-12-10 — Desbloqueada: a T125 corrigiu a cobertura na `main`, que
  foi juntada a esta branch (o conflito na nota da T125 ficou com a versão
  da `main`). Faltavam ainda os ramos do cartão de Saída sem locais e do
  cartão de Sessão sem entrada (`src/ui/**` em 96,99% de ramos, limiar
  97), cobertos em `src/ui/GdbReview.test.tsx`. `npm run check:full`
  verde: 6869 testes, `src/ui/**` em 97,09% de ramos, build ok.
