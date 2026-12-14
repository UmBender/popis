---
id: T131
title: Digitação - lições mais longas e graduais em três estágios
status: todo
branch: task/T131-typing-learn-three-stages
depends_on: [T116, T117]
adrs: []
tags: [task]
---

# T131 Digitação - lições mais longas e graduais em três estágios

## Goal

Tornar a trilha de *Aprender* de digitação mais longa e gradual: cada atividade
passa a ter **3 estágios** em sequência — uma rodada curta, uma rodada longa e
uma rodada com ritmo/tempo mínimo para liberar a próxima atividade.

## Spec

Hoje todas as lições usam `LESSON_LENGTH = 40` em
`src/typing/learn/curriculum.ts` e só as três últimas unidades exigem
velocidade mínima (`UNIT_WPM_TARGETS`).

### Estrutura proposta dos 3 estágios por atividade

1. **Curta (aquecimento / fixação):** texto curto (ex.: ~60–80 caracteres),
   critério apenas de precisão (ex.: ≥ 95%).
2. **Longa (resistência / fluência):** texto longo (ex.: ~180–250 caracteres),
   critério de precisão mantido sob maior volume, sem trava de velocidade.
3. **Ritmo / tempo mínimo (portão de avanço):** texto médio/longo (ex.: ~120–180
   caracteres) exigindo precisão e **tempo limite máximo** (ou **PPM mínimo**
   equivalente, crescendo gradualmente ao longo das unidades) para liberar a
   atividade seguinte.

### Decisões a fechar antes de implementar

- **Apresentação na trilha:** 3 sub-estágios dentro de cada lição (ex.: `1/3 ·
  2/3 · 3/3`, mantendo a lista de lições enxuta) ou 3 lições separadas na
  unidade.
- **Métrica do estágio 3:** exibir como tempo máximo (segundos), PPM mínimo ou
  ambos.
- **Tabela de comprimentos e metas por unidade:** calibrar os valores de cada
  unidade (da fileira base ao treino final).
- **Migração de progresso salvo:** como tratar `passed` já gravado em
  `localStorage` (`src/storage/typing-learn.ts`).

### Critérios iniciais (detalhar no passo de spec)

- **AC-1** — cada atividade gera os 3 estágios com comprimentos distintos e
  determinísticos pela seed.
- **AC-2** — o avanço para a atividade seguinte só libera após passar nos 3
  estágios, incluindo o critério de ritmo/tempo do estágio 3.
- **AC-3** — a tela de resultado deixa claro qual critério faltou (precisão ou
  ritmo/tempo) quando reprovar.
- **AC-4** — testes de propriedade do gerador cobrem todos os estágios e níveis.

## Out of scope

- Reabertura de unidades anteriores ([[T130 Digitação - acesso às lições anteriores na trilha]]).
- Reformulação estética da tela de *Aprender* ([[T132 Digitação - alinhar estética do Aprender aos outros módulos]]).

## Files owned

- `src/typing/learn/curriculum.ts` e `src/typing/learn/curriculum.test.ts`
- `src/typing/learn/lesson-text.ts`, `lesson-text.test.ts` e `lesson-text.prop.test.ts`
- `src/typing/learn/lesson-engine.ts` e testes (se houver trava de tempo)
- `src/storage/typing-learn.ts` e testes
- `src/ui/TypingLearnScreen.tsx` e testes

## Subtasks (one commit each)

- [ ] spec — `docs(T131): specify three-stage gradual typing lessons`
- [ ] tests — `test(T131): add tests for three-stage curriculum and progression`
- [ ] models — `feat(T131): model lesson stages, lengths and pace targets`
- [ ] behaviour — `feat(T131): implement three-stage typing lessons`
- [ ] quality — `chore(T131): refine typing learn curriculum and UI`
- [ ] docs — `docs(T131): mark task ready for review`

## Log

- 2026-12-14 — task criada.
