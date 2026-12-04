---
id: T72
title: Referência - migrar verbetes para o padrão novo
status: in-progress
wave: 0
branch: task/T72-reference-migration
depends_on: [T62]
adrs: [ADR-T62-1]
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

Usa o modelo do [[ADR-T62-1 Verbete com quando usar, exemplos completos e explicação]];
nenhuma decisão de arquitetura nova.

- Todo verbete ganha `when`, ao menos um exemplo completo e `explain`.
- `example`, `output` e os demais campos ficam como estão: o exemplo curto
  continua sendo o lembrete e o que o botão "copiar" copia. Os tipos de
  `model.ts` não mudam (`when`, `examples` e `explain` seguem opcionais).
- Ids, hashes `#<lang>/<id>`, títulos, tags, assinaturas e a ordem não
  mudam.
- Valem as regras da T62 para exemplos completos (programa inteiro, até 30
  linhas, `-std=gnu++20 -O2 -Wall` sem aviso; Python 3.9 com a mesma saída
  em PyPy e CPython; verbete `judge` usa o recurso novo também no exemplo).
- Ordem: C++ (`io`, `types`, `containers`, `algorithms`, `strings`, `bits`,
  `math`, `random`, `pb_ds`, `gnu`, `extras`) e depois Python (`io`,
  `perf`, `recursion`, `structures`, `sorting`, `iter_func`, `numbers`,
  `strings`, `pitfalls`), um commit por arquivo.

### Critérios de aceitação

- **AC-1**: todo verbete de cada arquivo de seção tem `when`, ao menos um
  exemplo completo e `explain`. *Teste:* `src/ref/migration.test.ts`,
  `every entry of <lang>/<arquivo> has when, a full example and explain`.
- **AC-2**: exemplos completos bem formados e com saída gravada. *Teste:*
  `src/ref/examples.test.ts` (existente).
- **AC-3**: `npm run ref:oracle -- cpp` e `-- py` terminam `N/N ok`, sem
  diferença de saída. Fora do `check`; resultado no *Log*.
- **AC-4**: ids, títulos, ordem e testes de conteúdo e busca existentes
  continuam verdes.

## Out of scope

- Verbetes novos (T62) e KACTL (T63, T71).
- Layout da Referência (T59) e a reestruturação da documentação (T97).

## Files owned

- `src/ref/cpp/*.ts`, `src/ref/py/*.ts` (inclusive `outputs.ts`, gerados).
- `src/ref/migration.test.ts` (novo).
- `src/ui/RefScreen.test.tsx` (só o caso `card without the new fields shows
  none of them`, ver *Log*).

## Subtasks (one commit each)

- [ ] spec — `docs(T72): specify the reference migration`
- [ ] test fix — `test(T72): build the bare card case from a stripped entry`
- [ ] tests — `test(T72): add failing tests for the new entry standard`
- [ ] behaviour — um commit por seção, `feat(T72): migrate <seção>`
- [ ] quality — `chore(T72): pass lint, format and coverage ratchet`
- [ ] docs — `docs(T72): record reference migration log`

## Log

- 2026-12-04: spec escrito. `models` não tem o que produzir (o modelo é o
  da T62).
