---
id: T72
title: Referência - migrar verbetes para o padrão novo
status: review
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

- [x] spec — `docs(T72): specify the reference migration`
- [x] test fix — `test(T72): build the bare card case from a stripped entry`
- [x] tests — `test(T72): add failing tests for the new entry standard`
- [x] behaviour — um commit por seção, `feat(T72): migrate <seção>`
- [x] quality — sem commit: nada mudou (ver *Log*)
- [x] docs — `docs(T72): record reference migration log`

## Log

- 2026-12-04: spec escrito. `models` não tem o que produzir (o modelo é o
  da T62).
- 2026-12-04: 236 verbetes migrados (151 de C++, 85 de Python), um commit
  por arquivo de seção. Os textos foram escritos sem revisão humana.
- 2026-12-04: teste `card without the new fields shows none of them`
  corrigido em commit próprio: dependia de o `vector` não ter os campos
  novos. Agora monta o cartão sem eles; as asserções são as mesmas.
- 2026-12-04: ajustes apontados pelo oráculo: `assert` precisou de
  `#include <cassert>` (emendado no commit de `extras`, antes de qualquer
  merge); `threading_stack_size` caiu para 10000 níveis, porque o PyPy
  8.0.0 daqui estourava com 50000 numa thread mesmo com pilha e limite
  maiores; `float_precision` soma num laço, porque o `sum` do CPython 3.12+
  compensa o erro e o do PyPy não. O commit de `recursion` saiu depois do
  ajuste.
- 2026-12-04: três explicações de Python que não batiam com a saída foram
  corrigidas em commits `fix` (`product`, `recursion_pypy_cost`,
  `modify_while_iterating`), e a redação de `ceil_div` foi ajustada. A
  conferência entre `explain` e saída é manual, sem teste.
- 2026-12-04: o pacote JS passou de 1622 kB para 1786 kB (gzip 490 → 543 kB).
- 2026-12-04: gates: `npm run check` verde (298 arquivos, 5826 testes);
  `npm run coverage` sem `ERROR` (limiares inalterados);
  `npm run test:e2e` 91/91; `npm run test:fuzz` 328/328;
  `ref:oracle -- cpp` 340/340 e `-- py` 197/197, 0 diferenças.
- Para o dono conferir: os textos de `when` e `explain` no app. A T97 pode
  reorganizar esses campos.

