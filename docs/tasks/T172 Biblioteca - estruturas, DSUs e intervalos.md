---
id: T172
title: Biblioteca - estruturas, DSUs e intervalos
status: review
branch: task/T172-library-structures-3
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T172 Biblioteca - estruturas, DSUs e intervalos

## Goal

A biblioteca ganha 5 verbetes: DSU com potencial, DSU de intervalos paralelos,
conjunto de intervalos, mapa de intervalos e deque de monoide.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `structures`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `dsu-potential` | `structure` | `PotentialDsu<XOR = false>(n)`: `unite(u, v, w)` impõe `a[v] − a[u] = w` e devolve falso, sem mudar nada, se contradiz; `diff(u, v)` devolve `optional<long long>`, vazio se desconexos; com `XOR = true`, a diferença vira XOR |
  | `dsu-range` | `structure` | `RangeDsu(n)`: `unite(a, b, len, f)` une `a + i` com `b + i` para `0 ≤ i < len` e chama `f(x, y)` a cada união efetiva (`x` fica, `y` é absorvido); `find(x)` e `same(x, y)` |
  | `interval-set` | `structure` | `IntervalSet<T>`: `add(l, r)` e `remove(l, r)` sobre a união de intervalos `[l, r)` disjuntos; `contains(x)`, `total()` (soma dos comprimentos) e `intervals()` |
  | `interval-map` | `structure` | `IntervalMap<T>(n, x)`: `assign(l, r, x)` em `[l, r)`, `get(i)` e `forEach(l, r, f)`, que chama `f(a, b, valor)` em cada trecho constante, da esquerda para a direita |
  | `monoid-deque` | `structure` | `MonoidDeque<T, op, e>`: `pushBack`, `pushFront`, `popBack`, `popFront`, `query()` (o agregado da frente para trás, `e()` se vazia) e `size()`; tudo O(1) amortizado |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. As assinaturas exatas estão em *Assinaturas*, abaixo.
  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T172 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `dsu-potential`: paridade e bipartição com `XOR = true`; o sentido de `w`; sem pesos, use `dsu`;
  - `dsu-range`: um DSU por potência de 2 e no máximo O(n log n) uniões no total; intervalos podem
    se sobrepor; para uniões avulsas, use `dsu`;
  - `interval-set`: intervalos encostados se juntam; intervalo vazio não faz nada; custo amortizado;
    para guardar um valor por trecho, use `interval-map`;
  - `interval-map`: custo O(log n) amortizado só porque `assign` apaga trechos; `forEach` sozinho
    pode ser O(n); trechos vizinhos com o mesmo valor podem ficar separados;
  - `monoid-deque`: `op` associativa, sem precisar ser comutativa; janela deslizante com gcd ou
    composição de funções; em vetor estático com operação idempotente, use `sparse-table`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T172 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T172 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `dsu-potential`: restrições aleatórias, coerentes e contraditórias, contra uma BFS no grafo de
    restrições, nos dois modos;
  - `dsu-range`: contra um DSU ingênuo que une par a par, com `len` 0, 1 e intervalos sobrepostos;
    confere também as chamadas de `f`;
  - `interval-set`: contra um vetor de booleanos em coordenadas pequenas, inclusive intervalos
    vazios e encostados;
  - `interval-map`: contra um vetor comum, com atribuições vazias, totais e sobrepostas;
  - `monoid-deque`: contra `deque` recalculada, com monoide não comutativo (composição de funções
    afins) e pops que esvaziam um dos lados.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T172.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Assinaturas

```cpp
template <bool XOR = false> struct PotentialDsu {   // dsu-potential
    PotentialDsu(int n = 0);
    int find(int x);
    bool unite(int u, int v, long long w);          // a[v] - a[u] = w
    optional<long long> diff(int u, int v);         // a[v] - a[u]
};

struct RangeDsu {                                   // dsu-range
    RangeDsu(int n = 0);
    template <class F> void unite(int a, int b, int len, F f);  // f(x, y)
    int find(int x);
    bool same(int x, int y);
};

template <class T = long long> struct IntervalSet { // interval-set
    void add(T l, T r);
    void remove(T l, T r);
    bool contains(T x) const;
    T total() const;
    vector<pair<T, T>> intervals() const;           // ordem crescente
};

template <class T = long long> struct IntervalMap { // interval-map
    IntervalMap(int n, T x);
    void assign(int l, int r, T x);
    T get(int i) const;
    template <class F> void forEach(int l, int r, F f) const;  // f(a, b, valor)
};

template <class T, T (*op)(T, T), T (*e)()> struct MonoidDeque {  // monoid-deque
    void pushBack(const T &x);
    void pushFront(const T &x);
    void popBack();
    void popFront();
    T query() const;
    int size() const;
};
```

Os trechos de `forEach` ficam recortados em `[l, r)`, e `l = r` não chama `f`.
`popBack` e `popFront` exigem o deque não vazio.

### Exemplos

O exemplo de cada verbete faz, no mínimo, estas chamadas:

| `id` | Chamadas |
|------|----------|
| `dsu-potential` | `.unite(`, `.diff(`, `PotentialDsu<true>` |
| `dsu-range` | `.unite(`, `.same(` |
| `interval-set` | `.add(`, `.remove(`, `.contains(`, `.total()`, `.intervals()` |
| `interval-map` | `.assign(`, `.get(`, `.forEach(` |
| `monoid-deque` | `.pushBack(`, `.pushFront(`, `.popBack()`, `.popFront()`, `.query()` |

### Trechos cobrados no texto

O teste `text covers` procura estes trechos, literais, em `when`, `whenNot`,
`io`, `complexity`, `pitfalls` e legendas (os de "`whenNot`" só nele):

| `id` | Trechos |
|------|---------|
| `dsu-potential` | `paridade`, `bipart`, `XOR = true`, `a[v] − a[u] = w`; `whenNot`: `` `dsu` `` |
| `dsu-range` | `potência de 2`, `O(n log n)`, `sobrep`; `whenNot`: `` `dsu` `` |
| `interval-set` | `encostados`, `vazio`, `amortizad`; `whenNot`: `` `interval-map` `` |
| `interval-map` | `O(log n) amortizado`, `forEach`, `O(n)`, `separados` |
| `monoid-deque` | `associativa`, `comutativa`, `janela deslizante`, `gcd`, `composição`; `whenNot`: `` `sparse-table` `` |

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/structures/index.ts`,
`src/lib/entries/structures/outputs.ts` e `src/lib/outputs.test.ts` com as
outras da fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]].
No batch, ela é a primeira da sua fila e parte de `main`. Não é dependência de
código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/structures/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/outputs.test.ts`: os testes do grupo
- `src/lib/stress/structures/*`: os estresses novos
- `src/lib/guard/pending/T172.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T172): specify library structures 3`
- [x] tests — `test(T172): add failing tests for library structures 3`
- [x] behaviour — `feat(T172): implement library structures 3`
- [x] quality — `chore(T172): polish library structures 3`
- [x] docs — `docs(T172): record library structures 3 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Sem passo de modelos (os tipos vêm da T144). Os testes de
  `src/lib/outputs.test.ts` estão vermelhos porque os 5 verbetes não existem.
  Falta: comportamento (verbete, exemplo, estresse, oráculo e
  `src/lib/guard/pending/T172.ts`), qualidade e docs.
- **2026-12-24.** Comportamento e qualidade prontos: os 5 verbetes, com exemplo
  e estresse, `npm run lib:oracle -- structures` verde,
  `src/lib/guard/pending/T172.ts` e `npm run check` verde (7210 testes, 2
  pulados que já existiam). Nenhuma tela mudou, então não houve spec E2E a
  rodar. Sem ADRs novos.
- **2026-12-24.** UNATTENDED CHOICE: os diagramas de `dsu-range`,
  `interval-set`, `interval-map` e `monoid-deque` são árvores, não vetores de
  células: com mais de 3 células o diagrama de memória passa de 390 px.
- **Conferir à mão:** `npm run lib:similarity` na integração; os textos e os
  diagramas em Referência → Biblioteca a 390 px; os links `verify` de
  `dsu-potential` e `dsu-range` (Library Checker), escritos sem acesso para
  conferir.
