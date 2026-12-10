---
id: T124
title: GDB - hora errada nos eventos da Sessão
status: in-progress
branch: task/T124-gdb-session-event-time
depends_on: []
adrs: []
tags: [task]
---

# T124 GDB - hora errada nos eventos da Sessão

## Goal

Os eventos `gdb.session` guardam a hora do relógio de parede, como os dos
outros treinos.

## Spec

Bug achado durante a T28, já presente na `main` (T53).

- **Como reproduzir:** GDB → Sessão → Começar → Responder. Ler o evento
  `gdb.session` gravado.
- **Esperado:** `at` e o `now` de `recordEvents` vêm de `clock.wallTime()`.
- **Obtido:** `src/ui/gdb/SessionDrill.tsx`, em `submit`, usa `clock.now()`
  (`performance.now()` no app), que serve só para medir a duração. O evento
  fica datado perto de 1970 e entra na compactação diária e nos cálculos
  de recência (Evolução, Treino do dia) como um treino antigo.
- **AC-1** — a sessão respondida grava o evento com a hora de
  `clock.wallTime()`. Teste de regressão em
  `tests/regressions/T124-gdb-session-event-time.test.tsx`, com um relógio
  falso em que `now()` e `wallTime()` diferem. Casos:
  - `Sessão answered stamps the gdb.session event with wall time` (o `at`
    é o `wallTime()` da resposta, e a duração continua vindo de `now()`);
  - `Sessão answered applies retention from wall time` (o `now` de
    `recordEvents` é o `wallTime()`: um evento antigo já gravado sai dos
    eventos crus).

## Out of scope

- Migrar os eventos já gravados com a hora errada (decidir na task).

## Files owned

- `src/ui/gdb/SessionDrill.tsx`
- `tests/regressions/T124-gdb-session-event-time.test.tsx`
- `vite.config.ts` (só o `include` dos testes)

## Subtasks

- [ ] Spec
- [ ] Teste de regressão (vermelho)
- [ ] Correção em `submit`
- [ ] Qualidade (`npm run check`)
- [ ] Docs

## Log

- 2026-12-09 — registrada durante a T28.
- 2026-12-10 — decisão do dono: corrigir só a gravação. Os eventos já
  gravados com a hora errada **não são migrados**.
- 2026-12-10 — UNATTENDED CHOICE: o `include` do Vitest só pegava
  `tests/**/*.test.ts`, então o teste `.tsx` do AC-1 nunca rodaria. O
  `include` passou a `tests/**/*.test.{ts,tsx}` no commit do teste.
- 2026-12-10 — passo 4 (modelos) pulado: não há tipos nem assinaturas
  novos.
