---
id: T153
title: Biblioteca - saída do KACTL e do notebook
status: review
branch: task/T153-remove-kactl-notebook
depends_on: [T147, T148, T149, T150, T151, T152]
adrs: [ADR-T153-1]
tags: [task]
---

# T153 Biblioteca - saída do KACTL e do notebook

## Goal

O KACTL e o notebook do time saem do app, e não fica área "Fontes externas"
(decisão 3 do dono). No lugar do KACTL, a Referência aponta para a
Biblioteca. Ideia B7.

## Spec

- **AC-1** — **KACTL removido:**
  - saem `src/ref/kactl/`, `src/ui/KactlScreen*` e a aba KACTL da Referência;
  - o link `#kactl/...` leva à Biblioteca, no verbete equivalente quando há
    um, e à capa (`#lib`) quando não há;
  - a tabela de equivalência e o resolvedor (`KACTL_REDIRECTS`,
    `redirectKactlHash`) ficam em `src/lib/kactlRedirect.ts`.

  *Teste:* `src/ui/RefScreen.test.tsx`, `src/ui/LibraryScreen.test.tsx`,
  `src/ui/App.navigation.test.tsx`, `src/ui/App.library.test.tsx` e
  `src/lib/kactlRedirect.test.ts`.
- **AC-2** — **Notebook removido:** saem os dados e o importador do
  gempro-notebook de `src/typing/notebook/` (`data/notebook.json`, `data.test.ts`,
  `index.ts`, `extract*`, `import*`). O treino continua com a fonte da T152
  (`normalize.ts`, `plan.ts`, `types.ts`).
  *Teste:* `src/typing/notebook/plan.test.ts`,
  `src/typing/notebook/normalize.test.ts` e
  `src/ui/NotebookTypingScreen.test.tsx`.
- **AC-3** — **Guarda preservada:** a guarda contra cópia (T145) continua
  passando só com a impressão digital, sem os dados de origem.
  *Teste:* `src/lib/guard/guard.test.ts` e `src/lib/guard/fingerprint.test.ts`.
- **AC-4** — **Registro:** `ADR-T153-1` substitui (`supersedes`) o ADR-T63-1, o
  ADR-T71-1, o ADR-T69-1 e o ADR-T48-1. Os testes do KACTL e do importador do
  notebook saem junto com o código que testam; testes compartilhados e de
  regressão (`Highlight.test.tsx`, `T110-kactl-link-flake.test.ts`,
  `src/ref/heuristic.test.ts`) são migrados para a biblioteca própria sem
  afrouxar invariantes. Não é afrouxar teste, e o motivo vai no *Log*.
- **AC-5** — **Peso:** o bundle perde os cerca de 504 kB do KACTL. *Teste:*
  medir antes e depois (`npm run build`) e registrar no *Log*.
- **AC-6** — **Navegador:** `tests/e2e/kactl.spec.ts` dá lugar a um caso de
  redirecionamento em `tests/e2e/library.spec.ts`. Os demais specs passam.
  *Teste:* `tests/e2e/library.spec.ts` e `npm run test:e2e`.

## Out of scope

- Os links para a documentação oficial e a agenda de contests (continuam).

## Files owned

- `src/ref/kactl/` (remoção), `src/ui/KactlScreen*` (remoção)
- `src/typing/notebook/` (`data/notebook.json`, `data.test.ts`, `index.ts`,
  `extract*`, `import*` removidos; `types.ts`, `plan.ts`, `plan.test.ts`,
  `normalize.test.ts` adaptados)
- `src/lib/kactlRedirect.ts`, `src/lib/kactlRedirect.test.ts`
- `src/ui/ref/RefParts.tsx`, `src/ui/ref/RefParts.css`, `src/ui/ref/VisualBlocks.tsx`
- `src/ui/shell/sections.ts`, `src/ui/shell/sections.test.ts`, `src/ui/shell/Shell.test.tsx`
- `src/ui/RefScreen.test.tsx`, `src/ui/LibraryScreen.tsx`, `src/ui/LibraryScreen.test.tsx`
- `src/ui/App.tsx`, `src/ui/App.navigation.test.tsx`, `src/ui/App.library.test.tsx`
- `src/ui/coherence.test.tsx`, `src/ui/Highlight.test.tsx`
- `src/ref/heuristic.test.ts`, `tests/regressions/T110-kactl-link-flake.test.ts`
- `tests/e2e/kactl.spec.ts` (remoção), `tests/e2e/library.spec.ts`, `tests/e2e/coherence.spec.ts`
- `scripts/kactl-import.mjs` (remoção), `scripts/notebook-import.mjs` (remoção),
  `scripts/screenshots.mjs`, `package.json`, `docs/architecture/Telas.md`
- `docs/decisions/ADR-T153-1 *.md` e frontmatter `superseded_by` em
  `ADR-T63-1`, `ADR-T71-1`, `ADR-T69-1` e `ADR-T48-1`

## Subtasks (one commit each)

- [x] spec — `docs(T153): specify KACTL and notebook removal`
- [x] tests — `test(T153): add failing tests for KACTL and notebook removal`
- [x] models — `feat(T153): add KACTL redirect types`
- [x] behaviour — `feat(T153): implement KACTL and notebook removal`
- [x] quality — `chore(T153): pass lint, format, coverage and e2e gates`
- [x] docs — `docs(T153): record KACTL and notebook removal log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-20.** Spec fechado conforme `.batch/plan.md`:
  - Medição de referência antes da remoção (`npm run build` sobre `task/T152-library-typing`): `dist/assets/index-CJTOylKJ.js` = `2,086.34 kB` (`gzip: 639.13 kB`), `dist/assets/entries-DrtqSSig.js` = `118.50 kB` (`gzip: 36.08 kB`).
  - *Files owned* ampliado para incluir os módulos de navegação/shell (`App.tsx`, `LibraryScreen.tsx`, `RefParts.tsx`, `sections.ts`), os scripts/mapa de telas (`scripts/kactl-import.mjs`, `scripts/notebook-import.mjs`, `scripts/screenshots.mjs`, `package.json`, `docs/architecture/Telas.md`) e os testes compartilhados/de regressão (`Highlight.test.tsx`, `T110-kactl-link-flake.test.ts`, `src/ref/heuristic.test.ts`, `App.navigation.test.tsx`, `App.library.test.tsx`, `coherence.*`, `sections.test.ts`, `Shell.test.tsx`) que citavam KACTL ou `NOTEBOOK_DATA`.
  - `UNATTENDED CHOICE:` `redirectKactlHash` retorna `"#lib/<grupo>/<id>"` para equivalentes em `KACTL_REDIRECTS` e `"#lib"` para qualquer outro `#kactl...`, e `App.tsx` normaliza a URL com `history.replaceState` para `#lib...` além de `LibraryScreen.tsx` resolver o hash diretamente.
  - `UNATTENDED CHOICE:` `tests/regressions/T110-kactl-link-flake.test.ts` migra o caso de dados injetados para `LibraryScreen` (com `load` injetado, preservando a invariante contra `vi.mock`); `src/ref/heuristic.test.ts` migra o piloto do arquétipo B (`steps`) de `kactl/graph/dinic` para `lib/math/factorization`; `src/ui/Highlight.test.tsx` substitui o caso de `KactlScreen` por um caso equivalente em `LibraryScreen`.
  - `UNATTENDED CHOICE:` `src/typing/notebook/` remove também `extract*`, `import*`, `index.ts` e `data.test.ts` (que só serviam aos dados removidos do `gempro-notebook`), e `scripts/kactl-import.mjs` / `scripts/notebook-import.mjs` saem com seus scripts no `package.json`.
- **2026-12-20 — TEST REPAIR:** `src/ui/LibraryScreen.test.tsx` (`redirects #kactl hashes to the equivalent library entry or cover`), faltava `cleanup()` entre as duas chamadas a `open(...)` no mesmo caso (`render` deixava o primeiro `<article>` montado), `AC-1` exige redirecionar tanto entrada mapeada quanto capa para não mapeada.
- **2026-12-20.** Implementação e qualidade concluídas (`AC-1`..`AC-6`):
  - `KACTL_REDIRECTS` mapeia 30 caminhos `#kactl/<tópico>/<id>` para equivalentes da biblioteca própria e `redirectKactlHash` cai em `#lib` para os demais; `App.tsx` normaliza a URL com `history.replaceState` e `LibraryScreen.tsx` também resolve `#kactl...` diretamente.
  - Removidos `src/ref/kactl/`, `src/ui/KactlScreen*`, `src/typing/notebook/{data,index,extract*,import*,data.test.ts}`, `scripts/{kactl,notebook}-import.mjs` e `tests/e2e/kactl.spec.ts`; testes exclusivos desses módulos saíram junto com o código, e os compartilhados/regressão (`Highlight.test.tsx`, `T110-kactl-link-flake.test.ts`, `src/ref/heuristic.test.ts`, `plan.test.ts`, `normalize.test.ts`) foram migrados para a biblioteca própria mantendo as invariantes (`AC-4`).
  - `src/lib/guard/guard.test.ts` e `src/lib/guard/fingerprint.test.ts` seguem verdes apenas com `fingerprint.json` (`AC-3`).
  - Medição do bundle após remoção (`AC-5`, `npm run build`): `dist/assets/index-BTjSrdgi.js` = `1,827.40 kB` (`gzip: 556.23 kB`), redução de `258.94 kB` (`gzip: 82.90 kB`) frente à base (`2,086.34 kB` / `639.13 kB`); `entries-D6d5OlJH.js` manteve `118.50 kB` (`gzip: 36.08 kB`).
  - Gates: `npm run check:full` verde (`tsc`, `lint`, `prettier --check .`, `coverage` com 100% em `kactlRedirect.ts`, `src/typing/notebook/` e `LibraryScreen.tsx`, `vite build`) e `npm run test:e2e` verde (128/128).
  - *Manual checks:* conferir visualmente que a aba KACTL sumiu da Referência e que `#kactl/...` abre a Biblioteca.
