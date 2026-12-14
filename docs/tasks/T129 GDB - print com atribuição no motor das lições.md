---
id: T129
title: GDB - print com atribuição no motor das lições
status: review
branch: fix/gdb-print-assign
depends_on: [T126]
adrs: []
tags: [task]
---

# T129 GDB - print com atribuição no motor das lições

## Goal

`print <v> = <expr>`, ensinado na unidade 8 junto com `set var`, muda a
variável e mostra o valor novo.

## Spec

Achado durante a T126; já acontece na `main`.

- **Reproduzir:** numa sessão parada com `int x = 1;` no escopo, digitar
  `print x = 10` e depois `print x`.
- **Esperado:** `$1 = 10` e `$2 = 10`, como no gdb.
- **Obtido:** `unexpected character "="` e depois `$1 = 1`.

Critérios de aceite:

- **AC-1** — `print <v> = <expr>` e o atalho `p <v> = <expr>` (bem como
  prefixos como `pr` e especificadores de formato como `print/x`, além de
  execução via `executeLessonCommand`) avaliam `<expr>` no escopo do
  frame selecionado, alteram a variável na memória como `set var`,
  incrementam o contador de histórico e imprimem `$N = <valor novo>`;
  o programa continua com o valor novo e a escrita do depurador não
  dispara `watch`.
  Testes: `tests/regressions/T129-print-assign.test.ts` →
  `describe("regression T129 print-assign")`;
  `src/gdb/session.test.ts` → `describe("T129 print assignment")`.
- **AC-2** — Operadores de comparação (`==`, `!=`, `<=`, `>=`) não são
  confundidos com atribuição em `print`, e literais de caractere com `=`
  (como `print c = '='`) continuam funcionando corretamente.
  Testes: `src/gdb/session.test.ts` → `describe("T129 print assignment")`,
  casos de comparação e literal `'='`.
- **AC-3** — Erros e recusas seguem `set var`: símbolo desconhecido no
  alvo ou na expressão responde `No symbol "<nome>" in current context.`;
  antes de `run` (em global) responde `The program is not being run.`;
  alvo não escalar ou fora do subconjunto (`a[0]`, `a` vetor, `*p`,
  `s.x`, literal) responde `Comando "print" não faz parte deste treino.`;
  em nenhum desses casos a variável muda ou o histórico avança.
  Testes: `src/gdb/session.test.ts` → `describe("T129 print assignment")`,
  casos de erro e recusa.

## Out of scope

- Os demais comandos recusados pelo motor.

## Files owned

- `src/gdb/session.ts` e seus testes (`src/gdb/session.test.ts`)
- `tests/regressions/T129-print-assign.test.ts`

## Subtasks

- [x] Teste de regressão `tests/regressions/T129-print-assign.test.ts` e
      testes unitários em `src/gdb/session.test.ts`.
- [x] Detecção segura de atribuição e compartilhamento da escrita de
      variável entre `setVar` e `print` em `src/gdb/session.ts`.
- [x] Gates verdes (`npm run check`) e atualização final do log.

## Log

- 2026-12-10 — registrada durante a T126.
- 2026-12-14 — spec (batch, fase 1):
  - UNATTENDED CHOICE: alvos inválidos/não escalares em `print <alvo> = <expr>`
    respondem `Comando "print" não faz parte deste treino.` (seguindo a
    convenção de `watch`/`rwatch`/`awatch` e `dispatch` em `session.ts`).
  - Passo 4 (modelos) será pulado: nenhum tipo, interface ou assinatura
    pública nova é necessária; a correção é interna ao `Engine` em
    `src/gdb/session.ts`.
- 2026-12-14 — implementação e revisão (batch, fase 2):
  - `src/gdb/session.ts`: adicionado `findTopLevelAssign` (ignora `==`, `!=`,
    `<=`, `>=`, aspas e parênteses/colchetes) e extraído `assignVar`
    compartilhado entre `setVar` e `print`; `Engine.exec` agora roteia
    qualquer prefixo válido de `print`/`call` (com ou sem `/fmt`) para
    `Engine.print`, que valida o formato, aplica a atribuição sem disparar
    `watch` e imprime `$N = <valor novo>` incrementando o histórico.
  - `src/gdb/session.test.ts`: adicionados casos extras de borda para
    formato inválido (`/z`), escape em literal de caractere (`'\''`),
    atribuição incompleta e parênteses.
  - Verificação: cobertura direcionada de `src/gdb/**` (594 testes) dentro
    dos limiares (99/99/100/96) e `npm run check` verde (404 arquivos, 6922
    passaram / 2 pré-existentes ignorados).
  - Manual checks: rodar `print x = 10` e depois `print x` na unidade 8 do
    GDB no navegador.
