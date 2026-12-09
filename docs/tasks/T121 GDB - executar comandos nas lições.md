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
