---
id: ADR-0003
title: Suíte rápida e execução por fase no batch
status: accepted
kind: decision
date: 2026-12-07
task:
builds_on: [ADR-T37-1, ADR-T66-1, ADR-T81-1, ADR-T81-2]
amends: [ADR-T81-2]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-0003 Suíte rápida e execução por fase no batch

## Context

Nas execuções desassistidas do batch de 2026-12-07 (`T91` e `T94`), uma única
task consumiu mais de 1 hora de relógio e centenas de chamadas de ferramenta
(sem contar as pausas de limite de uso). Quatro gargalos responderam pela maior
parte do tempo e do consumo de tokens:

1. **Suíte Vitest dominada por testes de estresse e subprocessos.** Em
   `T91-verify.log`, `vitest run` levou `192,8 s` e `vitest run --coverage`
   levou `233,6 s`. Desse total, `src/storage/size.test.ts` sozinho tomou
   `154,0 s` (`170,6 s` com cobertura) simulando 365 dias de prática,
   `tests/profile-link.test.ts` levou `41,4 s` (`59,7 s` com cobertura) por
   subir 7 subprocessos Node que carregam o Vite `runnerImport` a cada caso, e
   o isolamento padrão do Vitest criou 314 workers (`~59 s` de overhead).
2. **Execuções redundantes da suíte inteira, cobertura global e E2E completo.**
   O `BATCH_VERIFY` padrão rodava `npm run check && npm run coverage`
   (`vitest` completo duas vezes seguidas, ~9 min por verificação), o spec gate
   rodava toda a suíte em vez de apenas os testes afetados, e tasks pequenas e
   bem encapsuladas rodavam cobertura global e os 118 testes Playwright a cada
   iteração.
3. **Polling frequente no `agy`.** Cada comando em background (>10 s) gerava um
   loop de chamadas `manage_task(status)` com passo de `15 s` em `agy-gate.py`
   (80 chamadas na `T91`, >100 na `T94`), pagando uma ida e volta completa do
   modelo LLM a cada checagem.
4. **Uma sessão do zero por passo individual.** Abrir 6–8 conversas separadas
   por task multiplicou as re-leituras de `SKILL.md`, git e código (135
   `read_file` na `T91`, 250+ na `T94`).

## Decision

1. **Suíte Vitest rápida nos gates diários:**
   - `src/storage/size.test.ts` sai dos modos padrão (`check` e `coverage`) e
     passa a rodar em `npm run test:stress` (`vitest run --mode stress`),
     seguindo o mesmo padrão de `npm run test:timing` (ADR-T66-1) sem apagar,
     enfraquecer nem renomear o arquivo (preservando a regressão T37). A
     cobertura de `src/storage/**` continua em 100% com um caso unitário em
     `src/storage/events.test.ts` cobrindo `ok: false`.
   - `vite.config.ts` ativa `isolate: false` na configuração do Vitest.
   - `scripts/profile-link.mjs` exporta `runCli` para ser exercitado in-process
     em `tests/profile-link.test.ts`, mantendo um teste real via `spawnSync`
     para validar o entrypoint CLI de ponta a ponta.
   - `package.json` ganha `check:full` (`typecheck && lint && format:check &&
     coverage && build`), rodando a suíte Vitest uma única vez com cobertura.
2. **Verificação proporcional no batch (`batch.sh` e regras desassistidas):**
   - `BATCH_VERIFY` padrão passa a ser `npm run check` (sem rodar a suíte duas
     vezes). Cobertura completa (`npm run check:full`) e E2E completo
     (`npm run test:e2e`) ficam para tasks grandes ou de integração marcadas
     com `verify=full` na `.batch/queue` (`BATCH_VERIFY_FULL`, padrão
     `npm run check:full && npm run test:e2e`), ou na integração em `main`.
   - Em tasks normais, o passo 6 (qualidade) verifica cobertura direcionada nos
     arquivos alterados, E2E apenas do spec da tela alterada (quando houver) e
     uma única execução de `npm run check`.
   - O spec gate (`BATCH_SPEC_TESTS`) passa a usar
     `npx vitest run --changed {base} --reporter=junit --outputFile={junit}`,
     emendando a ADR-T81-2 para rodar apenas os arquivos de teste alterados e
     os que importam módulos alterados pela spec.
3. **Menos turnos de polling no `agy`:**
   - `agy-gate.py` sobe o passo padrão de `manage_task(status)` de `15 s` para
     `25 s` (teto `50 s`), e `install_agy` sobe o timeout do hook em
     `.agents/hooks.json` de `30 s` para `60 s`.
   - `unattended-agy.md` instrui `WaitMsBeforeAsync: 10000` em comandos de
     teste/lint/typecheck/build para evitar backgrounding desnecessário.
4. **Uma sessão por fase (em vez de por passo individual):**
   - `BATCH_STEP_MODE` ganha o padrão `phase` (com `step` preservado como
     alternativa): a primeira sessão executa os passos 1–4 (branch + spec,
     testes vermelhos e modelos, mantendo um commit atômico por passo) e
     encerra em `step-done` (ou `spec-done` em tasks divididas); a segunda
     sessão executa os passos 5–7 (comportamento, qualidade e docs, um commit
     por passo) e encerra em `review`. Em caso de limite de uso ou budget no
     meio de uma fase, uma nova sessão continua normalmente pelo estado do git.

## Alternatives considered

- **Manter `size.test.ts` no `check` reduzindo de 365 para 30 dias** —
  enfraqueceria o teste contra `AGENTS.md`; isolar em `test:stress` preserva a
  simulação anual intacta.
- **Rodar 1 sessão única por task inteira (passos 1–7)** — economizaria mais um
  cold-start, mas quebra a simetria com tasks divididas (`spec` / `impl`) e
  concentra contexto demais antes do passo de qualidade.
- **Desligar totalmente cobertura e E2E no batch** — esconderia regressões
  locais na tela alterada; manter cobertura/E2E direcionados no passo 6 e
  `verify=full` para tasks grandes e integrações equilibra velocidade e
  confiança.

## Consequences

- `npm run check` e o spec gate ficam muito mais rápidos, reduzindo drasticamente
  o tempo de parede e o número de turnos de polling em `agy`.
- Tasks normais abrem 2 sessões em vez de 6, reduzindo re-leituras e consumo de
  tokens, mantendo SDD+TDD e um commit por passo.
- `npm run test:stress` precisa ser rodado explicitamente ao alterar
  `src/storage/` (e na integração periódica), assim como `npm run test:timing`
  para `src/vim/`.
- Cobertura global e E2E completo passam a ser obrigatórios em tasks `verify=full`
  e na integração em `main`, não em toda task pequena isolada.

## Rollback plan

Reverter os commits da branch `fix/batch-and-test-speed` (restaurando
`vite.config.ts`, `package.json`, `scripts/profile-link.mjs`,
`tests/profile-link.test.ts` e `.claude/skills/batch-tasks/`) e registrar um
ADR `kind: rollback` apontando para este.
