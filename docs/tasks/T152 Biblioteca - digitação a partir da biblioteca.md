---
id: T152
title: Biblioteca - digitação a partir da biblioteca
status: todo
branch: task/T152-library-typing
depends_on: [T147, T148, T149, T150, T151]
adrs: [ADR-T152-1]
tags: [task]
---

# T152 Biblioteca - digitação a partir da biblioteca

## Goal

Digitação → **Notebook** passa a usar a biblioteca própria como única fonte,
e cada verbete da Biblioteca ganha **Treinar digitação**. Ideia B5.

## Spec

- **AC-1** — **Fonte:** o treino Notebook sorteia os templates dos verbetes da
  biblioteca (o campo `code`), e não os do gempro-notebook. Os dados do
  notebook continuam no repositório até a T153.
  *Teste:* os testes do treino Notebook, adaptados só na fonte.
- **AC-2** — **Treinar digitação:** a página do verbete (T151) ganha o botão, que
  abre o treino com aquele template.
  *Teste:* `src/ui/LibraryScreen.test.tsx` (`T152 AC-2 …`).
- **AC-3** — **Registro:** `ADR-T152-1` emenda o ADR-T48-1 e o ADR-T69-1: a fonte
  do treino passa a ser a biblioteca.
- **AC-4** — **Navegador:** os specs de digitação de `tests/e2e/` continuam
  passando.

## Out of scope

- Apagar os dados do notebook (T153).

## Files owned

- `src/typing/notebook/*` (só a fonte), `src/ui/LibraryScreen.tsx`
- testes do treino Notebook e `tests/e2e/` de digitação
- `docs/decisions/ADR-T152-1 *.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T152): specify library typing source`
- [ ] tests — `test(T152): add failing tests for library typing source`
- [ ] models — `feat(T152): add library typing source types`
- [ ] behaviour — `feat(T152): implement library typing source`
- [ ] quality — `chore(T152): …`
- [ ] docs — `docs(T152): record library typing source log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
