---
id: T135
title: Tokens de fonte inexistentes no CSS
status: in-progress
branch: fix/undefined-font-tokens
depends_on: []
adrs: []
tags: [task]
---

# T135 Tokens de fonte inexistentes no CSS

## Goal

Todo `var(--token)` usado em `src/` aponta para um token que existe, e um
teste impede que o erro volte.

## Bug

- **Como reproduzir:** `src/ui/app.css` usa `var(--text-xs)` em
  `.shell-drill-file code` (achado na T54) e `var(--text-base)` em
  `.vim-lesson-modal h3`. Nenhum dos dois é declarado; a escala de
  `src/ui/scale.css` tem só `sm`, `md`, `lg`, `xl` e `xxl`.
- **Esperado:** o código do arquivo no Shell é menor que o texto, e o título
  da janela da aula do Vim usa o tamanho médio.
- **Obtido:** a declaração é inválida e o texto fica no tamanho herdado.

## Spec

- **AC-1** — todo `var(--x)` sem valor alternativo usado em arquivos `.css`,
  `.ts` e `.tsx` de `src/` tem uma declaração `--x` em `src/` (CSS ou estilo
  inline do React). A falha lista o arquivo e o token.
  *Teste:* `tests/regressions/T135-undefined-css-tokens.test.ts`
  ("every css variable used in src is declared").
- **AC-2** — `.shell-drill-file code` usa `--text-sm` e
  `.vim-lesson-modal h3` usa `--text-md`.
  *Teste:* no mesmo arquivo ("shell file code and vim lesson heading use
  declared font sizes").

## Out of scope

- Criar tokens novos ou mudar a escala de fontes.

## Files owned

- `src/ui/app.css`
- `tests/regressions/T135-undefined-css-tokens.test.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T135): specify undefined css token checks`
- [x] tests — `test(T135): add regression test for undefined css tokens`
- [x] models — pulado: não há tipos
- [ ] behaviour — `fix(T135): …`
- [ ] quality — `chore(T135): …`
- [ ] docs — `docs(T135): …`

## Log

- 2026-12-16 — task criada a partir do bug anotado no *Log* da T54; o segundo
  token (`--text-base`) foi achado ao conferir o primeiro.
- 2026-12-16 — (batch) spec: `--text-xs` vira `--text-sm` e `--text-base` vira
  `--text-md`, sem tokens novos (decisão do dono no plano). Branch
  `fix/undefined-font-tokens`, a do frontmatter da nota. Passo de modelos
  pulado: não há tipos nem assinaturas.
