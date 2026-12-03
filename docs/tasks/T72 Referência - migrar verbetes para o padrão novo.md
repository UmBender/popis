---
id: T72
title: Referência - migrar verbetes para o padrão novo
status: ready
wave: 0
branch: task/T72-reference-migration
depends_on: [T62]
adrs: []
tags: [task]
---

# T72 Referência - migrar verbetes para o padrão novo

## Goal

Os cerca de 240 verbetes de C++ e de Python que já existem passam ao padrão
que a [[T62 Referência - ampliação de C++ e Python]] cria: quando usar,
exemplos completos e explicação da saída.

## Pedido do dono (2026-12-02)

- "Reescrever todos os verbetes" no padrão novo (grill da T62). Separada
  da T62 para caber em batches e para a revisão de conteúdo ser por seção.

## Decisões do dono (2026-12-02)

- Uma seção por commit (um arquivo de `src/ref/cpp/` ou `src/ref/py/`).
- A T62 define os campos e o oráculo; esta task só usa.

## Spec

A escrever no passo de spec, depois que a T62 estiver integrada. Pontos
a cobrir: a ordem das seções, o que acontece com `example` e `output`
antigos (decidir se os campos antigos saem do modelo no fim), os testes de
conteúdo que cobram `when`, `examples` e `explain`, e o oráculo verde para
todos os exemplos. Os ids e os hashes `#<lang>/<id>` não mudam.

## Out of scope

- Verbetes novos (T62) e KACTL (T63, T71).
- Layout da Referência (T59).

## Files owned

- `src/ref/cpp/*.ts`, `src/ref/py/*.ts` e os testes de conteúdo ligados.

## Subtasks (one commit each)

- [ ] spec — `docs(T72): specify the reference migration`
- [ ] tests — `test(T72): add failing tests for the new entry standard`
- [ ] behaviour — um commit por seção, `feat(T72): migrate <seção>`
- [ ] quality — `chore(T72): pass lint, format and coverage ratchet`
- [ ] docs — `docs(T72): record reference migration log`

## Log
