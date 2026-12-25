---
id: T188
title: Biblioteca - transformadas de subconjuntos e divisores
status: review
branch: task/T188-library-math-8
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T188 Biblioteca - transformadas de subconjuntos e divisores

## Goal

A biblioteca ganha 3 verbetes: soma sobre subconjuntos, soma sobre divisores e
convolução de subconjuntos.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `subset-zeta` | `math` | `subsetSum(a, inverse)` e `supersetSum(a, inverse)` no lugar, em O(B · 2^B), e `orConv(a, b)` e `andConv(a, b)` |
  | `divisor-zeta` | `math` | `divisorSum(a, inverse)` e `multipleSum(a, inverse)` em `[1, n]`, em O(n log log n), e `gcdConv(a, b)` e `lcmConv(a, b)` |
  | `subset-convolution` | `math` | `subsetConvolution(a, b)`: `c[s]` é a soma de `a[t]·b[s \ t]` para `t ⊆ s`, em O(B² · 2^B) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  As assinaturas exatas:

  ```cpp
  // subset-zeta: vetores de tamanho potência de 2 (ou vazios)
  void subsetSum(vector<long long>& a, bool inverse = false)
  void supersetSum(vector<long long>& a, bool inverse = false)
  vector<long long> orConv(vector<long long> a, vector<long long> b)
  vector<long long> andConv(vector<long long> a, vector<long long> b)

  // divisor-zeta: vetores de tamanho n + 1; o índice 0 é ignorado
  void divisorSum(vector<long long>& a, bool inverse = false)   // a[m] soma a[d], d | m
  void multipleSum(vector<long long>& a, bool inverse = false)  // a[d] soma a[m], d | m
  vector<long long> gcdConv(vector<long long> a, vector<long long> b)
  vector<long long> lcmConv(vector<long long> a, vector<long long> b)

  // subset-convolution: T é long long ou um inteiro modular
  template <class T>
  vector<T> subsetConvolution(const vector<T>& a, const vector<T>& b)
  ```

  Os dois vetores de uma convolução têm o mesmo tamanho. Nas de `divisor-zeta`
  o índice 0 do resultado vale 0.
  *Teste:* `src/lib/entries/math/math.test.ts` — a lista do grupo, renomeada
  e com 3 linhas a mais, e `T188 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `subset-zeta`: DP sobre dígitos (SOS); zeta e Möbius; tamanho potência de 2; para XOR, use
    `xor-convolution`;
  - `divisor-zeta`: o índice 0 é ignorado; contar pares com mdc dado; na `lcmConv`, o que passa de
    `n` se perde;
  - `subset-convolution`: o truque da camada por popcount; memória B · 2^B; se os conjuntos podem se
    cruzar, use `subset-zeta`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T188 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T188 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `subset-zeta`: contra a soma direta de todos os subconjuntos até B = 8 e a ida e volta;
  - `divisor-zeta`: contra os laços de divisores e as convoluções diretas até n = 200;
  - `subset-convolution`: contra a enumeração 3^B até B = 8, com módulo e `long long`.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T188.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, esta task parte de `after:T187`, a anterior da mesma fila (se ela for
cortada, da que vier antes). Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/math/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/math/math.test.ts`: os testes do grupo
- `src/lib/stress/math/*`: os estresses novos
- `src/lib/guard/pending/T188.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T188): specify library math 8`
- [x] tests — `test(T188): add failing tests for library math 8`
- [x] behaviour — `feat(T188): implement library math 8`
- [x] quality — `chore(T188): polish library math 8`
- [x] docs — `docs(T188): record library math 8 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** UNATTENDED CHOICE: `subsetConvolution` é um template sobre o
  tipo do elemento, e não uma função com parâmetro de módulo. O contrato pede
  só `subsetConvolution(a, b)`, e assim o mesmo código serve para `long long`
  e para um inteiro modular como o `ModInt`.
- **2026-12-25.** UNATTENDED CHOICE: `inverse` vale `false` por padrão.
- **2026-12-25.** Sem commit de modelos: os tipos vêm da T144. Falta: os três
  verbetes (`subset-zeta`, `divisor-zeta`, `subset-convolution`), qualidade e
  docs.
- **2026-12-25.** Os três verbetes entraram num só commit de comportamento.
  Estresses com ASan/UBSan e `npm run lib:oracle -- math` verdes; `npm run
  check` verde no commit de comportamento (7339 testes, 2 pulados). O passo de
  qualidade só simplificou o laço do crivo em `divisor-zeta`, com o oráculo
  rodado de novo e os testes da biblioteca verdes. Cobertura de 100% em
  `src/lib/entries/math/`. Nenhuma tela mudou, então sem E2E. Os três ids
  estão em `src/lib/guard/pending/T188.ts`; a similaridade fica para a
  integração. Os diagramas são tabelas de passos, sem largura a medir.
- **2026-12-25.** Verificação manual pendente: abrir os três verbetes na
  biblioteca em 390 px e conferir as tabelas e o texto.
