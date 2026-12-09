---
id: T122
title: Limite de 1 GiB e 1 CPU nos comandos do projeto
status: in-progress
wave: 0
branch: fix/resource-limits
depends_on: []
adrs: ["[[ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU]]"]
tags: [task]
---

# T122 Limite de 1 GiB e 1 CPU nos comandos do projeto

## Goal

O PC do dono travou em 2026-12-09 durante uma cobertura do Vitest rodando
sem limite. Depois desta task, todo comando do projeto lançado por `npm run`
ou `npx` roda com no máximo 1 GiB de memória (sem swap) e uma CPU. Isso vale
para o dono, os agentes, o batch e a CI. O lint passa a rodar em lotes que
cabem nesse limite (decisões do dono, 2026-12-10).

## Spec

- **AC-1** O `.npmrc` define `script-shell` como `scripts/limit-shell.sh`,
  que é executável. *Teste:* `tests/limits.test.ts`
  (`npmrc runs every script through the limit shell`).
- **AC-2** O `limit-shell.sh` roda o comando com:
  - uma CPU e heap do Node de 768 MB;
  - `POPIS_LIMITED=1`; quando essa variável já existe, o comando roda direto,
    sem novo escopo, porque os `npm run` aninhados ficam no escopo de fora;
  - o mesmo código de saída do comando;
  - `MemoryMax=1G`, sem swap, quando o `systemd-run --user` existe. Sem ele
    (CI, sandbox), restam só a CPU e o heap, com um aviso.

  *Testes:* `tests/limits.test.ts`:
  - `limit shell runs the command on one cpu with a capped node heap`;
  - `limit shell keeps the exit code`;
  - `limit shell runs nested commands in the same scope`;
  - `limit shell caps memory at 1 GiB without swap when systemd-run exists`.
- **AC-3** O Vitest usa `maxWorkers: 1` e o Playwright usa `workers: 1`.
  *Teste:* `tests/limits.test.ts` (`test runners use a single worker`).
- **AC-4** `npm run lint` é `node scripts/lint.mjs`. O script roda o ESLint
  em lotes, um processo por vez. Cada pasta de `src/`, cada pasta de
  primeiro nível e o grupo dos arquivos soltos da raiz e de `src/` formam
  uma unidade, que nunca é dividida. As unidades se juntam, em ordem, em
  lotes de até 160 arquivos; uma unidade maior que isso fica sozinha. Cada
  arquivo lintável aparece em exatamente um lote, e a saída é diferente de
  zero se algum lote falhar. *Testes:* `tests/limits.test.ts`:
  - `lint batches keep folders whole and fill up to the cap`;
  - `lint script runs the batches`.

## Out of scope

- Limitar a sessão inteira do batch (agente + comandos) num cgroup. O dono
  escolheu só os comandos npm.
- Comandos rodados fora do npm (`node scripts/x.mjs` direto, `gdb`, `g++`).

## Files owned

- `.npmrc`, `scripts/limit-shell.sh`, `scripts/lint.mjs`, `scripts/lint.d.mts`,
  `package.json`
- `vite.config.ts`, `playwright.config.ts`
- `tests/limits.test.ts`
- `AGENTS.md`, `docs/decisions/ADR-T122-1 …`, esta nota

## Subtasks (one commit each)

- [ ] spec — `docs(T122): …`
- [ ] tests — `test(T122): …`
- [ ] behaviour — `feat(T122): …`
- [ ] quality — `chore(T122): …`
- [ ] docs — `docs(T122): …`

## Log

- 2026-12-10 — Pedido do dono, depois de o PC travar durante a T53. Ele
  escolheu impor o limite nos comandos npm, e não só nas sessões de agente,
  e dividir o lint por pasta. Sem passo de modelos: não há tipos novos.
- 2026-12-10 — Spec revisto antes do comportamento. Um lote por pasta fez
  26 processos e levou 10 min 33 s, porque cada processo recarrega o
  projeto TypeScript; o pico foi de 938 MB, com o lote `src/ui` de 160
  arquivos. As pastas continuam inteiras, mas as pequenas agora se juntam em
  lotes de até 160 arquivos. A declaração `scripts/lint.d.mts` entra em
  *Files owned* para que o `tsc` aceite o import do teste.
