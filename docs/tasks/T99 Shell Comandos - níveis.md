---
id: T99
title: Shell Comandos - níveis
status: todo
wave: 0
branch: task/T99-shell-cmd-levels
depends_on: [T95]
adrs: []
tags: [task]
---

# T99 Shell Comandos - níveis

## Goal

Shell Comandos passa a ser configurado por 5 níveis cumulativos + **Todos** no
lugar da lista de tipos, com nível automático e treino focado pelas lições, no
padrão da T92 e T95.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: levar níveis cumulativos, `LevelPicker`,
  nível automático, "Praticar" focado e **Todos** para Shell Comandos.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Shell Comandos tem 5 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada um dos 9 tipos pertence a exatamente um nível.
- **AC-2**: numa rodada do nível N, cerca de metade das questões vem dos tipos
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed sorteia o mesmo.
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
- **AC-4**: qualquer nível (1–5 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
- **AC-5**: "Praticar" numa lição do Shell abre o treino focado só nos tipos
  dela, com `"Praticando: <lição>"` e `"Voltar aos níveis"`, sem mudar a
  configuração salva nem entrar no histórico.
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 5 níveis.
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e duração;
  **Todos** tem métricas próprias. Rodadas antigas (`version: 1`, sem nível)
  são descartadas ao carregar (`version: 2`).
- **AC-8**: configuração antiga carrega no nível 1 preservando `durationS`,
  ignorando `kinds` sem erro (inclusive no backup).
- **AC-9**: em **Todos**, os 9 tipos têm a mesma chance; o nível automático
  fica desligado nele.

## Decisões do dono (2026-12-06)

- 5 níveis cumulativos seguindo a ordem das unidades 1–8 e 11 do Shell:
  1. **Arquivos e compilar** (un. 1–2): `arquivos`, `compilar`.
  2. **Rodar e comparar** (un. 3–4): `rodar`, `comparar`.
  3. **Stress e limites** (un. 5–6): `stress`, `limites`.
  4. **Texto** (un. 7): `texto`.
  5. **Setup e scripts** (un. 8 e 11): `setup`, `scripts`.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia os 9 tipos com a mesma chance.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## A resolver no spec

- Registrar ADR com `src/shell/levels.ts`, sorteio ponderado e formato salvo
  (`version: 2`).
- Garantir teste de propriedade para níveis 1–5 e **Todos**.

## Out of scope

- GDB Comandos (T95), GDB Saída (T98), Regex Prática (T100).
- Tipos novos de comando ou mudanças nas lições.

## Files owned

- `src/shell/`, `src/storage/shell.ts`, `src/storage/adaptive.ts`,
  `src/storage/migrate.ts`, `src/storage/backup.ts`, `src/stats/elo.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/shell-drill/CommandDrill.tsx`, `src/ui/shell-drill/LearnDrill.tsx`,
  `src/ui/ShellScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`, `docs/`

## Subtasks (one commit each)

- [ ] spec — `docs(T99): …`
- [ ] tests — `test(T99): …`
- [ ] models — `feat(T99): …`
- [ ] behaviour — `feat(T99): …`
- [ ] quality — `chore(T99): …`
- [ ] docs — `docs(T99): …`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95.
