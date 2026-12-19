---
id: T146
title: Biblioteca - oráculo, infra e estruturas
status: review
branch: task/T146-library-oracle-structures
depends_on: [T144, T145]
adrs: [ADR-T146-1]
tags: [task]
---

# T146 Biblioteca - oráculo, infra e estruturas

## Goal

Existe o oráculo `npm run lib:oracle`, e entram os 7 primeiros verbetes do
núcleo (B3): infra e estruturas.

## Spec

- **AC-1** — **Oráculo** (`scripts/lib-oracle.mjs`): para cada verbete:
  - compila o template com o exemplo usando `g++ -std=gnu++20 -O2 -Wall`, sem
    avisos, e grava a saída do exemplo em `src/lib/outputs.ts`;
  - roda o teste de estresse contra uma solução ingênua, com seeds fixas e
    sanitizers, e grava o resultado.

  As saídas ficam em `src/lib/entries/<grupo>/outputs.ts`, e
  `npm run lib:oracle -- <grupo>` roda um grupo só. O `npm run check`
  continua sem g++. O Vitest confere os resultados gravados.
  O oráculo cabe no teto de 1,5 GiB e roda um verbete por vez.
  As decisões do oráculo (unidade do exemplo, estresse, digest) estão em
  [[ADR-T146-1 Oráculo da biblioteca grava saída, estresse e digest por grupo]].
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`,
  `library outputs keep no result without an entry`.
- **AC-2** — **Infra:**
  - template do contest, a partir de `~/.config/nvim/templates/cp.cpp`;
  - hash do arquivo, escrito no popis (a lib do Neovim não tem).

  Verbetes `contest-template` (`origin: "templates/cp.cpp"`; o código é o
  `cp.cpp` com a linha SPDX) e `file-hash` (`origin: "popis"`), arquétipo
  `infra`. Contrato do hash: `string fileHash(const string &source)`, 8
  dígitos hex minúsculos do FNV-1a de 32 bits do fonte sem comentários `//` e
  `/* */` e sem nenhum espaço em branco (inclusive dentro de literais). `//` e
  `/*` dentro de literal de string ou char não abrem comentário; o `'` logo
  depois de letra ou dígito é separador (`1'000'000`), não abre literal. O
  exemplo lê um fonte da entrada padrão e imprime o hash e um `\n`.
  *Teste:* `src/lib/outputs.test.ts` — `infra holds the contest template and
  the file hash`, `file hash example prints eight hex digits`; estresses
  `src/lib/stress/infra/*.cpp`.
- **AC-3** — **Estruturas:** DSU, BIT (Fenwick), segment tree, segment tree com
  lazy e sparse table, importados de `~/.config/nvim/lib/dsa/` no formato
  com as operações como parâmetros do template (`Segtree<T, op, e>`,
  `LazySegtree<…>`, `SparseTable<T, op>`). O estresse de cada um vem de
  `~/.config/nvim/tests/dsa/`.
  Ids `dsu`, `fenwick-tree`, `segtree`, `lazy-segtree` e `sparse-table`, nesta
  ordem, arquétipo `structure`, `origin: "dsa/<id>.cpp"`; o código é o arquivo
  de origem inteiro com a linha SPDX antes.
  *Teste:* `src/lib/outputs.test.ts` — `structures hold the five imported
  entries`, `structure templates take their operations as template
  parameters`; estresses `src/lib/stress/structures/*.cpp`.
- **AC-4** — **Padrão:** cada verbete segue o *Padrão dos verbetes* da proposta e
  passa na rubrica da T144:
  - arquétipo;
  - `when` e `whenNot`;
  - `io` com `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`;
  - complexidade de tempo e memória;
  - exemplo com a saída gravada pelo `lib:oracle`;
  - um visual que explique o mecanismo;
  - armadilhas no formato `sintoma → causa → como evitar`.

  O código passa pela guarda contra cópia (T145).
  *Teste:* `src/lib/entries.test.ts` (T144) e `src/lib/guard/guard.test.ts`
  (T145).
- **AC-5** — **Carga sob demanda:** os dados da biblioteca ficam fora do chunk
  inicial (`import()` dinâmico). *Teste:* um teste de build confere que o
  chunk inicial não contém o código dos verbetes.
  `loadLibrary()` em `src/lib/load.ts`; `tests/library-chunk.test.ts` —
  `initial chunks of the app do not carry library code`, `loadLibrary brings
  the entries in a lazy chunk`.

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Os demais grupos (T147–T150) e a tela (T151).
- Variantes da lib do Neovim (`.edu`, `.max`, `.min`, `.sum`): só a versão
  genérica entra no núcleo.

## Files owned

- `scripts/lib-oracle.mjs`, `package.json` (script `lib:oracle`)
- `src/lib/outputs.test.ts`, `src/lib/stress/*` (o `test.h` e os estresses
  dos verbetes deste grupo)
- `src/lib/entries/infra/*`, `src/lib/entries/structures/*`,
  `src/lib/entries.ts`, `src/lib/load.ts`, `src/lib/load.test.ts`, `tests/library-chunk.test.ts`
- `docs/decisions/ADR-T146-1 *.md`

## Subtasks (one commit each)

- [x] spec — `docs(T146): specify library oracle and structures`
- [x] tests — `test(T146): add failing tests for library oracle and structures`
- [x] behaviour — `feat(T146): implement library oracle and structures`
- [x] quality — `chore(T146): cover the library loader with a unit test`
- [x] docs — `docs(T146): record library oracle and structures log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-19.** Spec detalhado. `src/lib/load.ts` e
  `tests/library-chunk.test.ts` entraram em *Files owned*: o AC-5 precisa de
  um `import()` e de um teste de build.
- **2026-12-19.** UNATTENDED CHOICE: o hash do arquivo é FNV-1a de 32 bits
  sobre o fonte sem comentários e sem espaços (contrato no AC-2).
- **2026-12-19.** UNATTENDED CHOICE: os verbetes de `infra` também têm
  estresse, para o AC-1 valer para todos.
- **2026-12-19.** Passo de comportamento commitado: oráculo, `loadLibrary` e os
  7 verbetes; o oráculo passou (saída e estresse). Em `src/lib` e
  `tests/library-chunk.test.ts`, 74 testes passam e 1 falha (a guarda). Faltam:
  decisão do dono, depois os passos 6 (`check:full`, `test:e2e`) e 7.
- 2026-12-19 — BLOCKED (batch, owner): a guarda contra cópia (T145) reprova
  `lazy-segtree`: 201 n-gramas em comum (similaridade 19%, limite 100). O código
  é `~/.config/nvim/lib/dsa/lazy-segtree.cpp` com a linha SPDX (último commit lá:
  `0b26a64`, do dono). O fingerprint não diz de qual fonte veio cada trecho.
  Trechos:
  1. (60 tokens) `template <class T, T (*op)(T, T), T (*e)(), class U, T (*mapping)(U, T),
     U (*compose)(U, U), U (*id)()> struct LazySegtree {`
  2. (75 tokens) `for (; l < r; l >>= 1, r >>= 1) { if (l & 1) sl = op(sl, t[l++]);
     if (r & 1) sr = op(t[--r], sr); } return op(sl, sr); } void apply(int p, U f) {`
  3. (49 tokens) `pushPath(p); t[p] = mapping(f, t[p]); pullPath(p); } void apply(int l,
     int r, U f) { if (l == r) return;`
  4. (45 tokens) `a < b; a >>= 1, b >>= 1) { if (a & 1) applyNode(a++, f);
     if (b & 1) applyNode(--b, f); }`

  Os outros passam, mas `dsu` fica perto do limite (98 n-gramas, 33%);
  `segtree` 78 (13%), `sparse-table` 58 (31%), `fenwick-tree` 40 (13%).
  Correção recomendada: se o dono confirma que o código é dele, autorizar
  `{ id: "lazy-segtree", reason: "..." }` em `src/lib/guard/allowed.ts` (fora de
  *Files owned*). Senão, o dono reescreve o template na lib dele (e roda
  `npm run lib:oracle -- structures` aqui) ou tira o verbete do escopo.
- **2026-12-19.** Decisão do dono (triagem): o `lazy-segtree` é código dele e
  foi liberado em `src/lib/guard/allowed.ts` (`dcb71ed`). A guarda passa, e
  os testes de `src/lib` estão verdes. Seguem os passos 6 e 7.
- **2026-12-19.** Passo de qualidade. `npm run check:full` verde: 423 arquivos,
  7218 testes passam e 2 são pulados; build ok; cobertura global 99,86% das
  linhas, `src/lib/guard` 100%. `src/lib/load.ts` aparecia com 0% (só o teste de
  build o exercitava), então entrou `src/lib/load.test.ts`, também em
  *Files owned*. O passo 6 não exigiu mais mudanças de código, e não sobrou
  `todo`.
- **2026-12-19.** `npm run test:e2e`: 129 passam e 1 falha por timeout de 120 s,
  `tests/e2e/centered-screens.spec.ts:219`, com carga da máquina perto de 25 em
  8 núcleos. Rodado sozinho, passa em 28,5 s. A task não muda nenhuma tela, e o
  teste não foi alterado.
- **2026-12-19.** `src/lib/**` ainda não tem limiar de cobertura no
  `vite.config.ts` (fora de *Files owned*); fica para o dono decidir na
  integração.

### Manual checks

- Conferir o verbete do hash do arquivo com o jeito como o dono confere um
  arquivo digitado na prova.
