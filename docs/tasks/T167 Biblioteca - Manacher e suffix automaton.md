---
id: T167
title: Biblioteca - Manacher e suffix automaton
status: review
branch: task/T167-library-strings-2
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T167 Biblioteca - Manacher e suffix automaton

## Goal

A biblioteca ganha 2 verbetes de strings: Manacher e suffix automaton.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `suffix-array`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `manacher` | `algorithm` | `Manacher(s)`: raios dos palíndromos ímpares e pares, `isPalindrome(l, r)` e `longest()` (o intervalo do primeiro palíndromo mais longo) |
  | `suffix-automaton` | `structure` | `SuffixAutomaton(s)`, letras minúsculas: `contains(t)`, `occurrences(t)` e `distinctSubstrings()` em `long long` |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. `s` e `t` são `string`.

  - `manacher`: `odd` e `even` têm tamanho `n`. `odd[i] ≥ 1` é o maior `k`
    com `[i − k + 1, i + k)` palíndromo; `even[i] ≥ 0` é o maior `k` com
    `[i − k, i + k)` palíndromo (centro entre `i − 1` e `i`, então
    `even[0] = 0`). `isPalindrome(l, r)` vale para `0 ≤ l ≤ r ≤ n`;
    `longest()` devolve `pair<int, int>` `{l, r}`, e `{0, 0}` no texto vazio.
  - `suffix-automaton`: `contains` devolve `bool` e `occurrences`, `int`. O
    padrão vazio está contido e ocorre `n + 1` vezes, como no `kmp`.
    `distinctSubstrings()` conta só as substrings não vazias.

  *Teste:* `src/lib/entries/strings/strings.test.ts` — `strings holds the
  eight entries in page order` (a lista do grupo, renomeada e com 2 linhas a
  mais), `strings templates define their operations` e
  `T167 AC-1 entry %s defines its template`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `manacher`: a convenção dos raios, com um exemplo; intervalo vazio é palíndromo; com atualizações, use `string-hashing`;
  - `suffix-automaton`: até `2n − 1` estados; ocorrências sobrepostas contam; para um só padrão, use `kmp`; para vários padrões fixos, use `aho-corasick`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/strings/strings.test.ts` —
  `T167 AC-2 entry %s has a visual that fits 390 px` (só para diagramas).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/strings/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `manacher`: todos os intervalos de palavras curtas de alfabeto 2 e 3, contra a definição;
  - `suffix-automaton`: todas as substrings e padrões ausentes, contra busca direta; palavra vazia e de uma letra.

  `npm run lib:oracle -- strings` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `manacher`, `suffix-automaton` entram em
  `src/lib/guard/pending/T167.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.

## Files owned

- `src/lib/entries/strings/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `strings.test.ts`
- `src/lib/stress/strings/*`: os estresses novos
- `src/lib/guard/pending/T167.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T167): specify more library strings`
- [x] tests — `test(T167): add failing tests for more library strings`
- [x] behaviour — `feat(T167): implement more library strings`
- [x] quality — `chore(T167): polish more library strings`
- [x] docs — `docs(T167): record more library strings log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-23.** `UNATTENDED CHOICE:` convenção dos raios como na AC-1
  (`odd` conta o centro; `even[i]` é o centro entre `i − 1` e `i`).
- **2026-12-23.** `UNATTENDED CHOICE:` `occurrences("") = n + 1` e
  `contains("") = true`, a mesma convenção do `kmp`.
- **2026-12-23.** Sem passo de modelos (passo 4): os tipos vêm da T144, e o
  template é C++. A fase 1 termina no commit dos testes.
- **2026-12-24.** Comportamento: `manacher` e `suffix-automaton` escritos do
  zero, estresses `passed` em `npm run lib:oracle -- strings`, os dois ids em
  `src/lib/guard/pending/T167.ts`. A similaridade não foi medida (AC-4).
- **2026-12-24.** Qualidade: só tipar o arquivo de pendentes com
  `PendingFile`. `npm run check` verde (7087 testes, 2 pulados que já eram da
  base); cobertura dos `.ts` de `entries/strings` e de `pending/` em 100%.
  Sem E2E: nenhuma tela mudou.
- **2026-12-24.** Conferir à mão, na integração: a similaridade dos dois
  verbetes (`npm run lib:similarity`) e a página deles em 390 px (a tabela de
  raios de `abaab` e a árvore de links de `abb`).
