---
id: T121
title: GDB - executar comandos nas lições
status: review
branch: task/T121-gdb-lesson-run
depends_on: [T53]
adrs: []
tags: [task]
---

# T121 GDB - executar comandos nas lições

## Goal

O modo "executar" do Aprender: nos exercícios das unidades 2–9, o
comando digitado roda de verdade no motor de sessão da
[[T53 GDB - sessão simulada]] a partir da parada do exercício, e a
transcrição mostrada vem do **programa da própria lição**.

Saiu da T53 em 2026-12-09. Nenhum dos 18 programas de
`src/gdb/programs.ts` cabe no subconjunto do interpretador da T27: usam
`for (x : v)` (`:`), `#include` além de `<iostream>` ou nem começam com
`#include <iostream>`. Na T53, `executeLessonCommand` devolve `null` para
todos eles.

## Spec

**Decisão do dono (2026-12-10, planejamento do batch):** reescrever **um
programa de lição por unidade**, nas unidades 2 a 9, dentro do subconjunto
do interpretador da T27. Cada programa mantém a ideia didática da lição. As
transcrições desses programas são regravadas no gdb real
(`npm run gdb:oracle -- --write`), e só os exercícios deles são marcados
como executáveis.

- Não ampliar o interpretador.
- Não reescrever os outros programas.

O que hoje impede cada programa (parser da T27):

- `std::` e `#include` extras;
- `const`, referências, `vector`, range-for, ternário e struct retornada;
- tamanho de array não literal, `cin` em condição, `assert` e hexadecimal.

Escolha, para cada unidade, o programa que precisa de menos mudança.

Critério herdado da T53 (AC-4, segunda metade):

- **AC-1** As unidades 2 a 9 têm ao menos um exercício executável no
  simulador (`executeLessonCommand(e, e.canonical)` não é `null` e não
  contém `Undefined command`), e a transcrição é a do programa da lição.
  Testes: `src/gdb/curriculum.test.ts` →
  `executable lesson exercises exist in every unit from 2 to 9`,
  `executeLessonCommand runs the canonical command of every executable exercise`,
  `isExecutableExercise marks only command exercises of the rewritten programs`,
  `every rewritten lesson program parses in the T27 subset`;
  `src/gdb/cases/session.test.ts` (já existente: o simulador contra as
  transcrições regravadas no gdb real).
- **AC-2** O Aprender mostra o modo executar nesses exercícios: num
  exercício de comando executável aparece `data-testid="learn-executable"`
  com o texto `Executar: o comando roda no programa da lição.`; a cada
  envio de um comando gdb válido, `data-testid="learn-run-output"` (um
  `<pre>`) mostra `executeLessonCommand(exercise, digitado)`, certo ou
  errado. A saída fica visível até o próximo envio ou até "Recomeçar
  exercício" (que a limpa); avançar de exercício **não** a limpa. Texto que
  não é comando gdb (`executeLessonCommand` devolve `null`) não mostra
  saída. Exercícios não executáveis (de saída ou de outros programas) não
  mostram nenhum dos dois. Testes: `src/ui/GdbScreenLearnRun.test.tsx` →
  `learn exercise on an executable program shows the executar mark`,
  `learn executable exercise shows the run transcript of a wrong command`,
  `learn executable exercise keeps the run transcript after a correct answer`,
  `learn executable exercise shows no transcript for text that is not a gdb command`,
  `learn exercise on a non-executable program shows no executar mode`.

### Desenho (decidido no spec, ver *Log*)

Programas reescritos (um ou mais por unidade; `sum-loop` serve 2, 3, 4, 6
e 8, que só usam ele ou outros fora do subconjunto):

| Unidade | Programa | Mudança |
|---|---|---|
| 2, 3, 4, 6, 8 | `sum-loop` | linha 2 `using namespace std;`, `cout` |
| 5 | `dfs-tree` | `using namespace std;`, `adj` vira `int adj[6][3]` + `int deg[6]` preenchidos em `main`, laço por índice no lugar do range-for; o `continue` e a recursão ficam |
| 7 | `two-pointers` | linha 2 `using namespace std;`, `cout` (declarações múltiplas viram uma por linha só se o parser recusar) |
| 9 | `segfault-ptr` | linha 2 `using namespace std;`, `cout`; `Node a{5, nullptr};` vira `Node a;` + `a.val = 5;` + `a.next = nullptr;` (ou `0` se o parser recusar `nullptr`); o SIGSEGV continua vindo de `p->val` com `p` nulo |

O parser da T27 exige `#include <iostream>` na linha 1 e
`using namespace std;` logo depois, por isso **todas as linhas** desses
programas mudam. Na implementação, atualize junto, para cada programa
reescrito: `functions` e `targets` em `src/gdb/programs.ts`; as paradas
(`stopAt`, `line`, `breakpoints`), prompts, canônicos e `expected` que
citam números de linha em `src/gdb/curriculum/u*.ts` (inclusive u15 e
outros que usem esses programas); e as transcrições em
`src/gdb/cases/transcripts.ts` regravadas com
`npm run gdb:oracle -- --write`. Os demais programas não mudam.

Modelo (em `src/gdb/session.ts`, ao lado de `executeLessonCommand`):

- `EXECUTABLE_PROGRAM_IDS: readonly string[]` =
  `["sum-loop", "dfs-tree", "two-pointers", "segfault-ptr"]`.
- `isExecutableExercise(e: GdbLessonExercise): boolean`: `true` só para
  exercícios de comando (`mode !== "output"`) cujo `programId` está na
  lista. É o que marca o exercício como executável.
- O teste da T53 `executeLessonCommand returns null for every lesson
  program, all outside the T27 subset` deixa de valer (a decisão do dono o
  substitui) e é trocado pelos testes do AC-1: os programas fora da lista
  continuam devolvendo `null`.
- `LearnDrill.tsx` usa `isExecutableExercise` e `executeLessonCommand`.

## Out of scope

- O motor de sessão (T53).

## Files owned

- `src/gdb/programs.ts` (só os 4 programas reescritos)
- `src/gdb/session.ts` (`EXECUTABLE_PROGRAM_IDS`, `isExecutableExercise`)
- `src/gdb/curriculum/*.ts` (linhas dos exercícios desses programas)
- `src/gdb/cases/transcripts.ts`, `src/gdb/cases/session.ts` (regravação
  e casos que citem linhas desses programas)
- `src/gdb/curriculum.test.ts`, `src/gdb/programs.test.ts` e demais testes
  de `src/gdb/` que fixem linhas desses programas (migração de dados, não
  afrouxamento)
- `src/ui/gdb/LearnDrill.tsx`, `src/ui/GdbScreenLearnRun.test.tsx`
- `src/ui/GdbScreen*.test.tsx` só se fixarem linhas desses programas
- `src/gdb/cmd-drill/*.ts` (acrescentado na implementação, ver *Log*)
- `src/__snapshots__/{curriculum,logic}-split.test.ts.snap` (2 hashes)
- `tests/regressions/T121-lesson-run-stop-state.test.ts`

## Subtasks (one commit each)

- [x] spec
- [x] tests
- [x] models
- [x] behaviour
- [x] quality
- [x] docs

## Log

- 2026-12-09 — UNATTENDED CHOICE: `sum-loop` cobre as unidades 2, 3, 4, 6
  e 8 (é o programa com menos mudança e o único das unidades 6 e 8 que
  cabe); `dfs-tree` (5), `two-pointers` (7) e `segfault-ptr` (9; o
  `divzero-fpe` não aparece nos exercícios da unidade 9). A marca
  executável é a lista `EXECUTABLE_PROGRAM_IDS`. O modo executar mostra a
  transcrição do comando digitado, sem mudar a correção do exercício.
- 2026-12-09 — Spec (fase 1) pronto: falta implementar
  `isExecutableExercise`, reescrever os 4 programas (com linhas, exercícios
  e transcrições, ver *Desenho*) e o modo executar do `LearnDrill.tsx`.
  O teste da T53 que esperava `null` para todos os programas foi trocado
  pelos testes do AC-1 (decisão do dono).
- 2026-12-09 — TEST REPAIR: `gdb command items match the pinned hash`
  (`src/logic-split.test.ts`) e `gdb curriculum serialised content matches
  the pinned hash` (`src/curriculum-split.test.ts`): os snapshots fixavam o
  conteúdo anterior à reescrita dos 4 programas, que o AC-1 e a decisão do
  dono exigem. Só os dois hashes mudaram.
- 2026-12-09 — *Files owned* ampliado: o gerador do modo Comandos
  (`src/gdb/cmd-drill/`) fixa linhas dos 4 programas e teria ficado errado
  com a reescrita. Só os números de linha mudaram.
- 2026-12-09 — UNATTENDED CHOICE: o parser pede mais mudanças que a tabela
  do *Desenho*: arrays com tamanho (`int a[6]`), `if` sempre com bloco em
  várias linhas e uma instrução por linha. Ele também não tem `continue`,
  então o `dfs-tree` usa `if (v != parent) { ... }` (a recursão fica). O
  interpretador não foi ampliado.
- 2026-12-09 — Bug da própria feature: `executeLessonCommand` só recriava
  as linhas dos breakpoints, então a execução ignorava a profundidade da
  recursão, o crash, o frame selecionado, os breakpoints desativados e os
  displays. Teste: `tests/regressions/T121-lesson-run-stop-state.test.ts`.
  Correção: `restoreStop` em `src/gdb/session.ts` e a condição `u == 4` nos
  breakpoints dos exercícios da unidade 5.
- 2026-12-09 — **Para o dono revisar:** o motor da T53 não tem `set var`,
  `rwatch` nem `awatch`. Nesses exercícios a saída mostrada é
  `Comando "…" não faz parte deste treino.`. Na unidade 8, os dois
  exercícios executáveis são de `set var`: o AC-1 passa como escrito, mas
  nela o comando canônico não roda de verdade (outros comandos digitados
  rodam). Recomendação: uma task para o motor aceitar `set var`.
- 2026-12-09 — Gates: `npm run check` verde (6838 passaram, 2 pulados);
  `tests/e2e/gdb.spec.ts` 10/10; `npm run gdb:oracle` completo sem falhas;
  `LearnDrill.tsx` com 100% das linhas. A cobertura global não foi medida
  (fica para a integração); a medição dirigida de `session.ts` sozinho fica
  abaixo do limiar da pasta `src/gdb/**`.
- *Manual checks:* no Aprender, rodar um exercício executável de cada
  unidade de 2 a 9 e ler a transcrição.

