---
id: T155
title: Biblioteca - k-ésimo na merge sort tree
status: review
branch: task/T155-merge-sort-tree-kth
depends_on: [T154]
adrs: []
tags: [task]
---

# T155 Biblioteca - k-ésimo na merge sort tree

## Goal

A merge sort tree da biblioteca responde o k-ésimo menor e o k-ésimo maior
elemento de um intervalo.

## Spec

- **AC-1** — **Contrato**, em `MergeSortTree<T>`, com `0 <= k < r - l`:
  - `kthSmallest(l, r, k)`: o elemento na posição `k` de `a[l, r)` ordenado;
    `k = 0` é o mínimo;
  - `kthLargest(l, r, k)`: o mesmo na ordem decrescente; `k = 0` é o máximo.

  Repetidos contam cada um. O custo é O(log³ n) por consulta, sem memória
  extra: busca binária na raiz, que é o vetor inteiro ordenado, com
  `countLess`. `T` continua precisando só de `operator<`.
  *Teste:* `src/lib/outputs.test.ts` — `merge sort tree template finds the kth
  smallest and largest of a range`.
- **AC-2** — **Estresse:** `src/lib/stress/structures/merge-sort-tree.cpp`
  compara os dois com o intervalo ordenado, para todo intervalo e todo `k`,
  com repetidos, valores grandes e strings.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-3** — **Texto do verbete:** `when`, `whenNot`, `io`, complexidade,
  exemplo e armadilhas cobrem o k-ésimo, e o verbete segue passando na rubrica
  e na guarda contra cópia, sem exceção nova.
  *Teste:* `src/lib/entries.test.ts` e `src/lib/guard/guard.test.ts`.

## Out of scope

- Atualizações, fractional cascading e k-ésimo em O(log n).

## Files owned

- `src/lib/entries/structures/merge-sort-tree.*`,
  `src/lib/entries/structures/outputs.ts`
- `src/lib/stress/structures/merge-sort-tree.cpp`
- `src/lib/outputs.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T155): specify kth element in merge sort tree`
- [x] tests — `test(T155): add failing tests for kth element`
- [x] behaviour — `feat(T155): implement kth element in merge sort tree`
- [x] docs — `docs(T155): record kth element log`

## Log

- **2026-12-22.** Nota criada a pedido do dono. Estava fora do escopo da T154.
- **Sem passo de modelos:** os tipos vêm da T144.
- **2026-12-22.** `k` começa em 0, como os índices do resto da biblioteca.
- **2026-12-22.** O teste das contagens (T154) espera uma linha a mais na saída do
  exemplo, porque o exemplo passou a mostrar o k-ésimo. Nenhum caso saiu.
- **2026-12-22.** Oráculo de `structures` verde. A guarda contra cópia passa sem
  exceção nova. `npm run check:full` verde: 7058 passed nos testes, build ok.
- **Sem passo de qualidade:** os gates passaram sem mudar nada. E2E e `test:fuzz`
  não foram rodados: a task não toca em tela nem em gerador.
