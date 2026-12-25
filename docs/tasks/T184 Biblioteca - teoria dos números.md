---
id: T184
title: Biblioteca - teoria dos números
status: review
branch: task/T184-library-math-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T184 Biblioteca - teoria dos números

## Goal

A biblioteca ganha 5 verbetes: função φ, soma de floor, mínimo de progressão
modular, raiz quadrada modular e somas de φ e μ.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `math`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `euler-phi` | `math` | `eulerPhi(n)` por fatoração em O(√n), `phiTable(n)` e `mobiusTable(n)` por crivo em O(n) |
  | `floor-sum` | `math` | `floorSum(n, m, a, b)`: soma de `⌊(a·i + b) / m⌋` para `i` em `[0, n)`, com `a` e `b` de qualquer sinal, e `modSum(n, m, a, b)`, a soma de `(a·i + b) mod m` |
  | `min-mod-linear` | `math` | `minModLinear(n, m, a, b)`: o menor `(a·i + b) mod m` com `i` em `[0, n)` e o primeiro `i` que o atinge, em O(log m) |
  | `mod-sqrt` | `math` | `modSqrt(a, p)`: a menor raiz de `x² ≡ a (mod p)`, `-1` se não há, para `p` primo até 2e9 (Tonelli-Shanks) |
  | `totient-mobius-sums` | `math` | `TotientMobiusSums(b)`: `phi(n)` e `mobius(n)`, as somas de 1 a `n`, em O(n^(2/3)) e com `n` até 1e11 |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  Assinaturas:

  ```cpp
  long long eulerPhi(long long n);               // n >= 1
  vector<int> phiTable(int n);                   // índices 0..n, phi[0] = 0
  vector<int> mobiusTable(int n);                // índices 0..n, mu[0] = 0
  long long floorSum(long long n, long long m, long long a, long long b);  // m >= 1
  long long modSum(long long n, long long m, long long a, long long b);    // m >= 1
  // {valor mínimo, primeiro i}; n >= 1, m >= 1, a e b de qualquer sinal
  pair<long long, long long> minModLinear(long long n, long long m, long long a, long long b);
  long long modSqrt(long long a, long long p);   // p primo, a de qualquer sinal
  struct TotientMobiusSums {                     // embute o `.cpp` de euler-phi
      explicit TotientMobiusSums(int b);         // b = limite do crivo
      __int128 phi(long long n);                 // phi(0) = 0
      long long mobius(long long n);             // mobius(0) = 0
  };
  ```

  *Teste:* `src/lib/entries/math/math.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T184 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `euler-phi`: teorema de Euler com expoente enorme e base não coprima; φ(1) = 1; μ é 0 com fator
    quadrado;
  - `floor-sum`: conta pontos inteiros sob uma reta; estouro no meio da conta; O(log m);
  - `min-mod-linear`: primeiro `i` com resto numa faixa; não é monótono, então busca binária direta
    não serve; `m = 1`;
  - `mod-sqrt`: critério de Euler; a outra raiz é `p − x`; `p = 2`; `a = 0`; módulo composto precisa
    de fatoração;
  - `totient-mobius-sums`: agrupar quocientes; escolha do limite do crivo; pares coprimos até `n`; a
    soma de φ passa de `long long` perto de 5e9 e sai em `__int128`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/math/math.test.ts` —
  `T184 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T184 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/math/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `euler-phi`: contra a contagem de coprimos e a definição de μ, até 3000;
  - `floor-sum`: contra o laço direto, com `a` e `b` negativos, `n = 0` e valores perto do limite
    por `__int128`;
  - `min-mod-linear`: contra o laço direto, com `a = 0`, `n = 1` e `m` primo e composto;
  - `mod-sqrt`: contra todos os resíduos de todos os primos até 1000 e primos grandes com `p − 1`
    muito par;
  - `totient-mobius-sums`: contra as somas acumuladas de um crivo até 1e6, com limites do crivo
    interno pequenos e grandes.

  `npm run lib:oracle -- math` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T184.ts` (ADR-T163-1), no commit de comportamento.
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
batch, esta task parte de `after:T183`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T184.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T184): specify library math 4`
- [x] tests — `test(T184): add failing tests for library math 4`
- [x] behaviour — `feat(T184): implement library math 4`
- [x] quality — `chore(T184): polish library math 4`
- [x] docs — `docs(T184): record library math 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Testes commitados vermelhos (36 falhas em `math.test.ts`,
  todas por verbete ausente). Sem passo de modelos: os tipos vêm da T144; o
  próximo é o comportamento.
- **2026-12-24.** Comportamento: os 5 verbetes com estresse próprio, ids em
  `guard/pending/T184.ts` e `npm run lib:oracle -- math` verde.
- **2026-12-24.** Qualidade: nada a refatorar e nenhum `todo`. `npm run check`
  verde (416 arquivos; 7245 testes passam, 2 pulados); cobertura de
  `src/lib/entries/math/` em 100%. Sem E2E: nenhuma tela mudou.
- **2026-12-24.** Docs: task em `review`, sem ADR novo. Escolha de
  `totient-mobius-sums`: o template embute o `euler-phi` inteiro. Conferência
  manual do dono: ver os 5 verbetes novos na tela da biblioteca; a
  similaridade fica para a integração (`npm run lib:similarity`).
