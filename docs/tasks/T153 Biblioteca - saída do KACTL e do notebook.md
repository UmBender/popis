---
id: T153
title: Biblioteca - saída do KACTL e do notebook
status: todo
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
  - saem `src/ref/kactl/` e a aba KACTL da Referência;
  - o link `#kactl/...` leva à Biblioteca, no verbete equivalente quando há
    um, e à capa quando não há;
  - a tabela de equivalência fica em `src/lib/kactlRedirect.ts`.

  *Teste:* `src/ui/RefScreen.test.tsx` e `src/lib/kactlRedirect.test.ts`.
- **AC-2** — **Notebook removido:** saem os dados do gempro-notebook de
  `src/typing/notebook/`. O treino continua com a fonte da T152.
- **AC-3** — **Guarda preservada:** a guarda contra cópia (T145) continua
  passando só com a impressão digital, sem os dados de origem.
  *Teste:* `src/lib/guard/guard.test.ts`.
- **AC-4** — **Registro:** `ADR-T153-1` substitui (`supersedes`) o ADR-T63-1, o
  ADR-T69-1 e o ADR-T48-1. Os testes do KACTL e do notebook saem junto com o
  código que testam. Não é afrouxar teste, e o motivo vai no *Log*.
- **AC-5** — **Peso:** o bundle perde os cerca de 504 kB do KACTL. *Teste:*
  medir antes e depois e registrar no *Log*.
- **AC-6** — **Navegador:** `tests/e2e/kactl.spec.ts` dá lugar a um caso de
  redirecionamento em `tests/e2e/library.spec.ts`. Os demais specs passam.

## Out of scope

- Os links para a documentação oficial e a agenda de contests (continuam).

## Files owned

- `src/ref/kactl/` (remoção), `src/ui/KactlScreen*` (remoção),
  `src/ui/RefScreen.tsx`, `src/ui/RefScreen.test.tsx`
- `src/typing/notebook/` (dados), `src/lib/kactlRedirect.ts`,
  `src/lib/kactlRedirect.test.ts`
- `tests/e2e/kactl.spec.ts` (remoção), `tests/e2e/library.spec.ts`
- `docs/decisions/ADR-T153-1 *.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T153): specify KACTL and notebook removal`
- [ ] tests — `test(T153): add failing tests for KACTL and notebook removal`
- [ ] models — `feat(T153): add KACTL and notebook removal types`
- [ ] behaviour — `feat(T153): implement KACTL and notebook removal`
- [ ] quality — `chore(T153): …`
- [ ] docs — `docs(T153): record KACTL and notebook removal log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
