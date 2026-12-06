---
id: T95
title: GDB Comandos - níveis
status: ready
wave: 0
branch: task/T95-gdb-cmd-levels
depends_on: [T92, T90]
adrs: []
tags: [task]
---

# T95 GDB Comandos - níveis

## Goal

GDB Comandos passa a ser configurado por 7 níveis cumulativos + **Todos** no
lugar da lista de tipos, generalizando o seletor de nível do Vim (`LevelPicker`)
para reutilização em T98, T99 e T100.

## Pedido do dono (2026-12-04 / 2026-12-06)

- Levar o modelo de níveis do Vim (T92, T90) para GDB Comandos, GDB Saída
  (T98), Shell Comandos (T99) e Regex Prática (T100), deixando Digitação de
  fora.
- Uma task por treino, começando por GDB Comandos e extraindo o `LevelPicker`
  compartilhado.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: GDB Comandos tem 7 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada um dos 14 tipos pertence a exatamente um
  nível.
- **AC-2**: numa rodada do nível N, cerca de metade das questões vem dos tipos
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed sorteia o mesmo.
- **AC-3**: o seletor de nível (`LevelPicker`, generalizado a partir de
  `src/ui/vim/LevelPicker.tsx` e reutilizado pelo Vim) exibe número e nome, e o
  hover ou foco do teclado mostra o que o nível acrescenta.
- **AC-4**: qualquer nível (1–7 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
- **AC-5**: "Praticar" numa lição de comandos do GDB abre o treino focado só
  nos tipos dela, com o aviso `"Praticando: <lição>"` e um botão
  `"Voltar aos níveis"`; não muda a configuração salva e não entra no
  histórico.
- **AC-6**: "Nível automático" com meta de acerto (como no Vim), desligado por
  padrão e desabilitado em **Todos**; blocos diários/recomendados passam a
  trabalhar com os 7 níveis.
- **AC-7**: melhor, média e tendência (e agrupamento na Evolução) são por
  nível e duração; **Todos** tem métricas próprias. Rodadas antigas (sem
  nível, `version: 1`) são descartadas ao carregar (`version: 2`).
- **AC-8**: quem já usa começa no nível 1, mantendo a duração salva; a lista
  de `kinds` salva é ignorada sem erro (inclusive na importação de backup).
- **AC-9**: em **Todos**, os 14 tipos têm a mesma chance; o nível automático
  fica desligado nele.

## Decisões do dono (2026-12-06)

- 7 níveis cumulativos seguindo as unidades 1–9 do currículo de GDB:
  1. **Paradas** (un. 1–2): `iniciar`, `break-linha`, `break-funcao`,
     `tbreak`, `gerir`.
  2. **Andar** (un. 3): `andar`.
  3. **Olhar** (un. 4): `olhar`.
  4. **Pilha** (un. 5): `pilha`.
  5. **Condições** (un. 6): `break-cond`, `condition`, `ignore`.
  6. **Vigias** (un. 7): `vigia`.
  7. **Estado e crash** (un. 8–9): `mudar`, `crash`.
- A lista recolhida de tipos sai da configuração; treino focado por tipo só via
  "Praticar" numa lição (efêmero, sem salvar configuração nem histórico).
- **Todos** sorteia os 14 tipos com a mesma chance.
- Histórico antigo (`version: 1`, sem nível) é descartado na troca para
  níveis (`version: 2`).
- Divisão em 4 tasks: T95 (GDB Comandos), T98 (GDB Saída), T99 (Shell
  Comandos) e T100 (Regex Prática).

## A resolver no spec

- Registrar ADR com os contratos de `src/gdb/cmd-levels.ts`, sorteio
  ponderado, formato salvo (`version: 2`) e o componente compartilhado
  `LevelPicker`.
- Garantir teste de propriedade do gerador por nível e por **Todos**.

## Out of scope

- GDB Saída (T98), Shell Comandos (T99) e Regex Prática (T100).
- Digitação, STL e o resto do grupo Maratona.
- Tipos novos de comando ou mudanças no conteúdo das lições.

## Files owned

- `src/gdb/`, `src/storage/gdb.ts`, `src/storage/adaptive.ts`,
  `src/storage/migrate.ts`, `src/storage/backup.ts`, `src/stats/elo.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/common/` ou `src/ui/shell/` (`LevelPicker`), `src/ui/vim/`,
  `src/ui/gdb/CommandDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/GdbScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`, `docs/`

## Subtasks (one commit each)

- [ ] spec — `docs(T95): …`
- [ ] tests — `test(T95): …`
- [ ] models — `feat(T95): …`
- [ ] behaviour — `feat(T95): …`
- [ ] quality — `chore(T95): …`
- [ ] docs — `docs(T95): …`

## Log

- 2026-12-04: nota criada depois do refinamento da T94; falta refinar.
- 2026-12-06: refinada com o dono e dividida em quatro tasks — T95 (GDB
  Comandos), T98 (GDB Saída), T99 (Shell Comandos) e T100 (Regex Prática);
  dependência da T94 removida (GDB Saída saiu do escopo da T94 para a T98).
  Status atualizado para `ready`.
