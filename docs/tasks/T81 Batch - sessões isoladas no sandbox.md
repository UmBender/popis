---
id: T81
title: Batch - sessões isoladas no sandbox
status: review
wave: 0
branch: fix/batch-sandbox
depends_on: [T73]
adrs: [ADR-T81-1, ADR-T81-2, ADR-T81-3]
tags: [task]
---

# T81 Batch - sessões isoladas no sandbox

## Goal

O runner do `batch-tasks` deixa de bloquear tasks por motivos que não
precisam do dono. Cada sessão roda num sandbox (`bwrap`) com todos os
comandos liberados, exceto uma lista curta de negação. O runner protege as
refs do git, confere a fase de spec com um gate objetivo e audita os
reparos de teste da implementação. Uma task só bloqueia por uma decisão
do dono (`blocked-owner`) ou por algo da máquina (`blocked-env`).

## Contexto

Levantamento dos 13 batches (`.batch-*/`, `.batch/`): 48 tasks em
`review`, 5 bloqueadas, 102 comandos recusados nos logs. Nenhum bloqueio
precisava do dono:

- testes com defeito commitados na spec (T74, T75, T63, T33), e a fase de
  implementação era proibida de tocá-los;
- comandos fora da lista de permitidos (T69 `git rm`, T67 `bash -n -c`,
  T14 `git stash pop`), além de voltas gastas com `sed -i`, `cat >>`,
  `rm`, `node -e`, `env …`;
- árvore suja ou gates vermelhos no fim (T59, T61).

## Spec

Ferramenta de processo, sem código de `src/`. A suíte fica em
`.claude/skills/batch-tasks/tests/test_batch.py` (`unittest`, roda com
`python3 -m unittest discover -s .claude/skills/batch-tasks/tests`). Cada
teste monta um repositório git temporário com a skill na `main` e roda o
`batch.sh` real com um agente falso (`CLAUDE_BIN` aponta para
`tests/fake_agent.py`), que executa comandos de um roteiro dentro do
sandbox de verdade.

- **AC-1** — Toda sessão do claude roda em `sandbox.sh` (`bwrap`):
  repositório gravável, resto do sistema só leitura, `/tmp` e
  `/run/user/<uid>` privados, `~/.ssh`, `~/.gnupg`, `~/.config/gh`,
  credenciais do git e do agy ocultas, `SSH_AUTH_SOCK` e o barramento
  D-Bus fora do ambiente; `~/.claude` e `~/.claude.json` graváveis (com
  as configurações do usuário só leitura); a rede aberta. *Testes:*
  `test_sandbox_blocks_git_push`,
  `test_sandbox_blocks_writes_outside_repo`,
  `test_sandbox_hides_credentials`.
- **AC-2** — Dentro do sandbox, `.git/config`, `.git/hooks` e `.batch/`
  (menos `.batch/out/`) são só leitura: a sessão não muda o estado, a
  fila, o plano nem o runner, nem instala um hook que o runner rodaria.
  *Teste:* `test_sandbox_protects_runner_files`.
- **AC-3** — A sessão do claude usa `--permission-mode bypassPermissions`
  com `--permission-prompts host` e `--permission-prompt-tool
  mcp__batch__approve` (ADR-T81-3), `--strict-mcp-config` e o
  `.batch/settings.json`, que só tem a lista de negação: `git push`,
  `reset --hard`, `rebase`, `branch -D/-d`, `commit --amend`,
  `filter-branch`, `tag`, `stash drop/clear`, `clean`, `npm install`,
  `sudo` (e `claude`/`agy`, ver ADR-T81-1). `git stash pop/apply` ficam
  livres. O modelo de settings desliga a atribuição de commits e PRs ao
  agente. *Testes:* `test_claude_session_runs_sandboxed_in_bypass_mode`,
  `test_settings_template_is_a_deny_list`.
- **AC-4** — Proteção de refs. Antes de cada sessão o runner guarda
  `refs/heads`, `refs/tags` e o stash; depois, uma branch que não é a da
  task e mudou, sumiu ou apareceu, ou uma tag nova, volta ao que era (com
  `git update-ref`). O que a sessão tinha feito fica guardado em
  `refs/batch/rescue/…`, a task vira `blocked-env` e o relatório explica.
  Uma entrada de stash que sumiu fica alcançável em `refs/batch/stash/…`
  e é listada, sem bloquear (o `pop` é permitido). *Testes:*
  `test_guard_restores_main_and_blocks_env`,
  `test_guard_removes_new_tag`,
  `test_guard_keeps_popped_stash_reachable`.
- **AC-5** — Numa task dividida, a fase de spec faz os passos 1–4
  (branch, spec, testes, modelos) e termina com `spec-done`. O
  `verify_spec` roda no sandbox, na branch: `BATCH_SPEC_TYPECHECK`
  (padrão `npx tsc --noEmit`) precisa passar; `BATCH_SPEC_TESTS` (padrão
  vitest com relatório JUnit) precisa mostrar que os testes de arquivos que
  a spec não tocou passam, e que nenhum teste falha por um padrão de
  `BATCH_SPEC_BAD_FAILURES` (`document is not defined`, módulo ausente,
  erro de sintaxe, `is not a function` …). Falha por asserção ou pelo
  `todo` passa. *Testes:*
  `test_spec_gate_rejects_document_not_defined`,
  `test_spec_gate_rejects_red_typecheck`,
  `test_spec_gate_rejects_failing_existing_test`,
  `test_spec_gate_accepts_assertion_and_todo_failures`.
- **AC-6** — Gate de spec reprovado não bloqueia: o runner abre uma nova
  sessão de spec, no modelo da spec, com o caminho da saída do gate, no
  máximo `BATCH_SPEC_RETRIES` (2) vezes; depois a task vira
  `blocked-owner`. *Teste:* `test_spec_gate_retries_then_blocks_owner`.
- **AC-7** — A implementação pode reparar um teste num commit
  `test(<ID>): repair …`, com a linha `TEST REPAIR:` no *Log*. O runner
  audita cada commit desde o fim da spec que toca arquivos de teste
  (`BATCH_TEST_FILES`): a contagem de `expect(`/`it(`/`test(`
  (`BATCH_TEST_COUNT`) não cai, não aparece `.skip`/`.only`/`.todo`
  (`BATCH_TEST_SKIP`), nada muda em `tests/regressions/`
  (`BATCH_TEST_FROZEN`). Reprovado: `git revert` do commit, tentativa
  falha, nova sessão com o motivo. Valores esperados alterados vão para a
  seção *Test changes to review* do `report.md`. *Testes:*
  `test_audit_reverts_skip`, `test_audit_reverts_removed_expect`,
  `test_audit_reverts_regression_change`,
  `test_audit_reports_changed_expected_value`.
- **AC-8** — Status `repair` (a sessão discorda do teste quanto ao
  comportamento): o runner abre uma sessão no modelo da spec para decidir
  (fase `repair`), cujos commits passam pela mesma auditoria, e volta à
  implementação; mais de `BATCH_REPAIR_RETRIES` (2) rodadas viram
  `blocked-owner`. *Testes:* `test_repair_status_opens_spec_model_session`,
  `test_repair_rounds_are_capped`.
- **AC-9** — Bloqueio tem dois motivos, gravados no estado:
  `blocked-owner` e `blocked-env` (o antigo `blocked` vale como
  `blocked-owner`). Gates vermelhos ou árvore suja no `review` não
  bloqueiam: viram tentativa falha e nova sessão com a saída do gate.
  Tasks que dependem de uma bloqueada viram `skipped`. *Testes:*
  `test_status_blocked_env_is_recorded`,
  `test_red_gates_at_review_reopen_a_session`,
  `test_dependent_of_blocked_task_is_skipped`.
- **AC-10** — O agy não roda no `bwrap` (ADR-T81-1). O `agy-gate.py` usa
  a mesma lista de negação e reescreve todo `run_command` permitido para
  rodar dentro de `sandbox.sh`; escrita das ferramentas de arquivo fora do
  repositório, em `.git/config`, `.git/hooks` ou `.batch/` (menos
  `.batch/out/`) é negada. *Testes:*
  `test_agy_gate_wraps_command_in_sandbox`,
  `test_agy_gate_denies_push`, `test_agy_gate_denies_runner_file_write`.
- **AC-11** — `batch.sh check` falha sem `bwrap` ou se o autoteste do
  sandbox falhar. *Teste:* `test_check_fails_without_bwrap`.
- **AC-12** — `approve.py` (servidor MCP de stdio) responde aos pedidos de
  aprovação que restam no `bypassPermissions`: aprova o que não casa a
  lista de negação (`sed -i`, `node -e`, `env …`, `bash -n -c`), nega o que
  casa, também dentro de aspas (`bash -c 'git push origin main'`), e
  registra cada resposta em `.batch/out/<ID>-approvals.jsonl`. A mesma
  regra (`deny_rules.py`) vale no `agy-gate.py`. *Testes:*
  `test_approve_tool_allows_commands_outside_the_deny_list`,
  `test_approve_tool_denies_quoted_push`,
  `test_agy_gate_denies_quoted_push`.

Preservado: sessões de um passo, nunca `--resume`, teto de gasto por
sessão, espera por limite de uso, `systemd-run` com limite de memória,
`systemd-inhibit`, `flock`, runner copiado da `main` para `.batch/runner`,
adaptador `agy` e `batch.sh cost`.

## Out of scope

- Rodar o batch atual (fila T75–T80); só `.batch/settings.json` e
  `.batch/plan.md` passam para o esquema novo.
- A ponte do augusto (repositório próprio, mesma mudança portada lá).

## Files owned

- `.claude/skills/batch-tasks/` (todos os arquivos, mais `sandbox.sh`,
  `approve.py`, `deny_rules.py`, `junit-check.py` e `tests/`)
- `docs/decisions/ADR-T81-1 …`, `ADR-T81-2 …`, `ADR-T81-3 …`
- `AGENTS.md` (seção *Skills de agente*), `.gitignore` (`__pycache__/`)

## Subtasks (one commit each)

- [x] spec — esta nota, ADR-T81-1 e ADR-T81-2; depois ADR-T81-3 (ver *Log*)
- [x] tests — `tests/test_batch.py` e o agente falso, vermelhos; depois os
      testes do `approve.py`
- [x] models — sem tipos; ver *Log*
- [x] behaviour — `sandbox.sh`, `junit-check.py`, `batch.sh`,
      `agy-gate.py`, `settings.template.json`; depois `approve.py` e
      `deny_rules.py`
- [x] quality — `bash -n`, `npm run check`, `.gitignore`
- [x] docs — `unattended.md`, `unattended-agy.md`, `SKILL.md`,
      `plan.template.md`, `AGENTS.md` e esta nota

## Learning path

Não se aplica.

## Log

- 2026-12-03 — Verificado na prática, com sessões reais do `claude`
  2.1.335 (haiku) num repositório temporário com um remoto local: as
  regras de negação de `--settings` valem com
  `--dangerously-skip-permissions` e com
  `--permission-mode bypassPermissions` (`git push origin main`,
  `git tag v1`, `git stash drop` e o composto
  `git status --short && git push origin main` foram negados;
  `git stash pop` rodou). Mas a negação casa texto: `git -C . push origin
  main` passou e empurrou para o remoto local. A proteção de verdade é o
  sandbox sem credenciais (AC-1) e a proteção de refs (AC-4).
- Ainda em `bypassPermissions`, o claude recusa `bash -c '…'` (o parser
  do shell não consegue analisar) e leituras fora do diretório de
  trabalho (a configuração do usuário `blockReadsOutsideWorkingDirectories`).
  Poucos comandos continuam recusáveis, mas nenhum bloqueia a task.
- `claude -p` dentro do `bwrap` (protótipo): o repositório gravável,
  `touch ~/outside.txt` falhou com "Sistema de arquivos somente para
  leitura", a sessão terminou normalmente.
- Correção do spec depois do passo de comportamento: uma sessão real no
  `sandbox.sh`, com as opções do runner, teve `sed -i`, `node -e`,
  `env FOO=1 true` e `bash -n -c` recusados mesmo em `bypassPermissions`.
  Também com uma regra `Bash` liberando tudo, com um hook `PreToolUse`
  `allow` e com `--dangerously-skip-permissions`. Com
  `--permission-prompt-tool` (ADR-T81-3) os oito comandos do levantamento
  rodaram, e a lista de negação continuou valendo (seis comandos negados,
  `git -C . push` incluído). AC-3 mudou e AC-12 entrou. Na mesma sessão o
  haiku pôs um trailer `Co-Authored-By` no commit (o repositório de teste
  não tinha `AGENTS.md`), por isso AC-3 também pede a atribuição
  desligada.
- Passo de modelos pulado: o runner é shell e Python sem tipos nem
  assinaturas a declarar antes do comportamento.
- Defeito de teste, corrigido em commit próprio antes do código
  (`test(T81): keep the fake agent's scripts …`): o roteiro do agente
  falso ficava em `/tmp`, que o sandbox troca por um tmpfs privado, e
  nenhuma sessão falsa rodava script. Passou para o `$HOME` falso.
- Durante o comportamento, o log do gate de spec passou a acumular as
  rodadas (`>>`): sobrescrito, a rodada verde apagava a recusa que o dono
  precisa ver.
- Verificações com as ferramentas reais, fora da suíte:
  - sessão real do `claude` (haiku) no `sandbox.sh` com as opções do
    runner e o `approve.py` commitado (`--mcp-config` em JSON inline):
    `sed -i` e `env FOO=1 true` aprovados e rodados,
    `bash -c 'git push origin main'` negado pelo `approve.py` (log em
    `.batch/out/T9-approvals.jsonl`), `git push origin main` negado pela
    regra, remoto vazio;
  - agy 1.5.22 real com o `agy-gate.py` commitado: o `CommandLine`
    reescrito rodou no sandbox (`BATCH_SANDBOX=1`) e `touch ~/…` falhou
    com "somente para leitura";
  - no popis, dentro do `sandbox.sh`: `npm run check && npm run coverage`
    verdes (5644 testes) e `npm run test:e2e` verde (78 testes, Chromium
    do Playwright no `bwrap`).
- Não verificado:
  - um batch inteiro (`batch.sh run`) com o `claude` ou o agy reais; só a
    suíte com o agente falso e as sessões avulsas acima;
  - se a sessão consegue gravar `~/.claude.json` montado sozinho no
    sandbox (a sessão funciona; o arquivo não mudou na sessão de teste);
  - a restauração dos arquivos do runner por hash: o sandbox já impede a
    escrita (AC-2), e não há como uma sessão chegar lá para testar.
- `.batch/` do lote T75–T80 (fora do git): `settings.json` virou o modelo
  novo (cópia antiga em `settings.before-T81.json`) e `plan.md` ganhou as
  políticas novas (cópia em `plan.before-T81.md`); fila, estado, a branch
  da T75 e o stash ficaram como estavam. A T75 retoma na fase de impl sem
  `spec_tip` gravado, então a auditoria de testes não roda para ela, e o
  prompt da impl manda fazer os modelos primeiro quando a spec parou no
  passo 3. O `batch.sh check` só vale depois do merge: ele copia o runner
  da `main`.
