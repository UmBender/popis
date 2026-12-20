---
id: T150
title: Biblioteca - geometria e técnicas
status: review
branch: task/T150-library-geometry-techniques
depends_on: [T146]
adrs: []
tags: [task]
---

# T150 Biblioteca - geometria e técnicas

## Goal

Entram os verbetes de geometria e de técnicas do núcleo (6, ver *Log*).

## Spec

- **AC-1** — **Verbetes:**
  - produto vetorial e orientação (`point.cpp`), casco convexo
    (`convex-hull.cpp`) e área de polígono (`polygon-area.cpp`), de
    `~/.config/nvim/lib/geometry/`;
  - busca binária na resposta (`dsa/binary-search.cpp`) e LIS (`dsa/lis.cpp`);
  - mochila, escrita no popis (a lib do Neovim não tem).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* da proposta e
  passa na rubrica da T144:
  - arquétipo;
  - `when` e `whenNot`;
  - `io` com `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`;
  - complexidade de tempo e memória;
  - exemplo com a saída gravada pelo `lib:oracle`;
  - um visual que explique o mecanismo;
  - armadilhas no formato `sintoma → causa → como evitar`.

  O código passa pela guarda contra cópia (T145).
  *Teste:* `src/lib/entries.test.ts`, `src/lib/guard/guard.test.ts` e
  `src/lib/outputs.test.ts`, depois de `npm run lib:oracle -- <grupo> --write`.

- **AC-3** — **Geometria**, nesta ordem, com `group: "geometry"`:

  | id | arquétipo | origem |
  |----|-----------|--------|
  | `point` | `math` | `geometry/point.cpp` |
  | `convex-hull` | `algorithm` | `geometry/convex-hull.cpp` |
  | `polygon-area` | `math` | `geometry/polygon-area.cpp` |

  Os `.cpp` são os da lib do Neovim com a linha SPDX. O casco e a área usam
  `Point`, e o template mostrado tem que compilar sozinho: o `code` dos dois
  verbetes é `point.cpp` seguido do `.cpp` do verbete (sem repetir a linha
  SPDX), e o exemplo não redefine `Point`.
  *Teste:* `src/lib/entries/geometry/geometry.test.ts`.
- **AC-4** — **Técnicas**, nesta ordem, com `group: "techniques"`:

  | id | arquétipo | origem |
  |----|-----------|--------|
  | `binary-search` | `algorithm` | `dsa/binary-search.cpp` |
  | `lis` | `algorithm` | `dsa/lis.cpp` |
  | `knapsack` | `algorithm` | `popis` |

  A mochila é a 0/1, com a assinatura
  `vector<long long> knapsack(const vector<int> &w, const vector<long long> &v, int cap)`:
  devolve `dp` de tamanho `cap + 1`, em que `dp[c]` é o maior valor com peso
  total até `c`, cada item usado no máximo uma vez (pesos `>= 0`, `cap >= 0`).
  *Teste:* `src/lib/entries/techniques/techniques.test.ts`.
- **AC-5** — **Estresse:** cada verbete tem `src/lib/stress/<grupo>/<id>.cpp`.
  Os cinco importados reaproveitam os testes do dono (só mudam os `#include`);
  o da mochila compara com a força bruta sobre todos os subconjuntos.
  *Teste:* `src/lib/outputs.test.ts`.

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.

## Files owned

- `src/lib/entries/geometry/*`, `src/lib/entries/techniques/*` (com o
  `index.ts` e o `outputs.ts` de cada grupo), `src/lib/stress/geometry/*`,
  `src/lib/stress/techniques/*`

## Subtasks (one commit each)

- [x] spec — `docs(T150): specify library geometry and techniques`
- [x] tests — `test(T150): add failing tests for library geometry and techniques`
- [x] behaviour — `feat(T150): implement library geometry and techniques`
- [x] quality — `chore(T150): extract withPoint helper for geometry entries`
- [x] docs — `docs(T150): record library geometry and techniques log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
- **2026-12-19.** A branch sai de `task/T146-library-oracle-structures` (T146 em
  `review`), como no plano do batch.
- **2026-12-19.** UNATTENDED CHOICE: são 6 verbetes, um por arquivo. O AC-1
  nomeia 6; o "7" do Goal (e a soma de 31 da proposta) conta produto vetorial e
  orientação em separado, mas os dois saem de `point.cpp`.
- **2026-12-19.** UNATTENDED CHOICE: a biblioteca do Neovim separa `Point`
  (`Requires: geometry/point`), mas o oráculo compila cada verbete sozinho.
  Em vez de mudar o oráculo (fora de *Files owned*), o `code` do casco e da área
  é composto no `.ts` (AC-3); os `.cpp` ficam como os do dono.
- **2026-12-19.** UNATTENDED CHOICE: a mochila é a 0/1 que devolve o vetor `dp`
  (AC-4); a mochila com repetição e a reconstrução dos itens ficam para uma
  ampliação.
- **2026-12-19.** Os testes dos grupos ficam dentro das pastas dos grupos, para
  não editar os testes compartilhados com T148 e T149.
- 2026-12-19 — BLOCKED (batch, owner): a guarda contra cópia (T145, limite de
  100 n-gramas em comum) reprova os três verbetes de geometria:
  `point` 117 (24%), `convex-hull` 151 (18%) e `polygon-area` 117 (21%). O
  trecho em comum é o `struct Point` de `point.cpp` (88 tokens de `T dot(Point o)
  const …` até `dist2()`, e 43 nos operadores `+` e `-`), a forma usual desse
  tipo. O casco e a área só reprovam porque o `code` deles carrega o `Point`
  (AC-3): sozinhos teriam 34 (o `stable_sort` dos índices) e 0. O código é o do
  dono em `~/.config/nvim/lib/geometry/`; nada foi reescrito e nenhuma exceção
  foi criada. **Recomendado:** o dono liberar `point`, `convex-hull` e
  `polygon-area` em `src/lib/guard/allowed.ts`, como o `lazy-segtree` na T146.
  Estado: AC-1, AC-3, AC-4 e AC-5 implementados; em `src/lib`, 81 testes passam
  e só o da guarda falha; `tsc --noEmit` passa. **Falta:** a liberação (commit
  `chore(T150)`), o passo de qualidade (`npm run check`) e o de docs.
- **2026-12-19.** Decisão do dono (triagem): o `struct Point` é a forma
  ubíqua desse tipo, e o código é dele; `point`, `convex-hull` e
  `polygon-area` foram liberados em `src/lib/guard/allowed.ts` (`793a6be`). A
  guarda passa, e os testes de `src/lib` estão verdes. Seguem os passos 6 e
  7.
- **2026-12-20.** Passo de qualidade: extraído `withPoint` em
  `src/lib/entries/with-point.ts` para `convex-hull` e `polygon-area`
  (fora das pastas de grupo para não entrar na varredura de verbetes).
  `npm run check` verde (426 arquivos, 7227 testes passando, 2 pulados,
  build ok).
- **2026-12-20.** *Manual checks:* ler os textos em português dos 6 verbetes.
