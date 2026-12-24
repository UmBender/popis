---
id: T164
title: Biblioteca - estruturas, ampliação
status: review
branch: task/T164-library-structures-2
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T164 Biblioteca - estruturas, ampliação

## Goal

A biblioteca ganha 4 estruturas: DSU com rollback, BIT 2D, treap implícita e
line container.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `li-chao`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `dsu-rollback` | `structure` | `DsuRollback(n)`: `find`, `unite` (devolve se uniu), `size(v)`, `snapshot()` e `rollback(s)`; união por tamanho, sem compressão de caminho |
  | `fenwick-2d` | `structure` | `Fenwick2D<T>(h, w)`: `add(x, y, v)`, `sum(x, y)` em `[0, x) × [0, y)` e `sum(x1, y1, x2, y2)` |
  | `treap` | `structure` | `Treap<T>`, sequência por posição: construtor de `vector`, `insert(i, v)`, `erase(i)`, `reverse(l, r)`, `sum(l, r)`, `size()` e `values()` |
  | `line-container` | `structure` | `LineContainer`: `add(k, m)` e `query(x)`, o máximo de `k·x + m` em `long long`, com retas e consultas em qualquer ordem |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.
  *Teste:* `src/lib/outputs.test.ts` —
  `structures hold the imported entries, the merge sort tree, Li Chao and the T164 structures`
  (a lista do grupo, renomeada e com 4 linhas a mais) e
  `T164 AC-1 entry %s defines its template` (assinaturas do contrato e chamadas do
  exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `dsu-rollback`: conectividade offline com remoção de arestas; sem desfazer, use `dsu`;
  - `fenwick-2d`: memória `h·w`, que estoura com coordenadas grandes; em uma dimensão, use `fenwick-tree`;
  - `treap`: a sequência muda de forma (inserir, remover, inverter); com tamanho fixo, use `lazy-segtree`; prioridades vêm de um `mt19937_64`;
  - `line-container`: para mínimo, negue `k` e `m`; consulta sem reta é erro de uso; para segmentos, use `li-chao`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T164 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede em
  diagramas) e `T164 AC-2 entry %s points to its alternative` (o `whenNot` cita a
  alternativa da lista acima).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `dsu-rollback`: uniões, consultas e voltas a estados anteriores contra um DSU refeito;
  - `fenwick-2d`: somas contra uma matriz, com dimensões 1 e retângulos vazios;
  - `treap`: operações aleatórias contra um `vector`, incluindo sequência vazia e `reverse` de tudo;
  - `line-container`: contra a varredura de todas as retas, com inclinações iguais, `x` negativo e valores perto de 1e18.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `dsu-rollback`, `fenwick-2d`, `treap`, `line-container` entram em
  `src/lib/guard/pending/T164.ts` (ADR-T163-1), no commit de comportamento.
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

- `src/lib/entries/structures/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts`
- `src/lib/outputs.test.ts`: os testes do grupo
- `src/lib/stress/structures/*`: os estresses novos
- `src/lib/guard/pending/T164.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T164): specify more library structures`
- [x] tests — `test(T164): add failing tests for more library structures`
- [x] behaviour — `feat(T164): implement more library structures`
- [x] quality — `chore(T164): polish more library structures`
- [x] docs — `docs(T164): record more library structures log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-23.** Spec: os testes do grupo ficam em `src/lib/outputs.test.ts`
  (decisão do dono no plano do batch), que entra em *Files owned*.
- **2026-12-23.** `UNATTENDED CHOICE:` assinaturas fixadas pelos testes:
  `Fenwick2D` e `Treap` têm `T = long long` por padrão; `DsuRollback::snapshot()`
  devolve um `int`; a treap é implícita e a única marca preguiçosa é a do
  `reverse` (recomendação do plano).
- **2026-12-23.** Comportamento: os quatro verbetes, com estresse verde sob
  sanitizers no `lib:oracle`. Os ids estão em `src/lib/guard/pending/T164.ts`.
  Não há passo de modelos (os tipos vêm da T144).
- **2026-12-23.** `UNATTENDED CHOICE:` `LineContainer::query` sem nenhuma reta
  é comportamento indefinido, sem `assert`: o compilador do oráculo não o
  declara com os cabeçalhos do template.
- **2026-12-23.** `UNATTENDED CHOICE:` o visual do `fenwick-2d` é a árvore dos
  blocos de uma dimensão; o diagrama `memory` de 8 células passava de 390 px.
- **2026-12-23.** Qualidade: o `reverse` e o `sum` da treap passaram a usar o
  mesmo corte em três. `npm run check` verde; cobertura de
  `src/lib/entries/structures` em 100%. Nenhuma tela mudou, sem E2E.
- **Manual checks (dono).** `npm run lib:similarity` na integração; ler os
  textos em português e ver os diagramas em Referência → Biblioteca.
