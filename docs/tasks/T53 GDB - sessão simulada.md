---
id: T53
title: GDB - sessão simulada
status: review
depends_on: [T27]
branch: task/T53-gdb-session
adrs: []
tags: [task]
---

# T53 GDB - sessão simulada

## Goal

Um item **Sessão** na pasta GDB, onde a pessoa depura de verdade. Aparece
um programa com bug e uma entrada que o faz falhar, junto com uma
pergunta ("qual o valor de `ans` quando `i == 7`?", "em que linha o
índice sai do array?"). A pessoa conduz a sessão com `break`, `run`,
`next`, `watch` e os outros comandos até achar a resposta. Por trás está
o interpretador da [[T27 GDB - interpretador e tabela de linhas]], e um
**motor de sessão** responde como o gdb. As lições da T25 passam a ter
exercícios executáveis, além das transcrições gravadas.

Esta é a segunda metade da T27 original, dividida em 2026-11-26.

## Spec

Contrato para a fase 2 (split run). Os testes nomeados são a fonte da
verdade; o oráculo (`npm run gdb:oracle -- --session`) é a autoridade
sobre o texto exato do gdb: se ele discordar de um teste unitário, o
teste é reparado (`TEST REPAIR:` no *Log*, citando a saída real).

### Contrato de código

- `src/gdb/session.ts`:
  - `createGdbSession(source, input): GdbSession` — programa carregado,
    **não** rodando (como `gdb ./sol`); arquivo `sol.cpp`.
  - `GdbSession.exec(line): string` — roda uma linha de comando e devolve
    o que o gdb imprime (linhas com `\n`, sem `\n` final; `""` quando o
    gdb não imprime nada). A saída do programa (`cout`) entra no texto na
    ordem em que aparece. Endereços saem como `ADDR` e o PID como `N`.
  - `GdbSession.ended` (o programa terminou ou recebeu sinal fatal) e
    `GdbSession.commandCount` (linhas não vazias executadas).
  - `maskTranscript(text)` — usado pelo oráculo no gdb real:
    `0x[0-9a-f]+` → `ADDR`, `process <n>` → `process N`,
    `Starting program: <caminho>` → `Starting program: ./sol`.
  - `executeLessonCommand(exercise, typed, program?): string | null` —
    modo "executar" do Aprender: roda `typed` a partir da parada do
    exercício e devolve a transcrição; `null` se o programa do exercício
    não cabe no subconjunto da T27 ou se `typed` não é um comando.
    `program` é por padrão `programById(exercise.programId)`.
  - Formatos (gdb 18.1): `Breakpoint 1 at ADDR: file sol.cpp, line 5.`;
    `Temporary breakpoint 1 at …`; `Starting program: ./sol` + linha em
    branco; `Breakpoint 1, solve (n=5) at sol.cpp:5` + `5\t<fonte>`;
    `Continuing.`; `Run till exit from #0  …`, `ADDR in main () at
    sol.cpp:13`, `Value returned is $1 = 15`; `Hardware watchpoint 2: ans`,
    `Old value = 0`, `New value = 1`; saída de escopo `Watchpoint 2
    deleted because the program has left the block in`; `Program received
    signal SIGSEGV, Segmentation fault.` / `SIGFPE, Arithmetic exception.`;
    `[Inferior 1 (process N) exited normally]` / `exited with code 03`;
    `Will ignore next 3 crossings of breakpoint 1.`; `up`/`down`/`frame`
    imprimem `#1  ADDR in main () at sol.cpp:13` + linha da fonte;
    `Initial frame selected; you cannot go up.`; `Bottom (innermost) frame
    selected; you cannot go down.`; `display ans` → `1: ans = 0` em cada
    parada; `print` usa `evalGdbCommand` e compartilha o `$N` com
    `finish`; sem programa rodando: `The program is not being run.`;
    comando desconhecido: `Undefined command: "foo".  Try "help".`
- `src/gdb/bugs.ts`: `SESSION_BUGS` (`off-by-one`, `int-overflow`,
  `no-reset`, `out-of-bounds`, `no-base-case`, `int-division`),
  `SessionItem` (`id`, `bug`, `title`, `lines`, `input`, `question`,
  `answer`, `script`), `SESSION_ITEMS` (≥ 20, cada bug ≥ 3),
  `sessionItemForSeed(seed)`, `sessionSource(item)`,
  `checkSessionAnswer(item, typed)` (ignora espaços nas pontas e
  repetidos), `sessionKc(bug)` → `gdb.session.<bug>` e
  `scoreSession(item, { correct, commands, ms })` →
  `{ correct, commands, reference, ms }` (`reference` =
  `item.script.length`).
- `src/stats/event.ts`: `DRILLS` ganha `gdb.session`.
- `src/gdb/curriculum/u15-cacar.ts` (unidade 15 "Caçar o bug", id
  `u15-cacar`, 3 lições: bissecção com breakpoints, `watch`, `bt` no
  crash), registrada em `GDB_UNITS`.
- UI: `GdbDrill` ganha `"session"`, `GDB_TABS` ganha `Sessão` depois de
  `Saída`; `SessionDrill` mostra o código (`CodeView`), a entrada e a
  pergunta; campo `Comando gdb` (Enter executa e mostra a transcrição),
  campo `Resposta` + botão `Responder`; a tela de resultado mostra
  `Acertou`/`Errou`, a resposta certa e `N comandos (referência: M)`.
  Grava um evento `gdb.session` com KC `sessionKc(item.bug)` como o
  `OutputDrill` grava os seus.
- `sections.ts`: `["gdb-session", "Sessão"]` depois de `gdb-output`
  (visível no celular); `App.tsx` liga a seção a `GdbScreen
  drill="session"`.

### Critérios

- **AC-1** Motor de sessão. Testes: `src/gdb/session.test.ts`
  (`describe("gdb session engine")`: break/run, next/step, continue,
  finish com `$N`, watch com Old/New e saída de escopo, SIGSEGV e SIGFPE,
  saída normal e com código, condição, `ignore`, `tbreak`, `until`,
  `advance`, `up`/`down`/`frame`, `display`, erros).
- **AC-2** Oráculo: `scripts/gdb-oracle.mjs --session` roda cada item de
  `SESSION_ITEMS` com seu `script` e os roteiros de
  `SESSION_ORACLE_SCRIPTS` (exportado por `src/gdb/cases/session.ts`, ≥ 5
  por comando de sessão, com recursão, saída, watchpoint saindo de escopo
  e sinal) no gdb real e compara linha a linha com `maskTranscript`. Fica
  fora do `npm run check`; o resultado vai no *Log*. Teste:
  `src/gdb/cases/session.test.ts` (contagem por comando e bordas).
- **AC-3** Treino Sessão. Testes: `src/gdb/bugs.test.ts`
  (catálogo, roteiro de referência roda no motor e a transcrição contém a
  resposta, pontuação, KC e drill).
- **AC-4** Aprender. Testes: `src/gdb/curriculum.test.ts`
  (`describe("T53 curriculum")`: unidade 15; `executeLessonCommand`
  roda um comando a partir da parada num programa do subconjunto e
  devolve `null` para os programas das lições, que estão fora dele).
  Exercícios executáveis nas unidades 2–9 ficam para a
  [[T121 GDB - executar comandos nas lições]] (decisão do dono,
  2026-12-09).
- **AC-5** Árvore e tela. Testes: `src/ui/GdbScreenSession.test.tsx`
  (sessão completa no componente) e `tests/e2e/gdb.spec.ts`
  (`T53: play a full Sessão on desktop and mobile`).

## Out of scope

- O interpretador e a tabela de linhas (T27).
- Assembly, threads e TUI.

## Files owned

- `src/gdb/session.ts`, `src/gdb/bugs.ts`, `src/gdb/cases/`
- `src/gdb/curriculum.ts`, `src/gdb/curriculum.test.ts`,
  `src/gdb/curriculum/u15-cacar.ts`, `src/stats/event.ts`, `src/storage/gdb.ts`
- `src/gdb/session.test.ts`, `src/gdb/bugs.test.ts`
- `src/ui/gdb/SessionDrill.tsx`, `src/ui/GdbScreen.tsx`,
  `src/ui/shell/sections.ts`, `src/ui/App.tsx`, `src/ui/GdbScreenSession.test.tsx`
- `scripts/gdb-oracle.mjs`, `tests/e2e/gdb.spec.ts`
- `tests/regressions/T53-session-*.test.ts`
- Acrescentados na implementação (ver *Log*): `src/ui/app.css`,
  `src/ui/App.test.tsx`, `src/ui/coherence.test.tsx`,
  `src/ui/shell/Shell.test.tsx`, `src/ui/shell/sections.test.ts`,
  `src/__snapshots__/curriculum-split.test.ts.snap`,
  `tests/e2e/coherence.spec.ts`, `scripts/screenshots.mjs`,
  `docs/architecture/Telas.md` e a captura `gdb-session-menu-desktop.png`

## Subtasks (one commit each)

- [x] spec
- [x] tests
- [x] models
- [x] behaviour
- [x] quality: `npm run check`, coverage, `npm run gdb:oracle` e e2e
- [x] docs

## Log

- 2026-12-09 — UNATTENDED CHOICE: *Files owned* ganha `src/ui/App.tsx`
  (ligar a seção à tela), `src/gdb/curriculum/u15-cacar.ts` e os testes
  novos; o motor imprime `ADDR`/`N` já mascarados em vez de endereços
  falsos; o modo executar é a função `executeLessonCommand` (sem campo
  novo nos exercícios). Sem ADR: segue ADR-T25-1/ADR-T26-1/ADR-T27-1.
- 2026-12-09 — TEST REPAIR: `src/gdb/session.test.ts` (SIGSEGV por recursão
  sem caso base): o teste esperava `at sol.cpp:5` e `n=\d+`; o gdb 18.1 real
  para no prólogo do frame que estoura (`0x… in f (n=<error reading
  variable: …>) at sol.cpp:4`, frame #1 na linha 5). AC-1 manda o oráculo
  mandar no texto.
- 2026-12-09 — WIP (sessão de implementação 1, orçamento esgotado). Feito:
  motor (`session.ts`, 24/24 testes), catálogo (`bugs.ts`, 8/8), roteiros do
  oráculo (`cases/session.ts`, 3/3), `SessionDrill`, aba, seção, `DRILLS`,
  unidade 15 (rascunho). **Falta:**
  - `u15-cacar.ts`: cada lição precisa de 3 exercícios (tupla), `practiceKinds`
    válidos (`break-linha`, não `breakpoint`) e transcrição gravada
    (`npm run gdb:oracle -- --write`); os testes de contagem de unidades (14),
    "todo comando em exatamente uma lição" e a ordem da árvore/painéis
    (`App.test.tsx`, `sections.test.ts`, `src/ui/shell`) precisam ser
    atualizados para a nova seção `gdb-session` e a unidade 15 (arquivos
    fora de *Files owned*: acrescentar com motivo).
  - `executeLessonCommand`: os programas das lições estão fora do subconjunto
    da T27 (`:` e `#`), então usa um programa-substituto (`STAND_IN`);
    decidir com o dono se os programas devem ser reescritos.
  - `scripts/gdb-oracle.mjs --session` (AC-2) e o resultado no Log.
  - Passos 6 e 7: `npm run check:full`, `npm run test:e2e`, limiares de
    cobertura, status `review`.
- 2026-12-09 — WIP (sessão de implementação 2, orçamento esgotado). Feito:
  unidade 15 completa (3 exercícios por lição, transcrições gravadas),
  `gdb:oracle -- --session` (119/119 contra o gdb 18.1; sem `-batch` e com
  `stdbuf -oL`; a recursão sem caso base normaliza `n=` e a linha, pois o
  ponto do estouro da pilha depende da máquina), watch em cabeçalho de
  `for` para no meio da linha (`ADDR in`), erro `No symbol "x" in current
  context.`, página de configuração da Sessão (abas, painel de opções),
  testes antigos atualizados (15 unidades, seção `gdb-session`,
  `coherence.test.tsx`, `coherence.spec.ts`, `Telas.md` + captura, snapshot
  do hash do currículo) e dois `test(T53): repair` no e2e da Sessão (menu
  atrás do botão em tela estreita). `npm run check:full`: testes verdes,
  **cobertura abaixo dos limiares** (`src/gdb/**` linhas 97.7 < 99, funções
  98.98 < 100, branches 93.47 < 96; `src/ui/**` 99.95 < 100). **Falta:**
  testes para as linhas não cobertas do motor (`session.ts`),
  `SessionDrill.tsx`, `u15-cacar.ts`/`executeLessonCommand`
  (`npx vitest run --coverage src/gdb src/ui/gdb`), depois
  `npm run check:full`, `npm run test:e2e` (3 falhas antigas corrigidas;
  rodar de novo), marcar subtasks, status `review` e `UNATTENDED CHOICE`
  para `scripts/screenshots.mjs` (item `gdb-session`) e `Telas.md`
  (arquivos fora de *Files owned*).

- 2026-12-09 — Decisão do dono: nenhum dos 18 programas das lições cabe no
  subconjunto da T27 (`:` do range-for, `#include` além de `<iostream>`),
  então o programa-substituto (`STAND_IN`) fazia o AC-4 passar mostrando
  outro programa. O substituto sai: `executeLessonCommand` devolve `null`
  fora do subconjunto, como no contrato, e ganha o parâmetro opcional
  `program` (para testar o caminho que roda). A metade "executável nas
  unidades 2–9" do AC-4 vai para a [[T121 GDB - executar comandos nas
  lições]]; o teste correspondente é trocado pelos do novo AC-4.
- 2026-12-09 — WIP (sessão com o dono, limite de uso atingido). Feito: o
  motor foi comparado com o gdb 18.1 comando a comando, e 17 bugs da própria
  feature foram corrigidos, cada um com o teste de regressão vermelho antes
  (`tests/regressions/T53-session-*.test.ts`); `npm run gdb:oracle --
  --session`: 119/119 depois da última correção. Limitações
  conhecidas, sem correção: watch numa variável do `main` até o fim e
  `step` para fora do `main` (o gdb para na libc, sem fonte); `x` e `p/x`
  seguem o avaliador da T26. **Falta:** testes de cobertura para
  `session.ts` (info breakpoints com ignore/watch, finish de void,
  until/advance que retornam, up/down com contagem, start, kill, sinal +
  continue, condições `&&`/`||`/comparadores) e `SessionDrill.tsx` (Enter
  vazio, `Próxima sessão`, saída vazia, entrada vazia); rodar
  `npm run gdb:oracle -- --session`, `npm run check:full`,
  `npm run test:e2e`; registrar `UNATTENDED CHOICE` para
  `scripts/screenshots.mjs` e `Telas.md`; status `review`.
- 2026-12-10 — Fechamento (sessão com o dono). Todos os comandos pesados
  rodaram limitados a 1 GiB e 1 CPU (`systemd-run` + `taskset`, Vitest com
  `--maxWorkers=1`, Playwright com `--workers=1`), a pedido do dono, depois
  de o PC travar numa cobertura sem limite.
  - **Bugs da própria feature**, cada um com o teste de regressão vermelho
    antes da correção:
    - watch desabilitado saindo de escopo (`T53-session-watch-disabled-scope`);
    - aviso `Note: breakpoint N also set at pc` (`T53-session-break-note`);
    - `break`/`tbreak` sem local (`T53-session-bare-break`);
    - `continue N` (`T53-session-continue-count`; `ignore` passa a aceitar
      watchpoints);
    - `set var`, `catch`, `quit` e `gdb ./sol` não imprimiam nada e agora
      respondem `Comando "…" não faz parte deste treino.`
      (`T53-session-unsupported-commands`);
    - todo breakpoint da linha conta a passagem (`T53-session-shared-line-hits`);
    - os prefixos `insp`/`cal` (`T53-session-print-prefixes`).

    As correções do aviso e do `break` sem local ficaram num só commit
    `fix`, porque dividem o helper `pushBreak`; o mesmo vale para o
    `continue N` e os comandos fora do treino.
  - **Cobertura:** foram adicionados 16 testes de canto em `session.test.ts`
    e 5 de componente em `GdbScreenSession.test.tsx`. As expectativas saem
    de transcrições do gdb 18.1, e os mesmos cenários viraram roteiros
    `CORNERS` em `cases/session.ts`. O código morto saiu em commits
    `refactor`. `src/gdb/**` ficou com 99,62% das linhas, 99,3% dos
    statements, 100% das funções e 96,74% dos ramos; nenhum limiar inteiro
    subiu.
  - **UNATTENDED CHOICE:** `scripts/screenshots.mjs` (item `gdb-session`) e
    `Telas.md` + captura mudaram para registrar a tela nova, como as outras
    tasks de tela fazem. Os testes antigos da árvore e da coerência mudaram
    por causa da seção nova. Todos entraram em *Files owned*.
  - **Limitações conhecidas, sem correção:**
    - `break` sem local num frame acima do 0 para no começo da linha, e
      não no meio dela, onde o gdb para;
    - um `tbreak` que divide a linha com outro breakpoint só é apagado se
      for ele que nomeia a parada;
    - `output` termina em nova linha;
    - `set var` não é simulado.
  - **Gates:**
    - `npm run gdb:oracle -- --session`: 145/145;
    - `typecheck`, `format:check` e `build` verdes;
    - `eslint` verde nos 48 arquivos da branch (o `eslint .` inteiro
      estoura 768 MB de heap dentro do limite);
    - `npm run coverage`: 6529 testes, limiares ok;
    - `npm run test:e2e`: 125/125.
