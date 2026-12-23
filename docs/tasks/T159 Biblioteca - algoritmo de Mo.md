---
id: T159
title: Biblioteca - algoritmo de Mo
status: review
branch: task/T159-library-mo
depends_on: [T150]
adrs: []
tags: [task]
---

# T159 Biblioteca - algoritmo de Mo

## Goal

A biblioteca ganha o algoritmo de Mo: consultas offline em intervalos, movendo
uma janela.

## Spec

- **AC-1** — **Verbete** `mo`, o último de `techniques`, arquétipo `algorithm`,
  `origin: "dsa/mo-queries.cpp"`. O `.cpp` é o do dono com a linha SPDX e define
  `moOrder` e as duas formas de `mo`: com 3 funções (`add`, `remove`, `answer`)
  e com 5 (lados separados).
  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — `techniques hold
  binary search, LIS, knapsack, inversions and Mo in order` (o teste da lista do
  grupo, renomeado e com uma linha a mais), `mo template offers the one-sided
  and two-sided callbacks`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - as consultas são `[l, r)` e precisam ser conhecidas antes (offline);
  - a resposta sai fora de ordem: guarde por `qi`;
  - `add` e `remove` precisam ser O(1) ou quase;
  - `whenNot`: se a operação tem segment tree, ou se há atualizações.

  O exemplo conta valores distintos por intervalo. O visual é um bloco `steps`
  com o movimento da janela.
  O exemplo usa `a = 1 2 1 3 2 2 4` e as consultas `[0,3)`, `[2,6)`, `[0,7)` e
  `[4,6)`; a saída é `2 3 4 1`, uma por linha (teste
  `Mo example prints the distinct values of each range`).

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/techniques/<id>.cpp`, cópia do teste do dono em
  `~/.config/nvim/tests/`, mudando só os `#include`. `npm run lib:oracle --
  techniques` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Guarda contra cópia:** passa sem exceção nova em `allowed.ts`.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Guarda contra cópia

Se um verbete passar do limiar da guarda (T145), a task para em
`blocked-owner`, com o trecho e a similaridade no *Log*. A sessão não reescreve
o código para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Mo com atualizações, Mo em árvore e Mo com rollback.

## Files owned

- `src/lib/entries/techniques/mo.*`, `index.ts`, `outputs.ts` e
  `techniques.test.ts` do grupo
- `src/lib/stress/techniques/mo.cpp`

## Subtasks (one commit each)

- [x] spec — `docs(T159): specify library Mo algorithm`
- [x] tests — `test(T159): add failing tests for library Mo algorithm`
- [x] behaviour — `feat(T159): implement library Mo algorithm`
- [x] quality — `chore(T159): polish library Mo algorithm`
- [x] docs — `docs(T159): record library Mo algorithm log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, o teste passa (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no código: 46; o limite é 100.
- **2026-12-22.** Qualidade: `npm run check` verde (413 arquivos, 7058 testes, 2
  já pulados), cobertura dos `.ts` de `techniques` em 100% e
  `tests/e2e/library.spec.ts` verde. Nada a refatorar.
- **2026-12-22.** Implementação concluída: verbete `mo`, o último de
  `techniques`, com exemplo, saídas gravadas pelo oráculo e a guarda sem exceção
  nova. Sem ADR novo.
  - Conferir à mão: ler o texto e o bloco `steps` em Referência → Biblioteca.
