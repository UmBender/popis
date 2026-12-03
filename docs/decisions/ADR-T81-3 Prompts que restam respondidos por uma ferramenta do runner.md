---
id: ADR-T81-3
title: Prompts que restam respondidos por uma ferramenta do runner
status: accepted
kind: decision
date: 2026-12-03
task: T81
builds_on: [ADR-T81-1]
amends: [ADR-T81-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T81-3 Prompts que restam respondidos por uma ferramenta do runner

## Context

O ADR-T81-1 rodava as sessões em `--permission-mode bypassPermissions
--permission-prompts none`, contando que o modo liberasse tudo menos a
lista de negação. Medido com sessões reais do `claude` 2.1.335 (haiku)
dentro do `sandbox.sh`, não libera. O Claude Code ainda pede aprovação para
alguns comandos, mesmo nesse modo, mesmo com a regra `Bash` liberando tudo
e mesmo com um hook `PreToolUse` respondendo `allow`:

- `sed -i s/hi/ho/ b.txt` ("o script do sed pode ler ou escrever qualquer
  arquivo");
- `node -e '…'` (código inline);
- `env FOO=1 true` (atribuição fora da lista segura);
- `bash -n -c '…'` (o caso da T67).

Com `--permission-prompts none`, todo pedido vira recusa. São justamente
comandos do levantamento que custavam voltas às sessões.

## Decision

1. As sessões do claude usam `--permission-prompts host` com
   `--permission-prompt-tool mcp__batch__approve`. A ferramenta vem de
   `approve.py`, um servidor MCP de stdio (só biblioteca padrão do
   Python), carregado com `--mcp-config` e `--strict-mcp-config`. Assim a
   sessão não carrega os servidores MCP do usuário, que não servem a um
   batch e pesam no contexto.
2. A ferramenta só é chamada para o que pediria aprovação. As regras de
   negação de `.batch/settings.json` são avaliadas antes e nunca chegam a
   ela (medido: `git push`, `git -C . push`, `git tag`, `git stash drop`,
   `git reset --hard`, `npm install` negados nesse modo). Ela aprova o
   resto, porque a sessão está no sandbox. Antes de aprovar, confere a
   lista de negação de novo, incluindo os comandos entre aspas
   (`bash -c 'git push'`), com a mesma regra do `agy-gate.py`. Cada
   resposta vai para `.batch/out/<ID>-approvals.jsonl`.
3. A regra de negação passa para um módulo comum, `deny_rules.py`, usado
   por `approve.py` e por `agy-gate.py`.

## Alternatives considered

- **Regra de permissão `Bash` liberando tudo.** Medido: os quatro comandos
  continuam pedindo aprovação.
- **Hook `PreToolUse` com `permissionDecision: allow`.** Medido: idem.
- **`--dangerously-skip-permissions`.** Medido: `sed -i` também é recusado.
- **Aceitar as recusas.** Mantém as voltas que motivaram a T81.

## Consequences

Os quatro comandos medidos rodam (sessão real: os 8 comandos do
levantamento terminaram com sucesso). O runner ganha mais uma peça
(`approve.py`) e depende do formato do `--permission-prompt-tool`
(`{"behavior": "allow", "updatedInput": …}`); se uma versão do claude
mudar esse formato, a sessão volta a receber recusas, que não bloqueiam a
task. Os servidores MCP do usuário ficam fora das sessões do batch.

## Rollback plan

Voltar `session()` para `--permission-prompts none` sem
`--permission-prompt-tool` e apagar `approve.py`; marcar este ADR como
`reverted` com um ADR `kind: rollback`.
