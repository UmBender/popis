---
id: T94
title: Treinos - opção Todos sem viés
status: review
wave: 0
branch: task/T94-unbiased-all
depends_on: [T92, T90]
adrs: [ADR-T92-1, ADR-T94-1]
tags: [task]
---

# T94 Treinos - opção Todos sem viés

## Goal

Todo treino com progressão educacional tem uma opção sem viés, igual para
quem quer que jogue.

## Pedido do dono (2026-12-04)

- Todo treino que tenha progressão educacional deve ter uma opção sem viés
  de nível nem de pontos fracos, para competir.

## Spec (`ADR-T94-1`)

- **AC-1**: Vim Movimento, STL, Fatoração, Aritmética, Estimativa e
  Somatórios têm a escolha **Todos**, livre para qualquer um e desligada por
  padrão. Com a mesma seed e duração, dois perfis quaisquer recebem as mesmas
  questões.
  - Provas: `src/storage/vim.test.ts` (`parseVimSettings` default `1` e `"all"`),
    `src/storage/stl.test.ts` (`parseStlSettings` default `1` e `"all"`),
    `src/storage/history.test.ts` (`DEFAULT_SETTINGS.all` desligado por padrão e
    `loadSettings` retrocompatível), `src/ui/VimScreen.test.tsx`,
    `src/ui/StlScreen.test.tsx`, `src/ui/ConfigScreen.test.tsx` (opção **Todos**
    disponível nos 6 treinos), `src/vim/drills/target.prop.test.ts`,
    `src/stl/drill.prop.test.ts`, `src/gen/arithmetic.prop.test.ts`,
    `src/gen/factoring.prop.test.ts` (determinismo com a mesma seed em `"all"`).
- **AC-2**: no Vim Movimento, cada alvo sorteia um nível de 2 a 7 com a
  mesma chance e exige um comando dele (mesmo se liberar todas as teclas criar
  atalho menor); as teclas de todos os níveis valem.
  - Provas: `src/vim/levels.test.ts` (`ALL_MOTION_LEVELS`, `isMotionSelection`),
    `src/vim/drills/target.test.ts` e `src/vim/drills/target.prop.test.ts`
    (`generateTarget(seed, index, "all")` só gera níveis 2..7, todos os níveis
    2..7 aparecem com distribuição uniforme e o alvo exige comando do nível
    sorteado), `src/vim/round.test.ts` (`pressRoundKey` aceita teclas de todos os
    níveis quando `config.level === "all"`).
- **AC-3**: no STL, os 19 modelos têm a mesma chance.
  - Provas: `src/stl/drill.test.ts` e `src/stl/drill.prop.test.ts`
    (`generateStlItem(seed, index, "all")` sorteia entre os 19 `STL_MODELS` com
    distribuição uniforme e preenche `item.level` via `modelLevel`).
- **AC-4**: Fatoração usa os 6 níveis (`ALL_FACTORING`); Estimativa
  (`DEFAULT_ESTIMATION`) e Somatórios (`DEFAULT_SUMS`), todos os tipos; cada um
  com a mesma chance. Aritmética usa `ALL_ARITHMETIC` (quatro operações `add`,
  `sub`, `mul`, `div`, soma 2–100 + 2–100, multiplicação 2–12 × 2–100).
  - Provas: `src/gen/arithmetic.test.ts` (`ALL_ARITHMETIC`),
    `src/gen/factoring.test.ts` (`ALL_FACTORING`),
    `src/storage/history.test.ts` (`effectiveModeParams`).
- **AC-5**: com Todos ligado, os controles de nível, tipos e faixas ficam
  desabilitados; ao desligar, a configuração da pessoa volta como estava.
  - Provas: `src/ui/ConfigScreen.test.tsx` (desabilita operações, faixas, níveis
    e tipos com Todos ligado; ao desligar restaura a configuração anterior;
    inicia rodada mesmo com config manual inválida quando Todos está ligado),
    `src/ui/App.test.tsx`.
- **AC-6**: o nível automático fica desligado em Todos.
  - Provas: `src/ui/VimScreen.test.tsx` (switch `Nível automático` desligado e
    desabilitado em `"all"`; rodada em `"all"` não altera `level` pelo Elo),
    `src/ui/ConfigScreen.test.tsx`, `src/ui/App.test.tsx` (switch `Nível
    automático` desligado/desabilitado em Todos e Elo não altera config após
    rodada em Todos).
- **AC-7**: Todos tem melhor, média e tendência próprios. Nos quatro treinos
  configuráveis, uma configuração manual idêntica divide o mesmo histórico.
  - Provas: `src/storage/vim.test.ts` (`vimSummary` e `assistedRoundCount`
    isolam `"all"`), `src/stl/round.test.ts`, `src/storage/stl.test.ts`,
    `src/stats/progress.test.ts` (`computeProgress` separa `vim-motion` `"all"`
    como `Todos · <duração> s` e agrupa sessões de cálculo idênticas),
    `src/ui/VimScreen.test.tsx`, `src/ui/StlScreen.test.tsx`,
    `src/ui/App.test.tsx` (melhor/média/tendência de Todos isolados e
    compartilhados com config manual idêntica, incluindo seleção das 4 operações
    em qualquer ordem em Aritmética).
- **AC-8**: rodadas em Todos contam para pontos fracos, Diário, revisão e
  rating, como as outras.
  - Provas: `src/stats/derive.test.ts` (`motionEvents` grava `config: "all"`),
    `src/stl/round.test.ts` (`stlOutputEvents` grava `config: "all"`),
    `src/storage/migrate.test.ts` (migração de `vim-motion` `"all"`),
    `src/storage/review.test.ts` (`recordVimMotionReview` com `level: "all"`),
    `src/storage/backup.test.ts` (export/import preserva resultados `"all"` e
    `StoredSettings.all`), `src/ui/App.test.tsx` (rodada em Todos grava
    histórico, eventos e cartões de revisão).
- **AC-9**: abrir pelo Diário um bloco de nível específico usa o nível do
  bloco e desliga Todos naquele treino.
  - Provas: `src/ui/App.test.tsx` (abrir bloco do Diário com nível para
    `vim-motion`, `arithmetic`, `estimation`, `sums` desliga Todos naquele
    treino e aplica o nível do bloco), `src/ui/DailyScreen.test.tsx`.

## Modelos e assinaturas definidos no spec

- `src/vim/levels.ts`: `MotionSelection = Level | "all"`, `ALL_MOTION_LEVELS`,
  `isMotionLevel`, `isMotionSelection`.
- `src/vim/drills/target.ts`: `generateTarget(seed: number, index: number, selection: MotionSelection): VimTarget`.
- `src/vim/round.ts`: `RoundConfig.level: MotionSelection`; `pressRoundKey` usa
  `7` quando `config.level === "all"`.
- `src/storage/vim.ts`: `VimSettings.level: MotionSelection`,
  `VimResult.level: MotionSelection`, `vimSummary` e `assistedRoundCount` com
  `MotionSelection`.
- `src/stats/derive.ts`: `motionEventConfig(level: MotionSelection): string`.
- `src/stl/drill.ts`: `StlSelection = StlLevel | "all"`, `isStlLevel`,
  `isStlSelection`, `modelLevel(model: StlModel): StlLevel`,
  `generateStlItem(seed, index, selection: StlSelection, models?)`.
- `src/stl/round.ts`: `StlRoundConfig.level: StlSelection`; `stlOutputEvents`
  usa `config: "all"` quando `round.config?.level === "all"`.
- `src/storage/stl.ts`: `StlSettings.level: StlSelection`, `StlResult.level: StlSelection`.
- `src/gen/arithmetic.ts`: `ALL_ARITHMETIC: ArithmeticSettings` (4 operações).
- `src/gen/factoring.ts`: `ALL_FACTORING: FactoringSettings` (6 níveis).
- `src/storage/history.ts`: `AllMode = "arithmetic" | "factoring" | "estimation" | "sums"`,
  `ALL_MODES`, `isAllMode`, `StoredSettings.all: Readonly<Record<AllMode, boolean>>`,
  `effectiveModeParams(settings: StoredSettings, mode: Mode): ModeSettings[Mode]`.

## Decisões do dono (2026-12-04)

- A opção é o botão **Todos**, como o da Edição do Vim (T92, AC-9). Onde o
  nível é uma lista (`select`), entra como a última opção dela.
- Entram seis treinos: Vim Movimento, STL, Fatoração, Aritmética, Estimativa
  e Somatórios (a Edição do Vim já ganha na T92; GDB Comandos, GDB Saída,
  Shell e Regex ganham em T95, T98, T99 e T100). Nos que já têm uma
  configuração equivalente, **Todos** só a fixa.
- Sorteio por item mais fino: no STL, os 19 modelos com a mesma chance.
- Vim Movimento: cada alvo sorteia um nível de 2 a 7 com a mesma chance e
  exige um comando dele; as teclas de todos os níveis valem. O nível 1 fica
  fora do sorteio.
- Aritmética: o padrão do app (estilo Zetamac, faixas do nível 4).
- A configuração da pessoa fica guardada enquanto Todos está ligado.
- Rodadas em Todos alimentam o aprendizado normalmente; Todos tira o viés
  do sorteio, não do registro.
- Feita depois da T90, que cria o seletor de nível.
- Um bloco do Diário com nível específico vale e desliga Todos.

## A resolver no spec

- Vira ADR no passo de spec: o sorteio de Todos em cada treino e o formato
  salvo (escolha e resultado), alinhado ao da T92.
- Se o ótimo de um alvo do Vim em Todos muda ao liberar todas as teclas, o
  alvo continua exigindo um comando do nível sorteado.
- Todo gerador mexido mantém o teste de propriedade.
- Migrar o backup/importação se o formato mudar.

## Out of scope

- A Edição do Vim (T92).
- Link ou código com a seed para desafiar amigos (T93).
- Treinos sem progressão de nível.

## Files owned

- `src/vim/`, `src/stl/`, `src/gen/`, `src/stats/`, `src/storage/`,
  `src/ui/VimScreen.tsx`, `src/ui/vim/`, `src/ui/StlScreen.tsx`,
  `src/ui/ConfigScreen.tsx`, `src/ui/App.tsx`, `src/ui/DailyScreen.tsx`,
  `src/ui/progress/`, `tests/`

## Subtasks (one commit each)

- [x] spec — `docs(T94): specify unbiased Todos option acceptance criteria`
- [x] tests — `test(T94): add failing tests for unbiased Todos option`
- [x] models — `feat(T94): add Todos models and type signatures`
- [x] behaviour — `feat(T94): implement unbiased Todos option across six drills`
- [x] quality — `chore(T94): pass lint, format, coverage and e2e gates`
- [x] docs — `docs(T94): record unbiased Todos option log`

## Log

- 2026-12-04: nota criada no refinamento da T90; falta refinar.
- 2026-12-04: refinada com o dono; decisões e spec registrados.
- 2026-12-06: GDB Saída movido para a T98 (junto com os novos 6 níveis); T94
  fica com os seis treinos restantes.
- 2026-12-07: spec fechado em `ADR-T94-1`, com provas nomeadas para AC-1..AC-9 e
  assinaturas definidas na branch `task/T94-unbiased-all`.
- 2026-12-07 — UNATTENDED CHOICE: `DEFAULT_ARITHMETIC` em
  `src/gen/arithmetic.ts` tem `operations: ["add", "mul"]` (padrão Zetamac
  coberto por teste unitário), enquanto T94 pede explicitamente quatro
  operações e faixas `2–100` / `2–12 × 2–100` para **Todos** em Aritmética;
  criado `ALL_ARITHMETIC` com as 4 `OPERATIONS` mantendo `DEFAULT_ARITHMETIC`
  intacto, e normalizada a ordem das operações em `ArithmeticFields` para que
  selecionar as 4 operações manualmente divida o mesmo histórico de **Todos**.
- 2026-12-07 — TEST REPAIR: `src/ui/VimScreenEdit.test.tsx` ("the Movimento item goes back to the motion drill"), ainda verificava ausência de `radio` `"Todos"` ao voltar para Vim Movimento (o commit de testes atualizou apenas o primeiro caso na linha 114 e deixou a linha 539), trocado para verificar ausência de `"1 · Operadores"` conforme AC-1 (Vim Movimento também oferece **Todos**).
- 2026-12-07 — TEST REPAIR: `src/ui/App.test.tsx` ("toggling Todos on/off preserves manual config..."), lia `loadEvents(store)` (`popis.events.v1`, que não recebe sessões de cálculo) em vez de `loadAllEvents(store)` para verificar eventos de uma rodada de Aritmética, trocado para `loadAllEvents(store)` conforme AC-8 (rodadas de cálculo contam eventos via histórico como as outras).
- 2026-12-07 — TEST REPAIR: `src/vim/drills/target.test.ts` ("generateTarget in all mode samples levels 2..7 uniformly and requires the sampled level"), estourava o limite padrão de 20 s sob instrumentação de cobertura (`vitest run --coverage`) por executar 600 buscas BFS de `generateTarget`; adicionado `{ timeout: 120_000 }` conforme `ADR-T37-1` sem alterar iterações nem asserções (AC-2).
- 2026-12-07 — TEST REPAIR: `tests/e2e/mobile.spec.ts` ("every mode fits a phone in config, game and results"), percorria os 8 modos × 3 telas dentro do timeout padrão de 30 s sob carga de 4 workers do Playwright; adicionado `test.setTimeout(120_000)` como em `coherence.spec.ts` sem alterar nenhuma asserção (AC-1).
- 2026-12-07: opção **Todos** implementada nos seis treinos (`vim-motion`, `stl`, `factoring`, `arithmetic`, `estimation`, `sums`), com `ADR-T94-1` atualizado para `accepted` e status da task alterado para `review`. Gate `npm run check` verde após a etapa de qualidade (typecheck, lint, format, 315 arquivos / 6014 testes no Vitest e `vite build`); `prettier --check` verde nos docs editados.
- Manual checks: alternar **Todos** ligado/desligado nos 6 treinos no navegador (Vim Movimento, STL, Fatoração, Aritmética, Estimativa e Somatórios) e conferir que as configurações manuais salvas são restauradas ao desligar.
