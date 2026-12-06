---
id: T100
title: Regex Prática - níveis
status: todo
wave: 0
branch: task/T100-regex-levels
depends_on: [T95]
adrs: []
tags: [task]
---

# T100 Regex Prática - níveis

## Goal

Regex Prática passa a ser configurado por 5 níveis cumulativos + **Todos**
(classificando as 31 famílias existentes na ordem do currículo) no lugar da
lista de tipos, com nível automático e treino focado pelas lições, no padrão
da T92 e T95.

## Pedido do dono (2026-12-06)

- Nascida do refinamento da T95: levar níveis cumulativos, `LevelPicker`,
  nível automático, "Praticar" focado e **Todos** para Regex Prática.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Regex Prática tem 5 níveis cumulativos + **Todos** no lugar da
  seção recolhida de tipos; cada uma das 31 famílias existentes (14 de `casar`,
  7 de `ler`, 5 de `extrair`, 5 de `trocar`) pertence a exatamente um nível.
- **AC-2**: numa rodada do nível N, cerca de metade dos itens vem das famílias
  do nível N e o resto dos níveis anteriores; no nível 1, todas são dele. A
  mesma seed e dialeto sorteiam o mesmo.
- **AC-3**: o seletor `LevelPicker` (T95) mostra número e nome de cada nível,
  e o hover ou foco do teclado mostra o que ele acrescenta.
- **AC-4**: qualquer nível (1–5 e **Todos**) pode ser escolhido livremente,
  sem depender de lição.
- **AC-5**: "Praticar" numa lição de Regex abre o treino focado nos tipos
  dela (mantendo o dialeto da lição), com `"Praticando: <lição>"` e
  `"Voltar aos níveis"`, sem mudar a configuração salva nem entrar no
  histórico.
- **AC-6**: "Nível automático" com meta de acerto, desligado por padrão e
  desabilitado em **Todos**; blocos diários/recomendados usam os 5 níveis.
- **AC-7**: melhor, média e tendência (e Evolução) são por nível e dialeto
  (em segundos, só com rodadas completas 5/5, mantendo a nota de rodadas
  incompletas da T90 AC-7); **Todos** tem métricas próprias. Rodadas antigas
  (`version: 1`, sem nível) são descartadas ao carregar (`version: 2`).
- **AC-8**: configuração antiga carrega no nível 1 preservando `dialect`,
  ignorando `kinds` sem erro (inclusive no backup).
- **AC-9**: em **Todos**, todas as 31 famílias têm a mesma chance; o nível
  automático fica desligado nele.

## Decisões do dono (2026-12-06)

- 5 níveis cumulativos na ordem do currículo, classificando as 31 famílias
  existentes:
  1. **Básico** (un. 1–2): literais, `.`, classes `[]` e atalhos simples
     (famílias básicas de `ler` e `casar`).
  2. **Repetição e âncoras** (un. 3–4): quantificadores, `^`/`$`, `\b` e
     alternação (famílias intermediárias de `ler` e `casar`).
  3. **Padrões compostos**: famílias compostas de `casar` e `ler` (datas,
     horas, IPv4, logs, notação científica, repetições, etc.).
  4. **Extrair grupos** (un. 5): as 5 famílias de `extrair`.
  5. **Trocar texto** (un. 6): as 5 famílias de `trocar`.
- A lista recolhida de tipos sai da configuração; treino focado só via
  "Praticar" numa lição.
- **Todos** sorteia uniformemente entre as 31 famílias.
- Histórico antigo (`version: 1`) é descartado ao mudar para `version: 2`.

## A resolver no spec

- Fechar e registrar em ADR a tabela exata que mapeia cada uma das 21 famílias
  de `casar`/`ler` entre os níveis 1, 2 e 3 (além das 5 de `extrair` no nível
  4 e das 5 de `trocar` no nível 5), com teste garantindo partição exata das
  31 famílias.
- Garantir teste de propriedade para níveis 1–5 e **Todos** nos dois dialetos
  (`python` e `ere`).

## Out of scope

- GDB Comandos (T95), GDB Saída (T98), Shell Comandos (T99).
- Famílias novas de regex ou mudanças no conteúdo das lições.

## Files owned

- `src/regex/`, `src/storage/regex.ts`, `src/storage/adaptive.ts`,
  `src/storage/migrate.ts`, `src/storage/backup.ts`, `src/stats/elo.ts`,
  `src/stats/derive.ts`, `src/stats/progress.ts`, `src/stats/recommend.ts`,
  `src/ui/regex/PracticeDrill.tsx`, `src/ui/regex/LearnDrill.tsx`,
  `src/ui/RegexScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`, `docs/`

## Subtasks (one commit each)

- [ ] spec — `docs(T100): …`
- [ ] tests — `test(T100): …`
- [ ] models — `feat(T100): …`
- [ ] behaviour — `feat(T100): …`
- [ ] quality — `chore(T100): …`
- [ ] docs — `docs(T100): …`

## Log

- 2026-12-06: nota criada a partir do refinamento da T95.
