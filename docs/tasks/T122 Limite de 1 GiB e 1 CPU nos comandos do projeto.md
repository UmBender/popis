---
id: T122
title: Limite de 1 GiB e 1 CPU nos comandos do projeto
status: review
wave: 0
branch: fix/resource-limits
depends_on: []
adrs: ["[[ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU]]", "[[ADR-T122-2 Sessões de agente com teto de 1,5 GiB]]", "[[ADR-T122-3 Duas CPUs para os comandos]]"]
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
  - duas CPUs (ADR-T122-3; era uma) e heap do Node de 768 MB;
  - `POPIS_LIMITED=1`; quando essa variável já existe, o comando roda direto,
    sem novo escopo, porque os `npm run` aninhados ficam no escopo de fora;
  - o mesmo código de saída do comando;
  - `MemoryMax=1G`, sem swap, quando o `systemd-run --user` existe. Sem ele
    (CI, sandbox), restam só a CPU e o heap, com um aviso.

  *Testes:* `tests/limits.test.ts`:
  - `limit shell runs the command on two cpus with a capped node heap`;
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

- **AC-5** (ADR-T122-2) Uma sessão de agente inteira (agente + comandos)
  fica em no máximo 1,5 GiB.
  - O `scripts/limited-session.sh <comando>` roda o comando num escopo com
    `MemoryMax=1536M`, `MemoryHigh=1280M`, sem swap e com `POPIS_LIMITED=1`,
    e devolve o código de saída do comando.
  - O `batch.sh run` põe o runner inteiro num escopo igual, por padrão,
    também com `POPIS_LIMITED=1`.

  *Testes:* `tests/limits.test.ts`:
  - `session launcher caps the whole session at 1.5 GiB without swap`;
  - `batch runner caps the whole batch at 1.5 GiB without swap`.
- **AC-6** Dentro de uma sessão limitada (`POPIS_LIMITED=1`), o
  `limit-shell.sh` não abre escopo novo, que escaparia do teto da sessão.
  Ainda assim ele aplica as duas CPUs e o heap de 768 MB, e sobe o
  `oom_score_adj` do comando para 500, para que o kernel mate o comando
  antes do agente. *Teste:* `tests/limits.test.ts` (`limit shell inside a
  session keeps its scope, caps the heap and is killed first`).
- **AC-7** O `.claude/settings.json` roda `scripts/session-limit-check.sh`
  no início de cada sessão do Claude Code. O script avisa quando a sessão
  não está sob um teto de memória de até 1,5 GiB e não imprime nada quando
  está. *Testes:* `tests/limits.test.ts`:
  - `session check warns when the session has no memory cap`;
  - `session check is silent under a cap of at most 1.5 GiB`;
  - `project settings run the session check at start`.

## Out of scope

- Comandos rodados fora do npm (`node scripts/x.mjs` direto, `gdb`, `g++`).

## Files owned

- `.npmrc`, `scripts/limit-shell.sh`, `scripts/lint.mjs`, `scripts/lint.d.mts`,
  `package.json`
- `vite.config.ts`, `playwright.config.ts`
- `tests/limits.test.ts`
- `scripts/limited-session.sh`, `scripts/session-limit-check.sh`,
  `.claude/settings.json`, `.claude/skills/batch-tasks/batch.sh`,
  `.claude/skills/batch-tasks/SKILL.md`
- `AGENTS.md`, `docs/decisions/ADR-T122-1 …`, `ADR-T122-2 …`, esta nota

## Subtasks (one commit each)

AC-1 a AC-4 estão feitos (ver *Log*); AC-5 a AC-7 seguem o mesmo fluxo.


- [x] spec — `docs(T122): …`
- [x] tests — `test(T122): …`
- [x] behaviour — `feat(T122): …`
- [x] quality — `chore(T122): …`
- [x] docs — `docs(T122): …`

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
- 2026-12-10 — Pronta para revisão.
  - **Lotes do lint:** com o teto de 160 arquivos, os 26 grupos viraram 7
    lotes (146, 136, 119, 115, 160, 120 e 72 arquivos). O lint inteiro levou
    5 min 51 s, com pico de 933 MB. A primeira rodada achou um erro real (um
    cast desnecessário no teste novo), corrigido antes do commit.
  - **Gates, já dentro do limite pelo `.npmrc`:**
    - `npm run check` verde em 12 min 03 s: 6405 testes, pico de 936 MB;
    - `npm exec` confirma `memory.max = 1073741824`, `nproc = 1` e
      `POPIS_LIMITED=1`;
    - `npm run test:e2e -- tests/e2e/gdb.spec.ts`: 8/8 com 1 worker.

    Na T53 o e2e completo, com o mesmo limite aplicado à mão, deu 125/125
    em 10 min.
  - **Quality:** passo sem commit próprio, porque o lint e o formato já
    passaram no commit de comportamento.
  - **Pendente fora desta task:** a branch `task/T53-gdb-session` e as
    demais em revisão não têm o `.npmrc`. Elas ficam limitadas depois de
    rebase ou merge com a `main`.
- 2026-12-10 — O dono esclareceu o pedido: durante a implementação de
  tasks, o batch e o planejamento, o consumo total não deve passar de
  1,5 GiB. O teto passa a valer para o agente junto com os comandos que ele
  roda (AC-5 a AC-7, ADR-T122-2). O escopo de 1 GiB por comando continua
  valendo para comandos rodados fora de uma sessão de agente. Status volta
  a `in-progress`.
- 2026-12-10 — AC-5 a AC-7 prontos; volta para revisão.
  - **Testes:**
    - `tests/limits.test.ts`: 14/14;
    - os testes do runner do batch
      (`python3 -m unittest discover -s .claude/skills/batch-tasks/tests`):
      52/52, rodados dentro de `scripts/limited-session.sh`. Pelo
      `npm exec -c` três deles falham, porque as variáveis `npm_config_*`
      vazam para o `npx` do gate; isso vem do jeito de rodar, não da
      mudança.
  - **`npm run check` dentro do teto de sessão**
    (`scripts/limited-session.sh npm run check`): verde em 11 min 46 s,
    6411 testes, pico de 941 MB.
  - **Hook:** o `session-limit-check.sh` avisou nesta sessão, aberta com
    `claude -c` fora do teto, e ficou em silêncio dentro do `npm exec`.
  - **Docs:** `AGENTS.md` e a skill do batch descrevem o teto de 1,5 GiB.
  - **Quality:** passo sem commit próprio, porque o lint e o formato
    passaram no commit de comportamento.
- 2026-12-10 — Pedido do dono: uma CPU a mais, porque o problema não é a
  CPU. Os comandos passam a usar as duas primeiras CPUs permitidas
  (ADR-T122-3). Os workers do Vitest e do Playwright continuam em 1, porque
  um segundo worker dobraria a memória. Status volta a `in-progress`.
- 2026-12-10 — Duas CPUs prontas: `tests/limits.test.ts` 14/14. O
  `scripts/limited-session.sh npm run check` passou verde em 6 min 12 s
  (antes 11 min 46 s), com 6411 testes e pico de 938 MB. Volta para
  revisão.
