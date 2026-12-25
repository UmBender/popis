---
id: T185
title: Biblioteca - frações, crivo segmentado e permutações
status: review
branch: task/T185-library-math-5
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T185 Biblioteca - frações, crivo segmentado e permutações

## Goal

A biblioteca ganha 5 verbetes: frações contínuas, busca binária em frações,
redução rápida de módulo, crivo segmentado e índice de permutação.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `continued-fractions` | `math` | `bestApproximation(x, n)`: a fração mais próxima de `x ≥ 0` com numerador e denominador até `n` |
  | `fraction-binary-search` | `math` | `fractionBinarySearch(pred, n)`: a menor fração `p/q` em `[0, 1]` com `q ≤ n` que cumpre um predicado monótono, em O(log² n) avaliações |
  | `fast-mod` | `math` | `FastMod(m)`: `reduce(a)` para `a < 2^64` com `m` conhecido só em execução (Barrett) |
  | `segmented-sieve` | `math` | `segmentedSieve(lo, hi)`: os primos em `[lo, hi)`, com `hi` até 1e12, e `primesUpTo(n)` em blocos do tamanho do cache, com `n` até 1e9 |
  | `permutation-index` | `math` | `permutationIndex(p)`: a posição lexicográfica, em `long long`, de uma permutação de `n ≤ 20` elementos, e `permutationAt(n, k)`, a inversa |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.

  Assinaturas (`lo`, `hi` e `n` em `long long` onde passam de 32 bits):

  - `pair<long long, long long> bestApproximation(long double x, long long n)`:
    o par `(p, q)`, com `n ≥ 1`;
  - `template <class F> pair<long long, long long> fractionBinarySearch(F pred, long long n)`:
    `pred(p, q)` é falso antes do limiar e verdadeiro dele em diante; se nem
    `1/1` cumpre, devolve `(1, 0)`; `1 ≤ n ≤ 1e18`;
  - `struct FastMod` com `FastMod(unsigned long long m)` (`m ≥ 1`) e
    `unsigned long long reduce(unsigned long long a) const`;
  - `vector<long long> segmentedSieve(long long lo, long long hi)`, com
    `0 ≤ lo`, e `vector<int> primesUpTo(int n)`, os primos `≤ n`;
  - `long long permutationIndex(const vector<int>& p)`, com `p` permutação de
    `0..n-1`, e `vector<int> permutationAt(int n, long long k)`, com `0 ≤ k < n!`.

  *Teste:* `src/lib/entries/math/math.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T185 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `continued-fractions`: convergentes e semiconvergentes; precisão do `long double`; para
    predicado exato, use `fraction-binary-search`;
  - `fraction-binary-search`: árvore de Stern-Brocot; saltos exponenciais; exato, sem `double`; em
    inteiros, use `binary-search`;
  - `fast-mod`: módulo constante o compilador já resolve; o ganho só aparece com muitas reduções;
    resultado sempre em `[0, m)`;
  - `segmented-sieve`: memória O(√hi + bloco); início em 0 e 1; para fatorar cada número, use
    `sieve`;
  - `permutation-index`: base fatorial; estado compacto em BFS; para `n` maior, módulo primo com
    `fenwick-tree`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T185 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T185 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `continued-fractions`: contra todos os denominadores até 200, com racionais e irracionais;
  - `fraction-binary-search`: contra a lista ordenada de todas as frações até `n = 60`;
  - `fast-mod`: contra `%`, com `m = 1`, `m` perto de 2^32 e `a` perto de 2^64;
  - `segmented-sieve`: contra `isPrime` em faixas pequenas, em volta de quadrados de primos e perto
    de 1e12;
  - `permutation-index`: contra `next_permutation` até 7 elementos, nos dois sentidos, e ida e volta
    até 20.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T185.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

O estresse do crivo segmentado testa faixas curtas; o caso de 1e9 fica fora,
pelo tempo.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, esta task parte de `after:T184`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T185.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T185): specify library math 5`
- [x] tests — `test(T185): add failing tests for library math 5`
- [x] behaviour — `feat(T185): implement library math 5`
- [x] quality — `chore(T185): polish library math 5`
- [x] docs — `docs(T185): record library math 5 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Sem passo de modelos: os tipos vêm da T144. Os testes de
  `math.test.ts` falham porque os 5 verbetes ainda não existem.
- **2026-12-24.** `UNATTENDED CHOICE:` `fractionBinarySearch` devolve `(1, 0)`
  quando nem `1/1` cumpre o predicado; `bestApproximation` não promete qual
  fração sai num empate de distância; `primesUpTo(n)` inclui `n`.
- **2026-12-24.** Os 5 verbetes, os estresses, as saídas gravadas e
  `guard/pending/T185.ts` entraram em um só commit de comportamento.
  `fractionBinarySearch` faz O(log n) avaliações, dentro do O(log² n) do
  AC-1, e o verbete diz isso. `npm run check` verde (416 arquivos, 7273
  testes, 2 pulados que já existiam); cobertura de
  `src/lib/entries/math/*.ts` em 100%. Nenhuma tela mudou, então não rodou
  E2E. Nenhum ADR novo.
- **2026-12-24.** Verificação manual: ver os 5 verbetes na página da
  biblioteca a 390 px (tabelas de passos) e rodar `npm run lib:similarity` na
  integração.
