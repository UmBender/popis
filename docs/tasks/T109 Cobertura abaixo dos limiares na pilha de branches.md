---
id: T109
title: Cobertura abaixo dos limiares na pilha de branches
status: review
wave: 0
branch: fix/coverage-thresholds
depends_on: []
adrs: []
tags: [task]
---

# T109 Cobertura abaixo dos limiares na pilha de branches

## Goal

`npm run coverage` volta a passar na pilha de branches ainda não integrada,
sem baixar nenhum limiar, antes de ela ir para a `main`.

## Bug

Achado em 2026-12-08 ao conferir a T93. A base dela,
`task/T96-contest-prep-pages` (`143b519`), já reprova; a `main`
(`f10b93b`) passa. Não foi medido qual task da pilha introduziu cada falha.

- **Reproduzir:** `git switch task/T96-contest-prep-pages` e
  `npm run coverage`.
- **Esperado:** todos os limiares de `vite.config.ts` atendidos.
- **Obtido:**

| Pasta | Métrica | Obtido | Limiar |
|-------|---------|--------|--------|
| `src/regex` | linhas | 99,69% | 100% |
| `src/regex` | desvios | 97,6% | 98% |
| `src/stats` | funções | 98,4% | 100% |
| `src/stats` | instruções | 99,58% | 100% |
| `src/ui` | linhas | 99,57% | 100% |
| `src/ui` | funções | 99,45% | 100% |
| `src/ui` | instruções | 99,6% | 100% |
| `src/ui` | desvios | 96,65% | 97% |

Arquivos incompletos nessas pastas: `regex/check.ts`, `regex/levels.ts`,
`regex/drill/generate.ts`, `regex/drill/ler.ts`, `stats/recommend.ts`,
`ui/App.tsx`, `ui/regex/LearnDrill.tsx`, `ui/regex/PracticeDrill.tsx`,
`ui/shell/History.tsx` e `ui/shell/KindsDetails.tsx` (0%; conferir se ainda
é usado antes de testar).

## Spec

- **AC-1** — `npm run coverage` passa sem mudar limiares. *Test:*
  `regex/errors.test.ts`, `stats/recommend.test.ts` (*event routing*),
  `ui/shell/History.test.tsx`, `ui/App.navigation.test.tsx`.
- **AC-2** — `ui/shell/KindsDetails.tsx`, sem nenhum uso, é removido.
  *Test:* `tsc --noEmit`.

## Files owned

- os quatro arquivos de teste do AC-1
- `src/ui/shell/KindsDetails.tsx`

## Out of scope

- A queda adicional em `src/ui` causada pela própria T93 (linhas 99,45%,
  desvios 96,42%): é da feature e se corrige na branch dela.

## Log

- 2026-12-08: nota criada (ADR-T108-1). A branch `fix/coverage-thresholds`
  deve partir da pilha, não da `main`.
- 2026-12-08: não há commit vermelho de testes nem passos de modelos e
  comportamento: o código já existia, e o que falhava era o gate de
  cobertura. `main` trazida para a branch por merge. `npm run check` e
  `npm run coverage` verdes (6182 testes).
