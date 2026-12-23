---
id: T162
title: Biblioteca - suffix array e LCP
status: review
branch: task/T162-library-suffix-array
depends_on: [T161]
adrs: []
tags: [task]
---

# T162 Biblioteca - suffix array e LCP

## Goal

A biblioteca ganha o suffix array com o vetor LCP, num verbete só.

## Decisão do dono

O template com o LCP tem **143** n-gramas em comum com as fontes, e o limite é
100. Só o suffix array tem 107. Os trechos são 3: a ordenação inicial (67
tokens), a troca de classes (54) e o laço do Kasai (43).

- **A. Liberar (recomendada):** exceção `suffix-array` em `allowed.ts`, como
  `z-function`. O código é do dono, e os trechos são a forma comum do algoritmo.
- **B. Reescrever no popis:** `origin: "popis"`, o que muda o AC-1. A sessão
  escreve outra construção, sem partir do código atual.

Escolha: **A**, em 2026-12-22. A exceção entra em `allowed.ts` no commit de
comportamento, junto com o verbete: a guarda reprova exceção sem verbete.

## Spec

- **AC-1** — **Verbete** `suffix-array`, o último de `strings`, arquétipo
  `algorithm`, `origin: "strings/suffix-array.cpp"`. O `code` junta
  `suffixArray` e, depois, `lcpArray` (`strings/lcp.cpp`), com uma só linha SPDX.
  *Teste:* `src/lib/entries/strings/strings.test.ts` — `strings holds the six
  entries in page order` (o teste da lista do grupo, renomeado e com uma linha a
  mais), `strings templates define their operations`, `suffix array template
  carries the LCP array after it`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - `lcp[i]` compara `sa[i - 1]` com `sa[i]`, e `lcp[0]` é 0;
  - contagem de substrings distintas: `n(n + 1)/2` menos a soma do `lcp`, em
    `long long`;
  - LCP de dois sufixos quaisquer: mínimo do trecho, com a sparse table;
  - `whenNot`: para procurar um padrão, use KMP ou função Z; para comparar
    trechos, use hashing.

  O visual é um bloco `steps` com os sufixos de uma palavra curta em ordem.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/strings/<id>.cpp`, com os testes do dono de
  `suffix-array` e de `lcp` (`~/.config/nvim/tests/strings/`) num arquivo só. `npm run lib:oracle --
  strings` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Guarda contra cópia:** passa com a exceção `suffix-array` em
  `allowed.ts`, liberada pelo dono (*Decisão do dono*).
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

Outra reprovação da guarda, fora a já medida, para a task em `blocked-owner`.

## Out of scope

- Suffix automaton e suffix tree.
- Construção em O(n).

## Files owned

- `src/lib/entries/strings/suffix-array*`, `index.ts`, `outputs.ts` e
  `strings.test.ts` do grupo
- `src/lib/stress/strings/suffix-array.cpp`: os testes de `suffix-array` e de
  `lcp` do dono, juntos
- `src/lib/guard/allowed.ts`: só a exceção `suffix-array`

## Subtasks (one commit each)

- [x] spec — `docs(T162): specify library suffix array`
- [x] tests — `test(T162): add failing tests for library suffix array`
- [x] behaviour — `feat(T162): implement library suffix array`
- [x] quality — `chore(T162): polish library suffix array`
- [x] docs — `docs(T162): record library suffix array log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, os testes dos 2 arquivos passam (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no código junto: 143; o
  limite é 100.
- **2026-12-22.** O dono liberou o `suffix-array` na guarda (opção A).
- **2026-12-23.** Spec: branch a partir de `task/T161-library-aho-corasick`
  (plano do batch: `after:T161`), com a T161 em `review`. Sem passo de modelos.
  Os critérios e os testes da nota foram mantidos.
- **2026-12-23.** Verbete, exemplo, estresse (os testes de `suffix-array` e de
  `lcp` num arquivo só) e exceção na guarda. `npm run lib:oracle -- strings`
  verde. `npm run check` verde no commit de comportamento (413 arquivos, 7057
  testes, 2 pulados, e o build).
- **2026-12-23.** Qualidade: só a redação de uma armadilha; `src/lib` (145
  testes) e Prettier verdes depois dela. Sem E2E: nenhuma tela mudou, só entrou
  um verbete. Sem código executável novo em TypeScript, a cobertura não muda.
