---
id: T98
title: GDB Saída - níveis
status: todo
wave: 0
branch: task/T98-gdb-out-levels
depends_on: [T95]
adrs: []
tags: [task]
---

# T98 GDB Saída - níveis

## Goal

GDB Saída unifica os 3 graus internos de complexidade e os 9 tipos das unidades
10–14 em um único seletor de 6 níveis cumulativos + **Todos**, com nível
automático e treino focado pelas lições, no padrão da T92 e T95.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: substituir a combinação atual de níveis 1–3 +
  lista recolhida de 9 tipos por um seletor único alinhado às unidades 10–14,
  trazendo também a opção **Todos** (originalmente prevista na T94).

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: GDB Saída tem 6 níveis cumulativos + **Todos** no lugar do
  seletor 1–3 e da seção recolhida de tipos; os 9 tipos ficam particionados
  nos níveis 1–5 (un. 10–14), e o nível 6 (**Avançado**) cobre os graus
  internos 2–3 de todos os 9 tipos.
- **AC-2**: nos níveis 1–5, cerca de metade das questões vem dos tipos do
  nível N e o resto dos níveis anteriores (no nível 1, todas dele); no nível
  6, sorteia entre os 9 tipos nos graus internos 2–3. A mesma seed sorteia o
  mesmo.
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
- **AC-4**: qualquer nível (1–6 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
- **AC-5**: "Praticar" numa lição de saída do GDB (un. 10–14) abre o treino
  focado nos tipos dela, com `"Praticando: <lição>"` e `"Voltar aos níveis"`,
  sem mudar a configuração salva nem entrar no histórico.
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 6 níveis.
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e duração;
  **Todos** tem métricas próprias. Rodadas antigas (`version: 1`, com os
  níveis 1–3 do esquema antigo) são descartadas ao carregar (`version: 2`).
- **AC-8**: configuração antiga (com `kinds` ou sem versão nova) carrega no
  nível 1 preservando `durationS`, ignorando `kinds` sem erro (inclusive no
  backup).
- **AC-9**: em **Todos**, os 9 tipos × 3 graus internos (1–3) têm a mesma
  chance; com a mesma seed e duração, dois perfis recebem as mesmas questões;
  o nível automático fica desligado nele.

## Decisões do dono (2026-12-06)

- 6 níveis cumulativos no único seletor:
  1. **Formatos** (un. 10): `formato`, `char`.
  2. **Expressões** (un. 11): `expressao`.
  3. **Arrays e strings** (un. 12): `array`, `string`.
  4. **Structs e ponteiros** (un. 13): `struct`, `ponteiro`.
  5. **Memória** (un. 14): `sizeof`, `memoria`.
  6. **Avançado**: graus internos 2–3 de todos os 9 tipos.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia os 9 tipos e os 3 graus internos (1–3) com a mesma chance.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## A resolver no spec

- Definir em ADR a regra de mapeamento dos graus internos 1–3 nos níveis 1–5
  (ex.: tipo recém-introduzido no nível N usa grau 1; tipos de níveis
  anteriores usam graus 1–2; nível 6 usa graus 2–3 de todos os 9 tipos).
- Garantir teste de propriedade para níveis 1–6 e **Todos**.

## Out of scope

- GDB Comandos (T95), Shell Comandos (T99), Regex Prática (T100).
- Novos tipos de saída ou mudanças nos programas/lições.

## Files owned

- `src/gdb/`, `src/storage/gdb.ts`, `src/storage/adaptive.ts`,
  `src/storage/migrate.ts`, `src/storage/backup.ts`, `src/stats/elo.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/gdb/OutputDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/GdbScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`, `docs/`

## Subtasks (one commit each)

- [ ] spec — `docs(T98): …`
- [ ] tests — `test(T98): …`
- [ ] models — `feat(T98): …`
- [ ] behaviour — `feat(T98): …`
- [ ] quality — `chore(T98): …`
- [ ] docs — `docs(T98): …`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95; assume também a
  opção **Todos** do GDB Saída removida da T94.
