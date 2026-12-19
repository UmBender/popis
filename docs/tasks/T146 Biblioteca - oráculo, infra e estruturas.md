---
id: T146
title: Biblioteca - oráculo, infra e estruturas
status: todo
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
  *Teste:* `src/lib/outputs.test.ts`. Todo verbete tem saída e estresse
  gravados como aprovados, e não sobra resultado sem verbete.
- **AC-2** — **Infra:**
  - template do contest, a partir de `~/.config/nvim/templates/cp.cpp`;
  - hash do arquivo, escrito no popis (a lib do Neovim não tem).
- **AC-3** — **Estruturas:** DSU, BIT (Fenwick), segment tree, segment tree com
  lazy e sparse table, importados de `~/.config/nvim/lib/dsa/` no formato
  com as operações como parâmetros do template (`Segtree<T, op, e>`,
  `LazySegtree<…>`, `SparseTable<T, op>`). O estresse de cada um vem de
  `~/.config/nvim/tests/dsa/`.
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
  `src/lib/entries.ts`
- `docs/decisions/ADR-T146-1 *.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T146): specify library oracle and structures`
- [ ] tests — `test(T146): add failing tests for library oracle and structures`
- [ ] behaviour — `feat(T146): implement library oracle and structures`
- [ ] quality — `chore(T146): …`
- [ ] docs — `docs(T146): record library oracle and structures log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
