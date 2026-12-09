---
id: T121
title: GDB - executar comandos nas lições
status: todo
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

A decidir com o dono antes de começar:

- reescrever os programas das lições dentro do subconjunto da T27 (e
  regravar as transcrições com `npm run gdb:oracle -- --write`); ou
- ampliar o interpretador (range-for, `<vector>`, `<cstdio>`…).

Critério herdado da T53 (AC-4, segunda metade):

- **AC-1** As unidades 2 a 9 têm ao menos um exercício executável no
  simulador (`executeLessonCommand(e, e.canonical)` não é `null` e não
  contém `Undefined command`), e a transcrição é a do programa da lição.
- **AC-2** O Aprender mostra o modo executar nesses exercícios.

## Out of scope

- O motor de sessão (T53).

## Files owned

- a definir no spec

## Subtasks (one commit each)

- [ ] spec
- [ ] tests
- [ ] models
- [ ] behaviour
- [ ] quality
- [ ] docs

## Log
