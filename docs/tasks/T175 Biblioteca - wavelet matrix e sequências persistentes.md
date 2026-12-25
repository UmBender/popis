---
id: T175
title: Biblioteca - wavelet matrix e sequências persistentes
status: review
branch: task/T175-library-structures-6
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T175 Biblioteca - wavelet matrix e sequências persistentes

## Goal

A biblioteca ganha 4 verbetes: wavelet matrix, wavelet matrix com retângulos,
sequência persistente e envoltória estática de retas.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `structures`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `wavelet-matrix` | `structure` | `WaveletMatrix(a)`, valores não negativos: em `[l, r)`, `kth(l, r, k)`, `countLess(l, r, x)`, `countEqual(l, r, x)`, `prev(l, r, x)`, o maior valor menor que `x`, e `next(l, r, x)`, o menor valor maior ou igual a `x` (`-1` se não há) |
  | `wavelet-rectangle` | `structure` | `WaveletRectangle(xs, w)`: soma dos pesos `w[i]` com `i` em `[l, r)` e valor em `[lo, hi)`, com `add(i, v)` que muda o peso; O(log C · log n) |
  | `persistent-treap` | `structure` | `PersistentTreap<T>`: cada versão é uma raiz inteira, 0 é a vazia; `build(a)`, `split(t, k)`, `merge(a, b)`, `get(t, i)`, `size(t)` e `values(t)`; nenhuma operação muda as versões antigas |
  | `static-cht` | `structure` | `StaticCht(retas)`: máximo de `k·x + m` em `long long`; `query(x)` em O(log n) e `pieces()`, com a reta ótima e o `x` inteiro em que cada trecho começa |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas em C++:

  ```cpp
  struct WaveletMatrix {
      explicit WaveletMatrix(const vector<long long> &a);   // a[i] >= 0
      long long kth(int l, int r, int k) const;             // 0 <= k < r - l
      int countLess(int l, int r, long long x) const;
      int countEqual(int l, int r, long long x) const;
      long long prev(int l, int r, long long x) const;      // maior < x, ou -1
      long long next(int l, int r, long long x) const;      // menor >= x, ou -1
  };

  struct WaveletRectangle {
      WaveletRectangle(const vector<long long> &xs, const vector<long long> &w);
      void add(int i, long long v);                         // w[i] += v
      long long sum(int l, int r, long long lo, long long hi) const;
  };

  template <class T> struct PersistentTreap {
      int build(const vector<T> &a);
      pair<int, int> split(int t, int k);                   // k primeiros, resto
      int merge(int a, int b);
      T get(int t, int i) const;
      int size(int t) const;
      vector<T> values(int t) const;
  };

  struct StaticCht {
      struct Piece {
          long long from, k, m;                             // reta k·x + m a partir de from
      };
      explicit StaticCht(vector<pair<long long, long long>> lines);   // (k, m)
      long long query(long long x) const;                   // exige ao menos uma reta
      const vector<Piece> &pieces() const;                  // x crescente
  };
  ```

  Em `pieces()`, o primeiro trecho começa em `LLONG_MIN` e cada trecho vai até
  o `from` do seguinte; sem retas, a lista é vazia.
  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T175 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `wavelet-matrix`: O(log C) por consulta contra O(log² n) da `merge-sort-tree`; comprima valores
    negativos; vetor estático;
  - `wavelet-rectangle`: uma BIT por nível da wavelet matrix; os valores ficam fixos, só os pesos
    mudam; sem peso, use `wavelet-matrix`;
  - `persistent-treap`: copiar e colar trechos, inclusive da própria sequência; por que a escolha é
    por tamanho e não por prioridade guardada; memória O(log n) por operação; sem versões, use
    `treap`;
  - `static-cht`: retas todas conhecidas antes; inclinações iguais; divisão com piso para negativos;
    para inserir durante as consultas, use `line-container`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T175 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T175 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `wavelet-matrix`: contra o intervalo ordenado, com repetidos, `n = 1`, valor 0 e valores perto
    de 2^62;
  - `wavelet-rectangle`: contra a varredura do vetor, com pesos negativos e intervalos vazios;
  - `persistent-treap`: contra um `vector` de `vector`, relendo versões antigas ao acaso e juntando
    uma versão com ela mesma;
  - `static-cht`: contra todas as retas, com inclinações iguais, `x` negativo e valores perto de
    1e18.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T175.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`wavelet-rectangle` embute `wavelet-matrix` se precisar dele.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/structures/index.ts`,
`src/lib/entries/structures/outputs.ts` e `src/lib/outputs.test.ts` com as
outras da fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]].
No batch, esta task parte de `after:T174`, a anterior da mesma fila (se ela for
cortada, da que vier antes). Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/structures/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/outputs.test.ts`: os testes do grupo
- `src/lib/stress/structures/*`: os estresses novos
- `src/lib/guard/pending/T175.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T175): specify library structures 6`
- [x] tests — `test(T175): add failing tests for library structures 6`
- [x] behaviour — `feat(T175): implement library structures 6`
- [x] quality — `chore(T175): polish library structures 6`
- [x] docs — `docs(T175): record library structures 6 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** Spec e testes (23 vermelhos, por falta dos verbetes). Sem
  passo de modelos: os tipos vêm da T144 e não há assinatura TypeScript nova.
  Falta: um commit de comportamento por verbete (`wavelet-matrix`,
  `wavelet-rectangle`, `persistent-treap`, `static-cht`), qualidade e docs.
- **2026-12-25.** Comportamento: um commit por verbete, na ordem da tabela, cada
  um com `npm run lib:oracle -- structures` verde. Os 4 ids estão em
  `src/lib/guard/pending/T175.ts`; a similaridade não foi medida (é do dono, na
  integração). No commit do `static-cht`, o diagrama da `wavelet-matrix` foi
  reduzido (tinha 488 px).
- **2026-12-25.** Qualidade: `npm run check` verde (7938 testes, 2 pulados);
  cobertura de 100% nos arquivos TypeScript novos. Sem E2E: nenhuma tela mudou.
- **2026-12-25.** UNATTENDED CHOICE: `static-cht` ficou sem `verify`: o
  problema do Library Checker (`line_add_get_min`) insere retas entre as
  consultas, e a estrutura é estática. Os outros três têm link, nenhum
  submetido.
- **Conferir à mão:** os diagramas dos 4 verbetes na tela; submeter os links de
  `verify`.
