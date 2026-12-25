---
id: T176
title: Biblioteca - estruturas do GNU C++
status: review
branch: task/T176-library-structures-7
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T176 Biblioteca - estruturas do GNU C++

## Goal

A biblioteca ganha 5 verbetes: árvore com estatística de ordem, tabela hash
rápida, heap com junção, rope e bitset com busca do próximo bit.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: baixa.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `structures`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `ordered-set` | `structure` | `OrderedSet<K>` e `OrderedMap<K, V>` do `pb_ds`: `order_of_key(x)` e `find_by_order(k)` |
  | `hash-map` | `structure` | `HashMap<K, V>`: `gp_hash_table` com hash aleatório semeado pelo relógio, para inteiros e pares |
  | `mergeable-heap` | `structure` | `MergeableHeap<T>` do `pb_ds`: `push` que devolve um handle, `pop`, `top`, `modify(handle, v)`, `erase(handle)` e `join(outro)`, que esvazia o outro |
  | `rope` | `structure` | `rope<T>` do GNU: `insert`, `erase(pos, quantidade)`, `substr(pos, quantidade)`, concatenação, `at(i)` e cópia O(1) |
  | `gnu-bitset` | `structure` | iteração dos bits ligados com `_Find_first` e `_Find_next` em `bitset<N>`, e `tr2::dynamic_bitset` com tamanho em tempo de execução |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. As assinaturas exatas:

  - `ordered-set`: `template <class K> using OrderedSet = tree<K, null_type, …>` e
    `template <class K, class V> using OrderedMap = tree<K, V, …>`, com `less<K>`,
    `rb_tree_tag` e `tree_order_statistics_node_update`.
  - `hash-map`: `struct SeededHash` (semente de `chrono::steady_clock`;
    `size_t operator()(uint64_t x) const` e
    `size_t operator()(const pair<A, B> &p) const`) e
    `template <class K, class V> using HashMap = gp_hash_table<K, V, SeededHash>`.
  - `mergeable-heap`:
    `template <class T, class Cmp = less<T>> struct MergeableHeap` (o topo é o
    maior, como no `std`), com o tipo `Handle`, `Handle push(const T &v)`,
    `const T &top() const`, `void pop()`, `void modify(Handle h, const T &v)`,
    `void erase(Handle h)`, `void join(MergeableHeap &other)`,
    `int size() const` e `bool empty() const`.
  - `rope`: `template <class T> using Rope = __gnu_cxx::rope<T>`. A API é a do
    GNU: `insert`, `erase(pos, n)`, `substr(pos, n)`, `+`, `at(i)` e cópia.
  - `gnu-bitset`:
    `template <size_t N> vector<int> setBits(const bitset<N> &b)` e
    `vector<int> setBits(const tr2::dynamic_bitset<> &b)`: os índices dos bits
    ligados, em ordem crescente.
  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T176 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `ordered-set`: repetidos com `{valor, id}`, nunca `less_equal`; `find_by_order` fora do tamanho
    devolve `end()`; só no GNU C++;
  - `hash-map`: ataque ao hash do `unordered_map`; rehash invalida referências; a ordem de percurso
    muda; para poucas chaves pequenas, use um vetor;
  - `mergeable-heap`: menor para o maior sem custo extra; o handle sobrevive ao `join`; sem junção
    nem `modify`, use `priority_queue`;
  - `rope`: `substr` e `erase` recebem quantidade, e não fim; sem agregado nem inversão, que pedem
    `treap`; constante alta;
  - `gnu-bitset`: `_Find_next` devolve `size()` no fim; `clear()` do dinâmico zera o tamanho,
    `reset()` só os bits; O(n / 64).

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T176 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T176 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `ordered-set`: contra um `vector` ordenado, com `{valor, id}` e consultas fora da faixa;
  - `hash-map`: contra `map`, com chaves negativas, múltiplos de potência de 2 e remoções;
  - `mergeable-heap`: contra `multiset`, com junções em cadeia e `modify` nos dois sentidos;
  - `rope`: contra `string`, com cópias antigas relidas depois das edições;
  - `gnu-bitset`: contra `vector<bool>`, com tamanhos 0, 1, 63, 64 e 65.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T176.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

Esses verbetes mostram a API do compilador: o template é o apelido, a função
auxiliar ou o invólucro fino que faz sentido digitar. A saída dos exemplos não
pode depender do hash aleatório nem da ordem de percurso. A Referência de C++ já
cita o `pb_ds` (T50); aqui entra o template.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/structures/index.ts`,
`src/lib/entries/structures/outputs.ts` e `src/lib/outputs.test.ts` com as
outras da fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]].
No batch, esta task parte de `after:T175`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T176.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T176): specify library structures 7`
- [x] tests — `test(T176): add failing tests for library structures 7`
- [x] behaviour — `feat(T176): implement library structures 7`
- [x] quality — `chore(T176): polish library structures 7`
- [x] docs — `docs(T176): record library structures 7 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- 2026-12-25 — Fase 1 (passos 1–3): spec e testes vermelhos, 27 falhas em
  `src/lib/outputs.test.ts`, todas porque os verbetes ainda não existem. Sem
  passo de modelos: os tipos vêm da T144.
- 2026-12-25 — Fase 2 (passos 5 e 6): os 5 verbetes, os estresses e
  `pending/T176.ts`; `npm run lib:oracle -- structures` verde. Os diagramas de
  memória ficaram com 3 células, o máximo que cabe em 390 px. Sem links
  `verify`, que são opcionais. Qualidade sem mudança de código: cobertura de
  100% nos `.ts` alterados e `npm run check` verde (416 arquivos, 7964 testes,
  2 pulados). Sem E2E: nenhuma tela mudou.
- 2026-12-25 — Pronta para revisão. Verificação manual: ver os 5 diagramas
  novos na tela da biblioteca. A similaridade fica para a integração
  (`npm run lib:similarity`).
