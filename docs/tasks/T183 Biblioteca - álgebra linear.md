---
id: T183
title: Biblioteca - álgebra linear
status: review
branch: task/T183-library-math-3
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T183 Biblioteca - álgebra linear

## Goal

A biblioteca ganha 5 verbetes: determinante, sistema binário, matriz inversa,
sistema tridiagonal e matrizes sobre semianéis.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `determinant` | `math` | `determinant(a)` sobre um corpo (`double` ou `ModInt` de módulo primo) e `determinantMod(a, m)` para qualquer módulo, com o algoritmo de Euclides nas linhas |
  | `solve-linear-binary` | `math` | `solveLinearBinary(a, b)` sobre GF(2) com `bitset`: posto, viabilidade, uma solução e a base do núcleo, em O(n · m² / 64) |
  | `matrix-inverse` | `math` | `matrixInverse(a)` sobre um corpo: a inversa em `optional`, vazio se singular, em O(n³) (Gauss-Jordan) |
  | `tridiagonal` | `math` | `tridiagonal(diag, sup, sub, b)`: resolve o sistema tridiagonal em O(n) |
  | `semiring-matrix` | `math` | `SemiringMatrix<T, add, mul, zero, one>`: produto e potência sobre um semianel, com min-plus, max-plus e booleano como exemplos |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas fixadas:

  ```cpp
  template <class T> T determinant(vector<vector<T>> a);
  long long determinantMod(vector<vector<long long>> a, long long m);  // m >= 1, resultado em [0, m)

  template <size_t M> struct BinarySolution {
      int rank;  bool ok;  bitset<M> x;  vector<bitset<M>> basis;
  };
  template <size_t M>
  BinarySolution<M> solveLinearBinary(vector<bitset<M>> a, vector<int> b, int m);  // m <= M variáveis

  template <class T> optional<vector<vector<T>>> matrixInverse(vector<vector<T>> a);

  template <class T>  // sup[i] = A[i][i+1], sub[i] = A[i+1][i], n − 1 valores cada
  vector<T> tridiagonal(vector<T> diag, const vector<T> &sup, const vector<T> &sub, vector<T> b);

  template <class T, T (*add)(T, T), T (*mul)(T, T), T zero, T one>
  struct SemiringMatrix;  // (rows, cols) cheia de zero, [i][j], *, pow(e >= 0), identity(k)
  ```
  *Teste:* `src/lib/entries/math/math.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T183 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `determinant`: troca de linha muda o sinal; módulo composto não tem inverso; matriz 0 × 0 dá 1;
    para resolver o sistema, use `gaussian-elimination`;
  - `solve-linear-binary`: XOR como soma; luzes e interruptores; o número de soluções é 2^(m −
    posto); para outros corpos, use `gaussian-elimination`;
  - `matrix-inverse`: pivô parcial em `double`; matriz mal condicionada; para um sistema só, use
    `gaussian-elimination`;
  - `tridiagonal`: ordem dos vetores e tamanhos `n − 1`; exige diagonal dominante para não trocar
    linhas; passeio aleatório como exemplo;
  - `semiring-matrix`: caminho mais curto com exatamente `k` arestas; o zero de min-plus é infinito
    e não pode estourar; com anel comum, use `matrix`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T183 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T183 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `determinant`: contra a soma das permutações em até 7 × 7, com módulos primos, compostos e 1;
  - `solve-linear-binary`: contra todas as atribuições em até 12 variáveis, com `n` maior e menor
    que `m`;
  - `matrix-inverse`: confere que o produto dá a identidade dos dois lados, e singulares contra o
    determinante;
  - `tridiagonal`: contra `gaussian-elimination`, com diagonal dominante e `n` de 1 a 50;
  - `semiring-matrix`: contra a DP por número de arestas (min-plus) e a alcançabilidade em `k`
    passos (booleano).

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T183.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`determinant` e `matrix-inverse` valem para `ModInt`, usado no exemplo sem
embutir, como em `matrix`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/math/index.ts`,
`src/lib/entries/math/outputs.ts` e `src/lib/entries/math/math.test.ts` com as
outras da fila `math` de [[Cobertura da biblioteca - KACTL e notebook]]. No
batch, ela é a primeira da sua fila e parte de `main`. Não é dependência de
código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/math/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/math/math.test.ts`: os testes do grupo
- `src/lib/stress/math/*`: os estresses novos
- `src/lib/guard/pending/T183.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T183): specify library math 3`
- [x] tests — `test(T183): add failing tests for library math 3`
- [x] behaviour — `feat(T183): implement library math 3`
- [x] quality — `chore(T183): polish library math 3`
- [x] docs — `docs(T183): record library math 3 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Fase 1 concluída (spec e testes vermelhos). Sem passo de modelos: os tipos vêm da T144. Falta: comportamento, qualidade e docs.
- **2026-12-24.** Comportamento: os 5 verbetes, os 5 estresses e `guard/pending/T183.ts`; `npm run lib:oracle -- math` verde e digests gravados. `npm run check` verde (7213 testes, 2 pulados que a task não tocou).
- **2026-12-24.** Qualidade: o `verify` do `tridiagonal` saiu, porque apontava para uma página de enciclopédia e o campo é para problema de juiz. Cobertura dirigida dos verbetes sem erro. Sem E2E: nenhuma tela mudou.
- **2026-12-24.** UNATTENDED CHOICE: em `double`, `matrixInverse` trata pivô até `1e-9` como zero (como `gaussian-elimination`); `determinant` usa pivô parcial e só o zero exato, para não zerar determinantes pequenos legítimos.
- **2026-12-24.** Verificações manuais: abrir os links `verify` (não há rede na sessão), em especial `matrix_rank_mod_2`, que cobre o posto e não o sistema inteiro; olhar os 5 verbetes na tela, em 390 px. A similaridade fica para a integração.
