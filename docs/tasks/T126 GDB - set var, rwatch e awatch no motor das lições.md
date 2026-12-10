---
id: T126
title: GDB - set var, rwatch e awatch no motor das lições
status: review
branch: task/T126-gdb-set-var
depends_on: [T121]
adrs: [ADR-T126-1]
tags: [task]
---

# T126 GDB - set var, rwatch e awatch no motor das lições

## Goal

Os exercícios executáveis do Aprender que pedem `set var`, `rwatch` ou
`awatch` rodam o comando de verdade e mostram a saída que o GDB mostraria.

## Spec

Achado na revisão da T121. O motor de sessão da T53
(`src/gdb/session.ts`) responde `Comando "set var" não faz parte deste
treino.` para `set var`, e não simula `rwatch`/`awatch`. Na unidade 8, os
dois exercícios executáveis são de `set var`: o AC-1 da T121 passa, mas o
comando canônico não roda.

- **AC-1** — `set var <var> = <expr>` muda a variável na parada atual, e
  o próximo `print` mostra o valor novo. Não imprime nada; variável
  desconhecida dá `No symbol "foo" in current context.`; o programa segue
  com o valor novo.
  Testes: `src/gdb/session.test.ts` → `describe("T126 set var, rwatch and
  awatch")`, casos `set var …`.
- **AC-2** — `rwatch` e `awatch` param na leitura (e, no `awatch`, também
  na escrita) da variável, com a mensagem do GDB (ADR-T126-1). Criação:
  `Hardware read watchpoint N: x` / `Hardware access (read/write)
  watchpoint N: x`. Leitura: cabeçalho, linha vazia, `Value = v`, e o local
  no meio da linha que leu (`0x… in main () at sol.cpp:9` + a linha).
  Linha que lê e escreve: uma parada `Old value`/`New value` no início da
  linha seguinte. `info breakpoints`: tipos `read watchpoint` e
  `acc watchpoint`. `watch` não muda.
  Testes: o mesmo `describe`, casos `rwatch …`, `awatch …`,
  `info breakpoints …`; `src/gdb/interp/machine.test.ts` (`takeReads`).
  Regressão T53 `session-read-watch` migrada: as vigias agora existem e são
  listadas com o tipo certo.
- **AC-3** — o comando canônico de cada exercício executável da unidade 8
  roda sem a mensagem `não faz parte deste treino`.
  Teste: `src/gdb/session.test.ts`, caso `unit 8 exercises run their
  canonical command`. A regressão T53 `session-unsupported-commands` troca a
  linha `set var` por `gdb ./sol` (outro comando recusado).

Os testes de cada AC e o formato exato das mensagens são definidos no spec
da task (conferir com `npm run gdb:oracle`).

## Out of scope

- `call`, `catch throw` e os demais comandos recusados hoje.

## Files owned

- `src/gdb/session.ts` e seus testes
- `src/gdb/interp/machine.ts`, `src/gdb/interp/trace.ts` e seus testes
  (`src/gdb/interp/machine.test.ts`, novo) — decisão do dono no plano.
- `tests/regressions/T53-session-read-watch.test.ts` e
  `tests/regressions/T53-session-unsupported-commands.test.ts` (migração:
  o comportamento que elas fixavam é o que esta task muda).

## Subtasks

- [x] `Machine`: log de leituras (`MemoryRead`, `takeReads`) e `assign`.
- [x] Sessão: `set var` com `Machine.assign`.
- [x] Sessão: vigias `rwatch`/`awatch` (tipo no `Watchpoint`), paradas de
      leitura com `replay`, `info breakpoints`.

## Log

- 2026-12-10 — registrada na triagem da batch da T121 (decisão do dono).
- 2026-12-10 — spec (batch, fase 1): transcrições tiradas do gdb real
  (`twoptr.cpp` como `sol.cpp`, `-O0`). No gdb, a leitura no início de
  `cur += a[r]` não gera parada separada: vira uma parada de mudança
  (ADR-T126-1). `trace.ts` não precisa mudar (a lista fica por segurança).
- 2026-12-10 — TEST REPAIR: `unit 8 exercises run their canonical command`,
  rodava também o exercício `binary-search`, que não é executável
  (`executeLessonCommand` devolve `null`). O AC-3 fala só dos exercícios
  executáveis; o teste agora filtra por `isExecutableExercise` e exige os 2.
- 2026-12-10 — implementação (batch, fase 2). `Machine` guarda as leituras
  do programa (`argumentText` do `bt` não conta) e descarta o log acima de
  1000 entradas quando ninguém o consome (`run.ts`). `npm run check` verde;
  `tests/e2e/gdb.spec.ts` 10/10. Bug de fora achado: T129 (`print x = 10`).
- 2026-12-10 — UNATTENDED CHOICE: casos fora do spec, para o dono revisar:
  - `set var` só aceita uma variável inteira e um valor escalar; elemento,
    membro, `*p`, vetor ou struct respondem `Comando "set var" não faz parte
    deste treino.`;
  - `set var` num global antes do `run` responde `The program is not being
    run.` (não conferido no gdb);
  - o que o `set var` escreve não vira parada de `watch`;
  - `rwatch`/`awatch` de algo sem endereço (`rwatch 5`) é recusado;
  - leitura seguida de chamada (`id(x)`): a parada de leitura aparece já
    dentro da função chamada, não na linha que leu como no gdb.
- 2026-12-10 — limites do modelo (ADR-T126-1): só a linha é conhecida, então
  a leitura num cabeçalho de `for` que também escreve a variável não para o
  `rwatch`, e uma escrita do mesmo valor sem leitura não para o `awatch`.
