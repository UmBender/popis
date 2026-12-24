---
id: T166
title: Biblioteca - matemática, ampliação
status: review
branch: task/T166-library-math-2
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T166 Biblioteca - matemática, ampliação

## Goal

A biblioteca ganha 5 verbetes de matemática: base XOR, eliminação gaussiana,
logaritmo discreto, FFT e convolução XOR.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `ntt`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `xor-basis` | `math` | `XorBasis` de 64 bits sem sinal: `insert(x)` (devolve se aumentou), `contains(x)`, `maxXor(x = 0)`, `rank()` e `kth(k)` (k-ésimo menor valor gerado, a partir de 0) |
  | `gaussian-elimination` | `algorithm` | `solveLinear<T>(a, b)`: posto, uma solução (ou nenhuma) e uma base do núcleo; pivô de maior módulo em ponto flutuante e primeiro não nulo em tipo modular |
  | `discrete-log` | `algorithm` | `discreteLog(a, b, m)`: o menor `x ≥ 0` com `a^x ≡ b (mod m)`, ou −1, para qualquer `1 ≤ m < 2^31` |
  | `fft` | `algorithm` | `fftConv(a, b)`: convolução de `vector<double>`, com a FFT complexa iterativa |
  | `xor-convolution` | `algorithm` | `xorConv(a, b)`: `c[i ^ j] += a[i]·b[j]` em `long long`, com tamanho potência de 2 |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.

  Assinaturas fixadas:

  - `struct XorBasis` sobre `uint64_t`: `bool insert(x)`, `bool contains(x) const`,
    `uint64_t maxXor(uint64_t x = 0) const`, `int rank() const` e
    `uint64_t kth(uint64_t k) const`, com `0 ≤ k < 2^rank`.
  - `template <class T> struct LinearSolution` com `int rank`, `bool ok`
    (há solução), `vector<T> x` e `vector<vector<T>> basis`;
    `LinearSolution<T> solveLinear(vector<vector<T>> a, vector<T> b)`, com `a`
    de `n` linhas e `m` colunas (`n = 0` dá `m = 0`). Sem solução, `ok` é falso
    e `x` fica vazio; `rank` e `basis` continuam os de `a`.
  - `long long discreteLog(long long a, long long b, long long m)`: `a` e `b`
    são reduzidos módulo `m`.
  - `void fft(vector<complex<double>> &a, bool invert)` e
    `vector<double> fftConv(const vector<double> &a, const vector<double> &b)`:
    tamanho `n + m − 1`, ou vazio se uma entrada é vazia.
  - `vector<long long> xorConv(vector<long long> a, vector<long long> b)`: as
    duas do mesmo tamanho, potência de 2 (ou vazias).
  *Teste:* `src/lib/entries/math/math.test.ts` — `math holds the fourteen
  entries in page order` (a lista do grupo, renomeada e com 5 linhas a mais),
  `math templates bring the code they require`,
  `T166 AC-1 entry %s defines its template`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `xor-basis`: o conjunto gerado inclui o 0; máximo, pertinência e contagem `2^posto`;
  - `gaussian-elimination`: sistema sem solução e com infinitas; tolerância do `double`; para resposta exata módulo primo, use `modint`;
  - `discrete-log`: `m` composto, `b = 1` dá 0, `m = 1`; memória O(√m);
  - `fft`: erro de arredondamento e o limite seguro para inteiros; para resposta exata, use `ntt`;
  - `xor-convolution`: estouro antes da divisão por `n`; para soma de índices, use `ntt`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T166 AC-2 entry %s has a visual that fits 390 px` (todo verbete tem um
  visual; a largura só vale para diagramas).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `xor-basis`: contra todos os subconjuntos de até 10 valores;
  - `gaussian-elimination`: módulo 2 e 7 contra enumeração de todas as soluções; `double` pelo resíduo;
  - `discrete-log`: todos os `a`, `b` com `m` até 60, contra a potência direta;
  - `fft`: contra o produto ingênuo, com vetores vazios, de tamanho 1 e tamanhos diferentes;
  - `xor-convolution`: contra o laço duplo, com valores negativos.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `xor-basis`, `gaussian-elimination`, `discrete-log`, `fft`, `xor-convolution` entram em
  `src/lib/guard/pending/T166.ts` (ADR-T163-1), no commit de comportamento.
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

- `src/lib/entries/math/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `math.test.ts`
- `src/lib/stress/math/*`: os estresses novos
- `src/lib/guard/pending/T166.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T166): specify more library math`
- [x] tests — `test(T166): add failing tests for more library math`
- [x] behaviour — `feat(T166): implement more library math`
- [x] quality — `chore(T166): polish more library math`
- [x] docs — `docs(T166): record more library math log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-24.** Spec fechado no batch. UNATTENDED CHOICE: a forma de
  `LinearSolution` (`rank`, `ok`, `x`, `basis`) e as assinaturas do AC-1, que a
  nota não fixava. Sem passo de modelos. A AC-4 não ganha teste próprio sobre a
  lista pendente, porque a integração apaga `pending/T166.ts`.
- **2026-12-24.** Os 5 verbetes, com seus estresses, implementados e com os ids
  em `pending/T166.ts`. `npm run lib:oracle -- math` e `npm run check` verdes;
  cobertura de `src/lib/entries/math/*.ts` em 100%. Nenhum ADR novo. Nenhuma
  tela mudou; `tests/e2e/library.spec.ts` passa.
- **2026-12-24.** UNATTENDED CHOICE: `solveLinear` usa tolerância absoluta fixa
  de 1e-9 em ponto flutuante, dita no `io` e nas armadilhas do verbete.

### Manual checks

- `npm run lib:similarity` na integração (ADR-T163-1).
- Ler os textos e as tabelas dos 5 verbetes em Referência → Biblioteca.
