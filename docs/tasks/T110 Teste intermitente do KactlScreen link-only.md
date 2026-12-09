---
id: T110
title: Teste intermitente do KactlScreen link-only
status: in-progress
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

- [ ] Teste de regressão vermelho
- [ ] Prop `data` em `KactlScreen`
- [ ] Teste link-only sem `vi.mock`
- [ ] Gates

## Log

- 2026-12-08: nota criada (ADR-T108-1).
