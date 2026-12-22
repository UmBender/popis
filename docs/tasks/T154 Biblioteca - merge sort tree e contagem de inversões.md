---
id: T154
title: Biblioteca - merge sort tree e contagem de inversões
status: review
branch: task/T154-library-merge-sort
depends_on: [T146, T150]
adrs: []
tags: [task]
---

# T154 Biblioteca - merge sort tree e contagem de inversões

## Goal

A biblioteca ganha dois verbetes que faltavam: a merge sort tree, em
`structures`, e a contagem de inversões por merge sort, em `techniques`.

## Spec

- **AC-1** — **Merge sort tree:** verbete `merge-sort-tree`, o último de
  `structures`, arquétipo `structure`, `origin: "popis"`. Contrato de
  `template <class T> struct MergeSortTree`, sobre um vetor que não muda:
  - `countLess(l, r, x)`: quantos elementos de `a[l, r)` são `< x`;
  - `countRange(l, r, lo, hi)`: quantos estão em `[lo, hi)`, com `lo <= hi`;
  - o intervalo vazio (`l == r`) e o vetor vazio dão 0.

  Construção e memória O(n log n); consulta O(log² n).
  *Teste:* `src/lib/outputs.test.ts` — `structures hold the imported entries
  and the merge sort tree`, `merge sort tree template counts by value in a
  range`.
- **AC-2** — **Contagem de inversões:** verbete `count-inversions`, o último de
  `techniques`, arquétipo `algorithm`, `origin: "popis"`. Contrato:
  `long long countInversions(vector<T> a)` devolve o número de pares `i < j`
  com `a[i] > a[j]`. Iguais não contam, o vetor de quem chama não muda, e o
  vetor vazio dá 0. Tempo O(n log n), memória O(n).
  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — `techniques hold
  binary search, LIS, knapsack and inversions in order`, `inversion template
  counts with a merge sort in 64 bits`.
- **AC-3** — **Estresse:** `src/lib/stress/structures/merge-sort-tree.cpp` e
  `src/lib/stress/techniques/count-inversions.cpp` comparam com a força bruta,
  com repetidos, tamanhos de 0 em diante e, nas inversões, um caso cujo
  resultado passa de 32 bits.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Padrão:** os dois verbetes passam na rubrica (T144) e na guarda
  contra cópia (T145), sem exceção nova em `allowed.ts`.
  *Teste:* `src/lib/entries.test.ts` e `src/lib/guard/guard.test.ts`.

## Out of scope

- Merge sort tree com atualização ou com fractional cascading.
- K-ésimo menor de um intervalo.

## Files owned

- `src/lib/entries/structures/*`, `src/lib/entries/techniques/*`: os arquivos
  dos dois verbetes, `index.ts`, `outputs.ts` e `techniques.test.ts`
- `src/lib/stress/structures/merge-sort-tree.cpp`,
  `src/lib/stress/techniques/count-inversions.cpp`
- `src/lib/outputs.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T154): specify merge sort tree and inversion count`
- [x] tests — `test(T154): add failing tests for merge sort entries`
- [x] behaviour — `feat(T154): implement merge sort tree and inversion count`
- [x] docs — `docs(T154): record merge sort entries log`

## Log

- **2026-12-22.** Nota criada a pedido do dono. A lib do Neovim não tem
  nenhum dos dois, então o código é escrito no popis.
- **Sem passo de modelos:** os tipos vêm da T144.
- **2026-12-22.** A lista fechada de verbetes de `structures` e de `techniques`
  nos testes da T146 e da T150 ganhou uma linha cada, e os dois testes foram
  renomeados. Nenhum caso saiu.
- **2026-12-22.** Oráculo verde nos dois grupos. A guarda contra cópia passa sem
  exceção nova.
- **2026-12-22.** `npm run check:full` verde: 413 arquivos, 7057 testes, build ok,
  cobertura global 99,86% das linhas. E2E de `library`, `notebook-typing` e
  `coherence`: 9 passam.
- **Sem passo de qualidade:** os gates passaram sem mudar nada. O `test:fuzz` não
  foi rodado, porque a task não toca em gerador nem em teste de propriedade.
