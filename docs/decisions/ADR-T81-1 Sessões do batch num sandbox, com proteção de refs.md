---
id: ADR-T81-1
title: Sessões do batch num sandbox, com proteção de refs
status: accepted
kind: decision
date: 2026-12-03
task: T81
builds_on: [ADR-T73-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T81-1 Sessões do batch num sandbox, com proteção de refs

## Context

As sessões do `batch-tasks` rodavam com `--permission-mode dontAsk` e uma
lista de comandos permitidos em `.batch/settings.json`. Nos 13 batches do
popis, os logs registram 102 comandos recusados. Três tasks bloquearam
por um comando fora da lista (T69 `git rm`, T67 `bash -n -c`, recusado
mesmo com a regra presente, T14 `git stash pop`), e muitas sessões gastaram
voltas procurando outro caminho para `sed -i`, `cat >>`, `rm` de arquivo
temporário, `node -e` e `env …`. A lista protegia pouco: ela casa texto, e
o que importa proteger é a `main` sem push (12 commits à frente de
`origin` hoje), as credenciais e os arquivos do próprio runner.

Medido com sessões reais do `claude` 2.1.335: as regras `deny` valem com
`--dangerously-skip-permissions` e com `--permission-mode
bypassPermissions`, também em comandos compostos, mas
`git -C . push origin main` escapou da regra `Bash(git push *)` e empurrou
para um remoto local.

## Decision

1. **Sandbox em vez de lista de permitidos.** Toda sessão do claude roda
   em `sandbox.sh`, um `bwrap`:
   - o repositório gravável e o resto do sistema só leitura;
   - `/tmp` e `/run/user/<uid>` privados (sem D-Bus, keyring e agente
     SSH), `SSH_AUTH_SOCK` e `DBUS_SESSION_BUS_ADDRESS` fora do ambiente;
   - `~/.ssh`, `~/.gnupg`, `~/.config/gh`, `~/.git-credentials`,
     `~/.netrc` e as credenciais do agy (`~/.gemini`,
     `~/.config/antigravity`) ocultos, para que um push seja impossível;
   - `~/.claude` e `~/.claude.json` graváveis, com as configurações do
     usuário (`settings.json`, `CLAUDE.md`, `skills`, `agents`,
     `commands`, `hooks`, `plugins`) só leitura;
   - `.git/config`, `.git/hooks` e `.batch/` (menos `.batch/out/`) só
     leitura: a sessão não muda o estado, a fila, o plano ou o runner, nem
     deixa um hook ou um `core.fsmonitor` que o runner rodaria fora do
     sandbox. O runner também chama o git com `core.hooksPath=/dev/null`;
   - a rede aberta, porque a API precisa dela.
2. **Tudo liberado dentro do sandbox, menos uma lista curta de negação**:
   `git push` (também `git -C … push`), `reset --hard`, `rebase`,
   `branch -D/-d`, `commit --amend`, `filter-branch`, `tag`,
   `stash drop/clear`, `clean`, `npm install` (e `i`, `ci`, `uninstall`,
   `update`), `sudo`, e `claude`/`agy`: uma sessão aninhada gastaria fora
   do teto da sessão. `git stash pop/apply` ficam livres. A sessão usa
   `--permission-mode bypassPermissions --permission-prompts none`.
3. **Os gates do runner rodam no mesmo sandbox** (`BATCH_VERIFY`, gate
   de spec): a sessão pode mudar `package.json`, e o runner não roda o que
   ela escreveu fora do sandbox.
4. **Proteção de refs pelo runner.** Antes de cada sessão o runner guarda
   `git for-each-ref refs/heads refs/tags` e a lista do stash. Depois:
   - uma branch que não é a da task e mudou, sumiu ou apareceu, ou uma tag
     nova, volta ao que era com `git update-ref`; o que a sessão fez fica
     em `refs/batch/rescue/<ID>-<n>/…`, a task vira `blocked-env` e o
     relatório explica;
   - uma entrada de stash que sumiu fica alcançável em
     `refs/batch/stash/<sha>` e é listada no relatório, sem bloquear (o
     `pop` é permitido e não dá para distingui-lo de um `drop`);
   - `.batch/state`, `.batch/queue`, `.batch/settings.json`,
     `.batch/plan.md` e `.batch/requires` são conferidos por hash e
     restaurados de uma cópia se mudarem (o sandbox já impede; é a segunda
     barreira);
   - no começo de cada `run`, um `git bundle` de todas as refs vai para
     `.batch/backup.bundle`, que a sessão não pode apagar.
5. **O agy não roda no `bwrap`.** Ele guarda o login no keyring do
   sistema, que só se alcança pelo D-Bus da sessão, e expor o D-Bus dentro
   do sandbox o anula (o `systemd --user` inicia processos fora dele). O
   `agy-gate.py` passa a usar a mesma lista de negação e reescreve cada
   `run_command` permitido para rodar dentro de `sandbox.sh`
   (`OverwriteArgs` do hook, com `BypassSandbox`, porque o sandbox do
   próprio agy monta `.git` só leitura). As ferramentas de arquivo do agy
   continuam fora: o gate nega escrita fora do repositório, em
   `.git/config`, `.git/hooks` e em `.batch/` (menos `.batch/out/`).

## Alternatives considered

- **Manter a lista de permitidos e só ampliá-la.** Cada batch acha um
  comando novo; a lista nunca fecha e não protege o que importa.
- **`--dangerously-skip-permissions` sem sandbox.** A negação casa texto
  (`git -C . push` passou); sem sandbox, nada impede o push nem a escrita
  fora do repositório.
- **Sandbox embutido do Claude Code.** Isola só a ferramenta Bash; as
  ferramentas de arquivo e os gates do runner ficariam fora.
- **Montar `.git` só leitura.** Impede o commit, que é o trabalho da
  sessão.
- **agy dentro do `bwrap` com o D-Bus exposto.** O D-Bus permite iniciar
  processos fora do sandbox; não isola nada.

## Consequences

As sessões param de gastar voltas e de bloquear por comando recusado. O
`claude` ainda recusa, mesmo em `bypassPermissions`, `bash -c '…'` (o
parser do shell não analisa) e leituras fora do diretório de trabalho,
quando a configuração do usuário `blockReadsOutsideWorkingDirectories`
está ligada. O runner passa a exigir `bwrap` (`batch.sh check` falha sem
ele). Fica um risco residual: a sessão pode escrever em `~/.claude.json`,
que guarda servidores MCP de sessões interativas futuras; um modelo
descuidado não faz isso, mas um hostil poderia. As credenciais da conta do
claude ficam legíveis dentro do sandbox, porque a sessão precisa delas.

## Rollback plan

Reverter os commits da T81 em `.claude/skills/batch-tasks/` (volta a lista
de permitidos e `dontAsk`), regravar `.batch/settings.json` a partir do
`settings.template.json` antigo e marcar este ADR como `reverted` com um
ADR `kind: rollback`.
