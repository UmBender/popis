---
id: ADR-T100-1
title: Regex Prática com cinco níveis, partição de 31 famílias, sorteio ponderado, Todos, versão 2 e treino focado
status: accepted
kind: decision
date: 2026-12-08
task: T100
builds_on: [ADR-T24-1, ADR-T45-1, ADR-T90-1, ADR-T92-1, ADR-T95-1]
amends: [ADR-T45-1, ADR-T90-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, regex, ui, storage, stats]
---

# ADR-T100-1 Regex Prática com cinco níveis, partição de 31 famílias, sorteio ponderado, Todos, versão 2 e treino focado

## Context

No `ADR-T45-1` e no `ADR-T90-1`, o treino Regex Prática salvava uma lista
marcável de 4 tipos (`kinds`) em `popis.regex` e gravava resultados em
`popis.regex-results` com `version: 1`, sem campo de nível. Com 31 famílias
distribuídas entre `casar` (14), `ler` (7), `extrair` (5) e `trocar` (5), a
seleção simples de tipos misturava itens triviais com padrões compostos sem
progressão guiada nem métricas isoladas por faixa.

Seguindo o padrão de `ADR-T92-1` (Vim Edição), `ADR-T95-1` (GDB Comandos),
`ADR-T98-1` (GDB Saída) e `ADR-T99-1` (Shell Comandos), substituímos a
lista recolhida de tipos por 5 níveis cumulativos + **Todos** usando o
`LevelPicker` compartilhado, habilitamos o nível automático com Elo
(desligado por padrão e desabilitado em **Todos**), tornamos o **Treinar**
das lições de Regex um treino focado efêmero preservando `practiceDialect`,
e migramos configurações e resultados para `version: 2`, descartando
rodadas `version: 1`.

## Decision

- **Cinco níveis disjuntos particionando todas as 31 famílias (`src/regex/levels.ts`, `src/regex/drill/`):**
  - `RegexLevel = 1 | 2 | 3 | 4 | 5` e `RegexSelection = RegexLevel | "all"`.
  - Cada módulo de geração exporta suas famílias nomeadas em ordem fixa
    (`CASAR_FAMILIES` com 14, `LER_FAMILIES` com 7, `EXTRAIR_FAMILIES` com 5,
    `TROCAR_FAMILIES` com 5), reunidas em `REGEX_FAMILIES` (31 entradas) com
    `generateRegexItemByFamily(seed, index, dialect, family)`.
  - Observação do 7º construtor de `ler`: o construtor identificado pela
    chave canônica `"word-boundary"` gera `family: "word-boundary"` em
    `python` (`\bcat\b`) e `family: "posix-class"` em `ere`
    (`^[[:upper:]][[:digit:]]+$`); `regexLevelOfFamily` aceita ambas no
    nível 2.
  - Partição exata das 31 famílias:
    1. **Básico** (un. 1–2; 7 famílias):
       - `casar` (5): `case-header`, `test-status`, `diff-line`, `blank-line`, `cpp-ident`
       - `ler` (2): `dot`, `negated-class`
    2. **Repetição e âncoras** (un. 3–4; 7 famílias):
       - `casar` (3): `trailing-space`, `signed-int`, `decimal`
       - `ler` (4): `anchors`, `quantifier`, `alternation`, `word-boundary` (em `ere`: `posix-class`)
    3. **Padrões compostos** (7 famílias):
       - `casar` (6): `date`, `time`, `ipv4`, `judge-log`, `sci-num`, `repeated-token`
       - `ler` (1): `bounds`
    4. **Extrair grupos** (un. 5; 5 famílias):
       - `extrair` (5): `case-answer`, `time-ms`, `quoted-name`, `flag-seed`, `bracket-tag`
    5. **Trocar texto** (un. 6; 5 famílias):
       - `trocar` (5): `date-br`, `collapse-spaces`, `trim-trailing`, `swap-pair`, `case-to-caso`
  - Exporta `REGEX_LEVELS`, `REGEX_LEVEL_NAMES`, `REGEX_LEVEL_FAMILIES`,
    `REGEX_LEVEL_TIP_ITEMS`, `familiesForRegexLevel`,
    `familiesBeforeRegexLevel`, `familiesUpToRegexLevel`,
    `regexLevelOfFamily`, `isRegexLevel`, `isRegexSelection` e
    `regexSelectionLabel`.
- **Sorteio ponderado e determinístico (`src/regex/levels.ts`, `src/regex/round.ts`):**
  - `generateRegexItem(seed, index, dialect, kinds)` em
    `src/regex/drill/generate.ts` permanece intacto para os testes
    existentes e para o treino focado efêmero por lição.
  - `generateRegexItemForLevel(seed, index, dialect, selection)` usa
    `rng = createRng(deriveSeed(deriveSeed(seed, index), 1))`:
    - No nível `1`, sorteia uniformemente entre as 7 famílias do nível 1.
    - Nos níveis `2`–`5`, usa `rng.next() < 0.5`: metade das vezes sorteia
      uniformemente entre as famílias do nível `N`, e na outra metade entre
      as famílias dos níveis `1..N-1`.
    - Em `"all"` (**Todos**), sorteia uniformemente entre todas as 31
      famílias de `REGEX_FAMILIES`.
    - Delega a `generateRegexItemByFamily(seed, index, dialect, family)`,
      garantindo determinismo por `(seed, index, dialect, selection)`.
  - `RegexRoundConfig` passa a ter `level?: RegexSelection` e torna `kinds`
    opcional. Quando `kinds` está definido e não vazio (treino focado ou
    chamadas diretas), `startRegexRound` chama `generateRegexItem`; caso
    contrário, chama `generateRegexItemForLevel(config.seed, i,
    config.dialect, config.level ?? 1)`.
- **Seletor compartilhado (`src/ui/regex/PracticeDrill.tsx`):**
  - Substitui `KindsDetails` pelo `LevelPicker` de
    `src/ui/common/LevelPicker.tsx` com `tipTestId="regex-level-tip"`,
    exibindo `1 · Básico` .. `5 · Trocar texto` e `Todos` com tooltip no
    hover e no foco do teclado mostrando as famílias acrescentadas.
  - Mantém `Segmented` de `Dialeto` (`Python re` | `grep -E`) na
    configuração normal.
- **Formato salvo versão 2 (`src/storage/regex.ts`, emenda ao `ADR-T45-1`):**
  - `RegexSettings` (`popis.regex`) passa para
    `{ version: 2, dialect: RegexDialect, level: RegexSelection }` (padrão
    `{ version: 2, dialect: "python", level: 1 }`).
  - `parseRegexSettings` preserva `dialect` válido e aceita `level` válido
    quando não há `kinds` legado (`raw["kinds"] === undefined`), caindo para
    nível `1` em qualquer configuração antiga com `kinds` ou campo inválido,
    inclusive após importação de backup (`src/storage/backup.ts`).
  - `RegexRoundResult` (`popis.regex-results`) passa para `version: 2` com
    `level: RegexSelection` obrigatório. `loadRegexResults` valida
    `version === 2`, `isDialect(dialect)` e `isRegexSelection(level)`,
    descartando rodadas antigas `version: 1` sem nível.
  - Em `PracticeDrill.tsx`, `PerformanceBlock` (em segundos,
    `lowerIsBetter`, apenas rodadas completas `5/5`, mantendo a contagem de
    incompletas em `perf-note`) e `melhor` filtram por
    `(settings.level, settings.dialect)`.
  - Na Evolução (`src/stats/progress.ts`), `computeProgress` aceita
    `regexPractice?: readonly RegexRoundResult[]` e produz a seção
    `id: "regex-practice"` (`Regex: Prática`, unidade `"s"`), usando apenas
    rodadas completas `5/5` agrupadas por `(level, dialect)`:
    `Nível N · <dialeto>` e `Todos · <dialeto>`.
  - Em eventos (`src/stats/derive.ts` e `src/regex/round.ts`),
    `regexEventConfig(level)` gera `"L1"`..`"L5"` para níveis, `"all"` para
    **Todos** e `"practice"` quando sem nível.
- **Treino focado efêmero (`RegexPracticeFocus`):**
  - `LearnDrill.tsx` ao clicar em **Treinar** (na etapa Praticar de uma lição)
    passa `{ title: lesson.title, dialect: lesson.practiceDialect, kinds:
    lesson.practiceKinds }` via callback (`App.tsx` → `RegexScreen.tsx` →
    `PracticeDrill.tsx`), sem gravar em `popis.regex`.
  - Em modo focado, `PracticeDrill.tsx` exibe `Praticando: <lição>` e o
    botão `Voltar aos níveis` no lugar dos controles persistidos (nível
    automático, seletor de nível e seletor de dialeto), fixa o dialeto da
    lição (`practiceFocus.dialect`), sorteia só entre `practiceFocus.kinds` e
    não grava resultados, eventos nem altera o nível automático.
- **Nível automático, Diário e rótulos (`src/stats/elo.ts`, `src/storage/adaptive.ts`, `src/stats/recommend.ts`, `src/ui/DailyScreen.tsx`, `src/ui/format.ts`):**
  - `"regex-practice"` entra em `AutoLevelDrill` com `drillLevelCount === 5`
    e padrão `false` em `DEFAULT_ADAPTIVE_SETTINGS.autoLevel`.
  - Com `level === "all"`, o controle de nível automático fica desabilitado e
    o Elo nunca altera `"all"` ao fim da rodada.
  - `buildDailyPlan` inclui eventos `regex.practice` (`drill:
    "regex-practice"`, nível `1..5`); abrir o bloco no `DailyScreen` grava o
    nível recomendado em `popis.regex` (preservando `dialect` e desligando
    `"all"` se ativo) e abre Regex Prática.
  - `skillLabel` (`src/ui/format.ts`) traduz `"regex.<kind>"` usando
    `REGEX_KIND_LABELS`.

## Alternatives considered

- **Classificar cada variação de dialeto de `ler` (`word-boundary` vs `posix-class`) como duas famílias separadas** — resultaria em 32 famílias em vez das 31 existentes (7 construtores de `ler`), além de fazer um mesmo índice sorteado em **Todos** depender do dialeto para o tamanho do espaço amostral. Mantê-las como um único construtor (`"word-boundary"`) preserva a contagem exata de 31 famílias.
- **Manter o seletor de dialeto editável durante o treino focado de lição** — permitiria alterar `popis.regex` ou sair do `practiceDialect` da lição, violando o caráter efêmero e a preservação do dialeto da lição (AC-5).

## Consequences

- `PracticeDrill` passa a ter progressão cumulativa em 5 níveis + **Todos**, nível automático, métricas isoladas por `(level, dialect)` e integração completa com Diário e Evolução.
- Rodadas antigas `version: 1` de `popis.regex-results` são descartadas ao carregar, enquanto configurações antigas preservam `dialect` no nível 1.
- Testes que manipulavam `kinds` em `popis.regex` ou clicavam `regex-kinds-details` (incluindo `tests/e2e/regex.spec.ts` e `tests/e2e/remaining-checkboxes.spec.ts`) passam a usar os 5 níveis, `LevelPicker` ou fluxo de lição.

## Rollback plan

Reverter os commits da T100 restaura `RegexSettings` com `kinds` e
`RegexRoundResult` `version: 1` em `src/storage/regex.ts`, remove
`src/regex/levels.ts` e restaura `KindsDetails` em
`src/ui/regex/PracticeDrill.tsx`; um ADR `kind: rollback` marca este como
`reverted`.
