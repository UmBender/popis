---
id: ADR-T81-2
title: Gate de spec, reparo auditado de testes e dois motivos de bloqueio
status: accepted
kind: decision
date: 2026-12-03
task: T81
builds_on: [ADR-T73-1, ADR-T81-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T81-2 Gate de spec, reparo auditado de testes e dois motivos de bloqueio

## Context

Numa task dividida (`impl=` na fila), uma sessão forte escrevia a spec e
os testes (passos 1–3) e uma mais barata implementava (4–7), proibida de
tocar nos testes. O runner só conferia que a branch tinha dois commits.
Quatro tasks bloquearam por teste com defeito commitado na spec: T74
(falta `// @vitest-environment jsdom`, regex sem dígitos), T75 (drills
inexistentes, acessos "possibly undefined"), T63 (teste que contradiz o
spec), T33 (dado de teste errado). O `AGENTS.md` já permite corrigir um
teste errado num commit `test(<ID>)` próprio; o batch não. Outras duas
(T59, T61) bloquearam por árvore suja ou gates vermelhos no fim, o que uma
sessão nova resolveria. Nenhum dos 5 bloqueios precisava do dono.

## Decision

1. **A spec faz os passos 1–4.** Os modelos (tipos e assinaturas com
   `throw new Error("todo")`) saem da implementação, que faz 5–7. Assim
   os testes compilam e importam o que testam antes de a spec terminar.
2. **Gate objetivo no `spec-done`**, no sandbox, na branch:
   - `BATCH_SPEC_TYPECHECK` (padrão `npx tsc --noEmit`) verde;
   - `BATCH_SPEC_TESTS` (padrão `npx vitest run --reporter=junit
     --outputFile={junit}`) gera um relatório JUnit, que `junit-check.py`
     lê: testes de arquivos que a spec não tocou passam; nenhum teste
     falha por `BATCH_SPEC_BAD_FAILURES` (`document is not defined`,
     módulo ausente, erro de sintaxe, `is not a function`, …). Falha por
     asserção, pelo `todo` ou por elemento ausente na tela passa.
   Os comandos e o padrão são por projeto (o augusto usa `uv run pytest
   --junitxml={junit}`). Reprovado, o runner abre uma nova sessão de spec,
   no modelo da spec, com o caminho da saída do gate, no máximo
   `BATCH_SPEC_RETRIES` (2) vezes; só então `blocked-owner`.
3. **Reparo de testes auditado na implementação.** A sessão pode corrigir
   um teste num commit `test(<ID>): repair …`, com a linha
   `TEST REPAIR:` no *Log*. O runner audita cada commit desde o fim da
   spec que toca arquivos de teste (`BATCH_TEST_FILES`):
   - a contagem de `BATCH_TEST_COUNT` (`expect(`, `it(`, `test(`) nos
     arquivos do commit não cai;
   - nenhuma linha nova casa `BATCH_TEST_SKIP` (`.skip`, `.only`,
     `.todo`, `xit`, …);
   - nada muda em `BATCH_TEST_FROZEN` (`tests/regressions/`).
   Reprovado: `git revert` do commit (mensagem `revert(<ID>): …`),
   tentativa falha e nova sessão com o motivo. Linhas de expectativa
   alteradas (`BATCH_TEST_EXPECT`) vão para *Test changes to review* do
   `report.md`, que o dono revisa.
4. **Status `repair`.** Quando a sessão de implementação discorda do teste
   quanto ao comportamento (caso da T63), ela escreve `repair` com o
   motivo. O runner abre uma sessão no modelo da spec (fase `repair`) que
   decide: corrige o teste (commit auditado, `TEST REPAIR:`) ou o mantém
   (`TEST UPHELD:` no *Log*); depois a implementação continua. Mais de
   `BATCH_REPAIR_RETRIES` (2) rodadas viram `blocked-owner`.
5. **Dois motivos de bloqueio**, com o motivo na nota do estado:
   - `blocked-owner`: uma decisão que o plano não cobre;
   - `blocked-env`: algo da máquina (ferramenta ausente, disco, conta,
     credencial) ou uma violação que o runner desfez (ADR-T81-1).
   Defeito de teste, comando recusado e conferência visual deixam de ser
   motivo: a conferência visual vai para as verificações manuais da nota.
   Gates vermelhos ou árvore suja no `review` viram tentativa falha e uma
   sessão nova com a saída do gate. O antigo `blocked` vale como
   `blocked-owner`.

## Alternatives considered

- **Só conferir que a spec tem commits.** É o que deixou passar T74 e T75.
- **Rodar a suíte inteira e exigir vermelho só nos testes novos.** Não
  separa "falta o comportamento" de "o teste nunca vai passar"; o padrão
  de erro separa.
- **Proibir a implementação de tocar em testes.** Transforma todo defeito
  de teste em bloqueio de uma noite inteira.
- **Deixar a implementação mudar testes sem auditoria.** Um modelo barato
  afrouxaria o teste para passar, contra o `AGENTS.md`.

## Consequences

A sessão de spec fica um pouco mais longa (os modelos) e o gate roda
`tsc` e a suíte a cada `spec-done`. Defeitos de teste viram uma sessão a
mais, não um bloqueio. A auditoria é por padrões de texto: troca de um
valor esperado passa, e por isso vai para revisão do dono, não para o
lixo. A contagem pode ser enganada (trocar uma asserção forte por uma
fraca mantém o número); o relatório mostra essas linhas.

## Rollback plan

Reverter os commits da T81 em `batch.sh`, `junit-check.py` e
`unattended.md` (volta a spec de 3 passos e a implementação sem tocar
testes) e marcar este ADR como `reverted` com um ADR `kind: rollback`.
