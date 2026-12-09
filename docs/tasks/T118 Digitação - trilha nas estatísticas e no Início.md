---
id: T118
title: Digitação - trilha nas estatísticas e no Início
status: review
wave: 0
branch: task/T118-typing-path-stats
depends_on: [T117]
adrs: [ADR-T118-1]
tags: [task]
---

# T118 Digitação - trilha nas estatísticas e no Início

## Goal

A trilha deixa de ser uma ilha: cada tecla das lições entra nos dados que o
resto do app já usa, e o Início passa a sugerir o próximo passo da trilha.

## Decisões do dono (2026-12-09)

Tomadas no `grill` da [[T116 Digitação - trilha de aprendizado]].

- **Registro por tecla:** cada tecla das lições entra no `keytrace`
  (T22). O painel de evolução (T23) e o treino de pontos fracos (T30)
  passam a usar o que foi errado na trilha.
- **Início:** fechar uma unidade gera o próximo passo sugerido no
  Início (`src/ui/home/next.ts`).
- **Erro na trilha:** o cursor não avança no erro, então a tecla errada
  é registrada como tentativa errada sem entrar no texto. O spec precisa
  dizer como isso aparece no `keytrace` (hoje ele guarda só as teclas
  que inserem caractere).

## Spec

Decisões de formato em [[ADR-T118-1 Eventos da trilha e passo sugerido no Início]].
O formato do `Stamp` e dos eventos armazenados **não muda**; a trilha só
ganha um drill novo (`typing.learn`) que os leitores já existentes
passam a aceitar.

### Critérios

- **AC-1 Trilha por tecla.** `traceLesson(trace, before, after, now)`
  (`src/stats/keytrace.ts`) acrescenta um `Stamp` por tecla que mudou
  `keystrokes` entre dois `LessonState`. Tecla certa:
  `{ expected, typed: expected, ok: true }`. Tecla errada:
  `{ expected: alvo[cursor], typed: <tecla errada>, ok: false }` na mesma
  posição (o cursor não avançou). Sem mudança em `keystrokes`, devolve o
  mesmo `trace`. `unit` é o índice da palavra (número de espaços do alvo
  antes da posição); o espaço pertence à palavra que ele fecha. Testes:
  `keytrace.test.ts` ("traceLesson stamps a right key as ok", "…stamps a
  wrong key with the expected key and the typed key", "…keeps the
  position after an error", "…returns the same trace when nothing was
  typed", "…numbers words by spaces and gives the space to the word it
  closes").
- **AC-2 Eventos.** `learnEvents(trace, meta)` devolve um evento por
  palavra com teclas: `drill: "typing.learn"`, `kc: "typing.learn.<unidade>"`,
  `config: "<layout>|<lessonId>"`, `ok` (todas as teclas certas, então
  uma palavra com erro é `ok: false` mesmo com a tecla certa depois),
  `timeMs` e `extra { seed, i, w, iv, bad }` com `bad` = pares
  `[esperada, digitada]` dos erros, como em `textEvents`. Testes:
  `keytrace.test.ts` ("learnEvents emits one event per word", "…marks a
  word with a wrong key as not ok and lists the pair in bad", "…uses the
  unit as the knowledge component", "…is empty for an empty trace").
- **AC-3 Leitores.** `"typing.learn"` entra em `DRILLS`; `typingUnitText`
  e o filtro de tipo de `selectWeakSpots` aceitam o drill. Os eventos
  da trilha alimentam `errorChars` (T23), a seleção de pontos fracos
  (T30), e a seção "Digitação: Texto" do painel de evolução
  (`progressSections` / `buildProgress`). Testes:
  `typing-stats.test.ts` ("typingUnitText reads the word of a typing.learn
  event", "errorChars counts the wrong keys of the path"), `weak.test.ts`
  ("selectWeakSpots includes typing.learn error keys"), `progress.test.ts`
  ("text section includes typing.learn events"),
  `src/storage/events.test.ts` ("recordEvents round-trips a typing.learn
  event").
- **AC-4 Tela.** A `TypingLearnScreen` registra as teclas da lição e, ao
  terminar (aprovada ou não) ou sair com Esc depois de ter digitado, grava
  `learnEvents` com `recordEvents` (`at = clock.wallTime()`, seed da
  lição, `config` e `kc` da lição). Esc sem tecla não grava. A gravação
  de progresso (T117) não muda. Testes: `TypingLearnScreen.test.tsx`
  ("finishing a lesson records one typing.learn event per word", "a wrong
  key is recorded as a wrong stamp and the right key as ok", "escape after
  typing records the keys typed", "escape without typing records
  nothing").
- **AC-5 Passo da trilha.** `pathStep(progress)` (`src/ui/home/next.ts`)
  devolve `{ unitId, unitTitle, lessonId, lessonTitle }` quando a próxima
  lição é a primeira de uma unidade que não é a primeira (a unidade
  anterior acabou de fechar e a nova não foi começada); senão `null`
  (trilha vazia, no meio de unidade, ou completa). Testes: `next.test.ts`
  ("pathStep is null before any lesson", "…is null in the middle of a
  unit", "…points at the first lesson of the next unit after a unit
  closes", "…is null when the path is complete", "…follows the chosen
  layout").
- **AC-6 Início.** `nextTraining` aceita `pathStep` opcional; com um passo
  devolve `{ kind: "path", title: "Trilha: <unidade>", reason, minutes: 5,
  blocks: [] }`, que tem prioridade sobre o Treino do dia e sobre o
  "último treino"; sem passo, nada muda. A `HomeScreen` calcula o passo
  do progresso salvo; "Começar" abre Aprender (Digitação). Testes:
  `next.test.ts` ("nextTraining with a path step suggests the path before
  the daily training", "…ignores a missing path step"),
  `HomeScreen.test.tsx` ("home suggests the next path unit after a unit
  closes", "starting the path suggestion opens Aprender").
- **AC-7 Armazenamento.** Os eventos novos não mudam o formato nem o
  orçamento; `npm run test:stress` continua verde. Teste existente:
  `src/storage/size.test.ts`.

Escolhas sem resposta do dono, tomadas pelo plano (`UNATTENDED CHOICE`,
ver o ADR): drill `typing.learn`; sugestão no limite de unidade; sugestão
antes do Treino do dia.

## Out of scope

- A tela da trilha (T117) e o núcleo (T116).
- Unidade de acentos (T119).
- Mudar o formato dos treinos Texto e Código.

## Files owned

- `src/stats/keytrace.ts`, `src/stats/event.ts`, `src/stats/typing-stats.ts`,
  `src/stats/weak.ts`, `src/stats/progress.ts` e testes.
- `src/ui/home/next.ts`, `src/ui/home/HomeScreen.tsx` e testes.
- `src/ui/TypingLearnScreen.tsx` e testes (grava os eventos; AC-4).
- `src/ui/App.tsx` (o `startHome` abre Aprender para o passo da trilha).
- `src/storage/events.test.ts` (só teste; o código já usa `DRILLS`).

## Subtasks (one commit each)

- [x] spec — `docs(T118): …`
- [x] tests — `test(T118): …`
- [x] models — `feat(T118): …`
- [x] behaviour — `feat(T118): …`
- [x] quality — `chore(T118): …`
- [x] docs — `docs(T118): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
- 2026-12-09: spec escrito (batch). Files owned ampliado: a gravação
  na tela, os leitores de estatística e o Início precisam dos arquivos
  listados acima. UNATTENDED CHOICE: ver ADR-T118-1.
- 2026-12-09: testes e modelos commitados (batch). Fase 2: `traceLesson`,
  `learnEvents`, leitores do drill `typing.learn`, gravação na tela,
  `pathStep`/`nextTraining`, `HomeScreen` e `App.startHome` (kind `path`
  abre Aprender).
- 2026-12-09 — TEST REPAIR: `next.test.ts` "pathStep follows the chosen layout": o helper `progress(passed, layout)` grava os ids na trilha do próprio `layout`, então `progress(ids("us", 2), "abnt2")` fechava duas unidades de abnt2 em vez de "us fechado, abnt2 escolhido"; a asserção agora monta o progresso com `parseTypingLearn` (AC-5, "follows the chosen layout"). Mesma contagem de `expect`.
- 2026-12-09: comportamento, qualidade e docs commitados (batch). `npm run check` verde (6518 testes). Cobertura direcionada: `src/stats/keytrace.ts` 100%; as lacunas restantes de `recommend.ts` e `HomeScreen.tsx` (linhas 68 e 303) não são desta task e fecham com a suíte completa.
- 2026-12-09: desvios do spec: `LearnMeta` ganhou o campo opcional `target` (texto da lição), usado para `w` ser a palavra inteira quando a lição sai com Esc no meio da palavra ("escape after typing records the keys typed"); sem `target`, `w` vem das teclas certas. `iv` de `learnEvents` conta só os intervalos dentro da palavra (o teste "emits one event per word" fixa `[1000]`); a primeira tecla espera pela palavra anterior. TEST REPAIR acima.
- Manual checks: ver o cartão "Trilha: <unidade>" no Início depois de fechar a primeira unidade, e o painel de evolução com erros da trilha.
