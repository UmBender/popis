---
id: T110
title: Teste intermitente do KactlScreen link-only
status: review
wave: 0
branch: fix/kactl-link-flake
depends_on: []
adrs: [ADR-0003, ADR-T110-1]
tags: [task]
---

# T110 Teste intermitente do KactlScreen link-only

## Goal

`src/ui/KactlScreen.link.test.tsx` passa sempre, também na suíte inteira.

## Bug

Achado em 2026-12-08, durante a T93, com a máquina carregada (load ~11).

- **Reproduzir:** `npx vitest run --coverage` (intermitente).
- **Esperado:** os 3 testes veem os dados de mentira do próprio arquivo.
- **Obtido:** uma rodada falhou nos 3, mostrando os dados reais do KACTL
  (*"MinCut After running max-flow…"* no lugar de *só link*). O arquivo
  passou 4 vezes seguidas sozinho. A causa não foi investigada.

## Causa

`isolate: false` (ADR-0003): arquivos no mesmo worker dividem o cache de
módulos. Se outro arquivo já importou `KactlScreen` com os dados reais, o
`vi.mock` deste arquivo não o alcança. Reprodução determinística:
`npx vitest run --no-file-parallelism src/ui/KactlScreen.test.tsx src/ui/KactlScreen.link.test.tsx`.

## Acceptance criteria

- **AC-1:** `KactlScreen` mostra os dados que recebe em `data`, mesmo com o
  módulo já carregado; sem a prop, mostra os do KACTL. Teste:
  `tests/regressions/T110-kactl-link-flake.test.ts`
  (`KactlScreen given data shows it although the real data is loaded`);
  o padrão é provado por `src/ui/KactlScreen.test.tsx`.
- **AC-2:** nenhum arquivo de teste troca módulos (ADR-T110-1). Teste: mesmo
  arquivo (`no test file replaces a module`).
- **AC-3:** os 3 testes link-only passam depois de `KactlScreen.test.tsx` no
  mesmo worker, e este passa depois deles. Teste:
  `src/ui/KactlScreen.link.test.tsx`, com o comando acima.

## Files owned

- `src/ui/KactlScreen.tsx`
- `src/ui/KactlScreen.link.test.tsx`
- `tests/regressions/T110-kactl-link-flake.test.ts`

## Subtasks

- [x] Teste de regressão vermelho
- [x] Prop `data` em `KactlScreen`
- [x] Teste link-only sem `vi.mock`
- [x] Gates

## Log

- 2026-12-08: nota criada (ADR-T108-1).
- 2026-12-08: **bug** os testes link-only viam os dados reais do KACTL.
  **Causa:** `isolate: false` divide o cache de módulos, e o `vi.mock` não
  alcançava um `KactlScreen` já importado; a carga só mudava quais arquivos
  caíam no mesmo worker. **Teste:**
  `tests/regressions/T110-kactl-link-flake.test.ts`.
- Correção: `KactlScreen` ganhou a prop `data` (padrão: o KACTL importado) e o
  teste link-only a usa no lugar do `vi.mock`, com as mesmas asserções
  (ADR-T110-1). O `= {}` do parâmetro saiu: impedia o `createElement` de
  inferir as props.
- A branch parte da `main`; o commit que criou esta nota veio da
  `task/T93-shared-challenge` por cherry-pick.
- Passo 6 não gerou commit: nada mudou, e os limiares de cobertura ficaram
  como estavam.
- Gates: `npm run check`, `npm run coverage` (315 arquivos, 5973 testes),
  `npm run test:fuzz` (350 testes) e `tests/e2e/kactl.spec.ts` (5) verdes. O
  E2E completo não rodou (mudança restrita a uma tela, ADR-0003).
