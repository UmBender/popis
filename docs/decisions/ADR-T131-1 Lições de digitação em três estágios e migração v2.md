---
id: ADR-T131-1
title: Lições de digitação em três estágios e migração v2
status: proposed
kind: decision
date: 2026-12-14
task: T131
builds_on: ["[[ADR-T116-1 Layouts de teclado e mapas tecla-dedo]]", "[[ADR-T116-2 Motor de lição com cursor parado no erro]]"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T131-1 Lições de digitação em três estágios e migração v2

## Context

Na trilha *Aprender* de digitação (`src/typing/learn/`), todas as lições
tinham um único trecho de `LESSON_LENGTH = 40` caracteres e apenas as três
últimas unidades (`cp-1`, `cp-2`, `final`) exigiam ritmo mínimo. Isso tornava
as lições curtas demais para consolidar resistência e deixava a transição
para velocidade abrupta no fim da trilha.

## Decision

1. **Três sub-estágios por lição (`1/3 Curta`, `2/3 Longa`, `3/3 Ritmo`):**
   - Estágio 1 (*Curta*): alvo nominal de `65` caracteres, meta apenas de
     precisão (`95%` nas lições regulares e `97%` em `unit-test`).
   - Estágio 2 (*Longa*): alvo nominal de `200` caracteres, meta apenas de
     precisão.
   - Estágio 3 (*Ritmo*): alvo nominal de `150` caracteres, exigindo
     precisão e ritmo/tempo máximo (`UNIT_WPM_TARGETS` progressivo de `12`
     ppm em `home-row` até `30` ppm em `final`, com `maxSeconds` derivado
     de `ceil((150 / 5 / wpmTarget) * 60)`).
   - A apresentação na lista da unidade permanece compacta (um botão por
     lição com contagem `X/3`), com o seletor dos 3 estágios dentro da
     lição aberta.

2. **Regra de aprovação do estágio 3 e desbloqueio:**
   - Um estágio 3 é aprovado quando `accuracy >= accuracyTarget`,
     `wpm >= wpmTarget` e `elapsedMs <= maxSeconds * 1000`.
   - Dentro da lição, os estágios abrem em sequência `1 → 2 → 3`; a
     próxima lição da trilha só libera após aprovação nos 3 estágios.

3. **Persistência e migração `version: 1 → 2`:**
   - `popis.typing-learn` passa a gravar `{ version: 2, layout, passed, stages }`,
     onde `stages[layout][lessonId]` guarda os estágios concluídos (`1 | 2 | 3`)
     e `passed[layout]` contém apenas lições com os 3 estágios aprovados.
   - Registros legados com `version: 1` e sem `stages` migram os IDs de
     `passed` como apenas estágio `1` concluído (`[1]`), exigindo completar
     os estágios `2` e `3` para fechar a lição no currículo novo.

## Alternatives considered

- **Três lições separadas na lista da unidade** — triplicaria a lista de
  botões por unidade (18+ botões em unidades de 6 lições), poluindo a trilha.
- **Migrar `version: 1` como lição completa `[1, 2, 3]`** — pularia as
  rodadas longas e de ritmo recém-introduzidas; decisão do dono foi migrar
  como estágio 1 concluído.

## Consequences

- `nextLesson` e `pathStep` na tela inicial continuam funcionando sem
  alteração porque `passed[layout]` segue representando lições fechadas.
- Dados legados em `localStorage` preservam o avanço inicial sem perda
  total, mantendo os estágios 2 e 3 pendentes.

## Rollback plan

Reverter o esquema para `version: 1` restaurando `LESSON_LENGTH = 40` em
`src/typing/learn/curriculum.ts` e tratando `version: 2` com `passed` em
`src/storage/typing-learn.ts` via um ADR `kind: rollback`.
