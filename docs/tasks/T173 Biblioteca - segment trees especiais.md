---
id: T173
title: Biblioteca - segment trees especiais
status: review
branch: task/T173-library-structures-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T173 Biblioteca - segment trees especiais

## Goal

A biblioteca ganha 4 verbetes: segment tree de soma e máximo, segment tree
beats, a versão dinâmica dela e segment tree com rollback.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `structures`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `max-add-segtree` | `structure` | `MaxAddSegtree(n)`: `add(l, r, v)` soma `v` em `[l, r)` e `max(l, r)` devolve o máximo, sem `push` |
  | `segtree-beats` | `structure` | `SegtreeBeats(a)`: `chmin(l, r, x)`, `chmax(l, r, x)`, `add(l, r, x)`, `sum(l, r)`, `min(l, r)` e `max(l, r)` em `[l, r)`, em `long long` |
  | `dynamic-segtree-beats` | `structure` | `DynamicSegtreeBeats(lo, hi)`: as mesmas operações de `segtree-beats` num domínio `[lo, hi)` de até 1e18 posições, com valor inicial 0, criando nós sob demanda |
  | `rollback-segtree` | `structure` | `RollbackSegtree(a)`: `chmax(l, r, x)` faz `a[i] = max(a[i], x)` em `[l, r)`, `min(l, r)`, `snapshot()` e `rollback(s)` |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas em C++:

  - `struct MaxAddSegtree`: `MaxAddSegtree(int n)` (tudo começa em 0),
    `void add(int l, int r, long long v)`, `long long max(int l, int r) const`;
  - `struct SegtreeBeats`: `SegtreeBeats(const vector<long long> &a)`,
    `void chmin(int l, int r, long long x)`, `void chmax(int l, int r, long long x)`,
    `void add(int l, int r, long long x)`, `long long sum(int l, int r)`,
    `long long min(int l, int r)`, `long long max(int l, int r)`;
  - `struct DynamicSegtreeBeats`: `DynamicSegtreeBeats(long long lo, long long hi)`,
    `void chmin(long long l, long long r, long long x)`,
    `void chmax(long long l, long long r, long long x)`,
    `void add(long long l, long long r, long long x)`,
    `long long sum(long long l, long long r)`, `long long min(long long l, long long r)`,
    `long long max(long long l, long long r)`;
  - `struct RollbackSegtree`: `RollbackSegtree(const vector<long long> &a)`,
    `void chmax(int l, int r, long long x)`, `long long min(int l, int r) const`,
    `int snapshot() const`, `void rollback(int s)`.

  Num intervalo vazio, `sum` devolve 0, `max` devolve `LLONG_MIN` e `min`
  devolve `LLONG_MAX`; as atualizações não mudam nada.
  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T173 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `max-add-segtree`: versão curta de digitar; intervalo vazio; para outra operação, use
    `lazy-segtree`;
  - `segtree-beats`: a condição de parada e o segundo máximo estrito; O(log² n) amortizado com
    `add`; sem `chmin` e `chmax`, use `lazy-segtree`;
  - `dynamic-segtree-beats`: memória O(q log C); a soma precisa caber em `long long`; com as
    posições conhecidas antes, comprima e use `segtree-beats`;
  - `rollback-segtree`: divisão e conquista no tempo; a consulta não escreve no histórico; memória
    dos nós salvos; sem desfazer, use `lazy-segtree`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T173 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T173 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `max-add-segtree`: contra um vetor, com valores negativos, `n = 1` e intervalos vazios;
  - `segtree-beats`: contra um vetor, com muitos valores iguais, operações misturadas e extremos
    perto de 1e12;
  - `dynamic-segtree-beats`: contra um vetor em domínios pequenos, com `lo` negativo, e contra
    coordenadas comprimidas em domínios grandes;
  - `rollback-segtree`: contra cópias completas do vetor, com vários `snapshot` aninhados e volta ao
    início.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T173.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/structures/index.ts`,
`src/lib/entries/structures/outputs.ts` e `src/lib/outputs.test.ts` com as
outras da fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]].
No batch, esta task parte de `after:T172`, a anterior da mesma fila (se ela for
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
- `src/lib/guard/pending/T173.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T173): specify library structures 4`
- [x] tests — `test(T173): add failing tests for library structures 4`
- [x] behaviour — `feat(T173): implement library structures 4`
- [x] quality — `chore(T173): polish library structures 4`
- [x] docs — `docs(T173): record library structures 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Sem passo de modelos (os tipos vêm da T144). Fase 1 pronta:
  spec e testes vermelhos (22 falhas em `src/lib/outputs.test.ts`, todas pela
  falta dos 4 verbetes). Falta, a partir do passo 5: `max-add-segtree`,
  `segtree-beats`, `dynamic-segtree-beats`, `rollback-segtree`.
- **2026-12-24.** Os 4 verbetes entraram num só commit de comportamento, com os
  estresses verdes no `lib:oracle` e os ids em `src/lib/guard/pending/T173.ts`.
- **2026-12-24.** Qualidade: nas duas beats, as somas são atualizadas em
  `__int128`, porque entre a marca somada e o corte a soma de um nó pode sair de
  `long long` por um instante. `npm run check` verde (416 arquivos, 7231 testes,
  2 pulados). Sem E2E: nenhuma tela mudou. Sem ADR novo.
- **2026-12-24.** Conferir à mão: a aparência dos 4 diagramas no celular. A
  similaridade (`npm run lib:similarity`) fica para a integração.
