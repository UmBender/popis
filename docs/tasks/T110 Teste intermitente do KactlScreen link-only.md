---
id: T110
title: Teste intermitente do KactlScreen link-only
status: todo
wave: 0
branch: fix/kactl-link-flake
depends_on: []
adrs: []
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

## Log

- 2026-12-08: nota criada (ADR-T108-1).
