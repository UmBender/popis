---
id: T158
title: Biblioteca - Li Chao tree
status: review
branch: task/T158-library-li-chao
depends_on: [T146]
adrs: []
tags: [task]
---

# T158 Biblioteca - Li Chao tree

## Goal

A biblioteca ganha a Li Chao tree: mínimo ou máximo de retas e segmentos num
ponto, para otimizar DP.

## Spec

- **AC-1** — **Verbete** `li-chao`, o último de `structures`, arquétipo
  `structure`, `origin: "dsa/li-chao.cpp"`. O `.cpp` é o do dono com a linha
  SPDX e define `LiChao` com `addLine`, `addSegment` e `query`.
  *Teste:* `src/lib/outputs.test.ts` — `structures hold the imported entries,
  the merge sort tree and Li Chao` (o teste da lista do grupo, renomeado e com
  uma linha a mais), `li chao template adds lines and segments`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - mínimo por padrão, máximo com `LiChao<T, true>`;
  - o `x` das consultas fica em `[lo, hi)`;
  - `|a x + b|` precisa caber em `T`;
  - `NONE` quando nenhuma reta cobre `x`;
  - `whenNot`: remover retas não é suportado.

  O exemplo é uma DP pequena otimizada com retas: o sapo nas pedras com
  `h = 1 2 3 4 5` e `C = 6` (custo `(h_i - h_j)² + C`), que imprime `20`.
  O visual é um diagrama `tree`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, cópia do teste do dono em
  `~/.config/nvim/tests/`, mudando só os `#include`. `npm run lib:oracle --
  structures` roda verde e grava as saídas e os digests.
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

- Convex hull trick com ponteiro e remoção de retas.

## Files owned

- `src/lib/entries/structures/li-chao.*`, `index.ts` e `outputs.ts` do grupo
- `src/lib/stress/structures/li-chao.cpp`
- `src/lib/outputs.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T158): specify library Li Chao tree`
- [x] tests — `test(T158): add failing tests for library Li Chao tree`
- [x] behaviour — `feat(T158): implement library Li Chao tree`
- [x] quality — `chore(T158): polish library Li Chao tree`
- [x] docs — `docs(T158): record library Li Chao tree log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, o teste passa (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no código: 0; o limite é 100.
- **2026-12-22.** `UNATTENDED CHOICE:` o exemplo de AC-2 é a DP do sapo nas pedras
  (saída `20`), e não o exemplo de consultas da lib de origem, porque o spec
  pede uma DP.
- **2026-12-22.** Passo 4 (modelos) pulado: não há tipos nem assinaturas novos,
  porque os tipos vêm da T144. A fase 1 (passos 1–3) está concluída; o próximo
  passo é o 5 (comportamento).
- **2026-12-22.** Passo 6 (qualidade): sem mudança de código. `npm run check` verde (413 arquivos, 7057 testes, 2 pulados), cobertura de `entries/structures/*.ts` em 100% e `tests/e2e/library.spec.ts` verde.
- **2026-12-22.** Concluída. `npm run lib:oracle -- structures` verde, guarda contra cópia sem exceção nova, sem ADR novo. Conferência manual pendente: abrir o verbete Li Chao tree na Biblioteca e ver o diagrama `tree` (rótulos longos).
