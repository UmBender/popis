---
id: T161
title: Biblioteca - Aho-Corasick
status: review
branch: task/T161-library-aho-corasick
depends_on: [T149]
adrs: []
tags: [task]
---

# T161 Biblioteca - Aho-Corasick

## Goal

A biblioteca ganha o autômato de Aho-Corasick: muitos padrões procurados num
texto de uma vez.

## Spec

- **AC-1** — **Verbete** `aho-corasick`, o último de `strings`, arquétipo
  `structure`, `origin: "strings/aho-corasick.cpp"`. O `.cpp` é o do dono com a
  linha SPDX e define `AhoCorasick` com `add`, `build`, `next` e `count`.
  *Teste:* `src/lib/entries/strings/strings.test.ts` — `strings holds the five
  entries in page order` (o teste da lista do grupo, renomeado e com uma linha a
  mais), `strings templates define their operations`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - `build` vem depois do último `add` e antes de `next` e `count`;
  - padrão vazio não é aceito, e as letras ficam em `[Base, Base + A)`;
  - `out` conta padrões repetidos;
  - memória O(soma dos tamanhos × alfabeto);
  - `whenNot`: com um padrão só, use KMP; só para prefixos, use trie.

  O exemplo inclui padrões que se sobrepõem. O visual é um diagrama `tree`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/strings/<id>.cpp`, cópia do teste do dono em
  `~/.config/nvim/tests/`, mudando só os `#include`. `npm run lib:oracle --
  strings` roda verde e grava as saídas e os digests.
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

- DP sobre o autômato e remoção de padrões.

## Files owned

- `src/lib/entries/strings/aho-corasick.*`, `index.ts`, `outputs.ts` e
  `strings.test.ts` do grupo
- `src/lib/stress/strings/aho-corasick.cpp`

## Subtasks (one commit each)

- [x] spec — `docs(T161): specify library Aho-Corasick`
- [x] tests — `test(T161): add failing tests for library Aho-Corasick`
- [x] behaviour — `feat(T161): implement library Aho-Corasick`
- [x] quality — `chore(T161): polish library Aho-Corasick`
- [x] docs — `docs(T161): record library Aho-Corasick log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, o teste passa (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no código: 58; o limite é 100.
- **2026-12-23.** Spec: ACs da nota já nomeiam os testes; sem decisão nova de
  arquitetura. Passo de modelos pulado: os tipos vêm da T144.
- **2026-12-23.** Comportamento: `.cpp` do dono com a linha SPDX, teste de
  estresse copiado sem mudanças, `lib:oracle -- strings` verde. A guarda
  contra cópia passou sem exceção nova.
- **2026-12-23.** Qualidade: nada a refatorar, então não há commit `chore`.
  `npm run check` verde (413 arquivos, 7056 testes, 2 pulados), cobertura dos
  `.ts` de `entries/strings` em 100% e `tests/e2e/library.spec.ts` verde.
- **Conferência manual:** ver o diagrama do autômato na página da biblioteca
  (legibilidade das notas dos nós).
