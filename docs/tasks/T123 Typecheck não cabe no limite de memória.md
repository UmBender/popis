---
id: T123
title: Typecheck não cabe no limite de memória
status: review
wave: 0
branch: fix/typecheck-memory
depends_on: [T122]
adrs: ["[[ADR-T123-1 Comandos isolados no teto de 1,5 GiB com heap de 1 GiB]]"]
tags: [task]
---

# T123 Typecheck não cabe no limite de memória

## Goal

Depois de integrar a T48 e a T53 na `main` (2026-12-10), o `npm run
typecheck` morre por falta de heap dentro do limite da T122.

- **Como reproduzir:** `npm run typecheck` na `main` em `cd22ecf`.
- **Esperado:** `tsc --noEmit` termina sem erros.
- **Obtido:** `FATAL ERROR: Ineffective mark-compacts near heap limit`, com
  o heap em cerca de 755 MB de 768 MB.

Medido dentro do teto de sessão de 1,5 GiB: com heap de 1024 MB, o `tsc`
termina em 49 s com pico de 938 MB; com 1200 MB, em 41 s com pico de
968 MB. O teto real do dono é 1,5 GiB no total (ADR-T122-2). Por isso o
escopo de um comando isolado passa de 1 GiB para 1,5 GiB, e o heap padrão
do Node passa de 768 MB para 1024 MB.

## Spec

- **AC-1** O `limit-shell.sh` usa heap de 1024 MB e, fora de uma sessão,
  abre um escopo com `MemoryMax=1536M`, sem swap. *Testes:*
  `tests/limits.test.ts`:
  - `limit shell runs the command on two cpus with a capped node heap`;
  - `limit shell caps memory at 1.5 GiB without swap when systemd-run exists`;
  - `limit shell inside a session keeps its scope, caps the heap and is
    killed first`.
- **AC-2** Regressão: `npm run typecheck` termina dentro do limite. *Teste:*
  `tests/regressions/T123-typecheck-memory.test.ts`. Ele não roda o `tsc`
  inteiro (seriam 50 s na suíte): confere que o heap dado pelo limite cobre
  os 1024 MB medidos.

## Files owned

- `scripts/limit-shell.sh`, `tests/limits.test.ts`,
  `tests/regressions/T123-typecheck-memory.test.ts`
- `AGENTS.md`, `docs/decisions/ADR-T123-1 …`, esta nota

## Subtasks (one commit each)

- [x] spec — `docs(T123): …`
- [x] tests — `test(T123): …`
- [x] behaviour — `fix(T123): …`
- [x] docs — `docs(T123): …`

## Log

- 2026-12-10 — Bug achado durante a integração das branches em revisão.
  Ele vem da T122, que já está fechada, e por isso ganhou task própria.
  Sem passo de modelos.
- 2026-12-10 — Corrigido.
  - **Causa:** o heap de 768 MB do ADR-T122-1 não cobre o `tsc` depois que
    a T48 (`notebook.json`, 160 KB) e a T53 entraram.
  - **Correção:** heap de 1024 MB e escopo isolado de 1,5 GiB
    (ADR-T123-1). O teste de regressão
    `tests/regressions/T123-typecheck-memory.test.ts` ficou vermelho antes
    da correção. O commit `test(T123): type the environment …` corrige o
    tipo do `env` nesse teste, sem mudar o que ele confere.
  - **Gates:** `npm run check` verde em 6 min 40 s, com 6648 testes e pico
    de 1,09 GB.
