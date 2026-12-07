---
id: T91
title: Telas - caixas de seleção restantes
status: review
wave: 0
branch: task/T91-remaining-checkboxes
depends_on: [T89, T90]
adrs: []
tags: [task]
---

# T91 Telas - caixas de seleção restantes

## Goal

Nenhuma caixa em estilo `[x]` resta no app.

## Spec

- **AC-1**: Os grupos de erro em `CompileScreen` (`compile-groups-details`, mantendo `<details>` recolhido por padrão e `<summary>Grupos de erro</summary>`) e as classes de bug em `WaScreen` (`wa-classes-details`, mantendo `<details>` recolhido por padrão e `<summary>Classes de bug</summary>`) usam `ChoiceCard` (`src/ui/common/Form.tsx`) em grade `.choice-grid`, mantendo o último item marcado desabilitado (`disabled={only}`). Sem redesenho de tela (redesenho de Maratona fica para T96).
  - Testes: `src/ui/CompileScreen.test.tsx` (`"group checkboxes render as ChoiceCards inside compile-groups-details with last checked disabled"`), `src/ui/WaScreen.test.tsx` (`"bug class checkboxes render as ChoiceCards inside wa-classes-details with last checked disabled"`).
- **AC-2**: `"CE conta penalidade"` em `IcpcScreen` e `"Bloco de digitação"` em `DailyScreen` usam `Switch` (`src/ui/common/Form.tsx`), mantendo persistência e rótulos acessíveis (`getByRole("checkbox", ...)`).
  - Testes: `src/ui/IcpcScreen.test.tsx` (`"CE conta penalidade renders as Switch"`), `src/ui/DailyTypingBlock.test.tsx` (`"Bloco de digitação renders as Switch without legacy .op label"`).
- **AC-3**: O novo componente compartilhado `CheckLine` (`src/ui/common/CheckLine.tsx` e `src/ui/common/CheckLine.css`, usando apenas tokens CSS de `src/ui/theme.css`) renderiza `<label className={...}>` com `<input type="checkbox">` desenhado como quadrado (`appearance: none`, borda `var(--muted)`, preenchimento e borda `var(--accent)` quando marcado e `✓` em `::after` com `color: var(--bg)`), linha inteira clicável, sem relevo de cartão (sem borda nem `box-shadow` no `<label>`), com `Tab` e `Space` funcionando nativamente no `<input>`. Usado pelos itens de `GuideScreen` (`className="guide-check"`) e pelas linhas marcáveis `LerLines` em `src/ui/regex/MatchLines.tsx` (`className="regex-ler-label"`). Em `@media print` do Guia (`src/ui/app.css`), `.guide .guide-check > input[type="checkbox"]` mantém caixa vazia (`border: 1pt solid var(--surface)`, `::after { content: none }`), preservando `tests/e2e/guide.spec.ts`.
  - Testes: `src/ui/common/common.test.tsx` (`"CheckLine renders flat clickable row with drawn checkbox, forwards change/disabled/ariaLabel and uses only CSS tokens"`), `src/ui/GuideScreen.test.tsx` (`"guide items use CheckLine without card elevation"`), `src/ui/RegexScreen.test.tsx` (`"ler mode lines use CheckLine without card elevation"`).
- **AC-4**: O CSS `[x]` / `[ ]` em `src/ui/app.css` (`label:not(.choice-card, .switch)...` e `content: "[x]"` / `"[ ]"`) e classes legadas não mais usadas (`.icpc-ce-toggle`, `.compile-group-list`, `.vim-kinds`, `.vim-kinds-details`, `.vim-kind-family`, `.op`, `.guide-check::before`) são apagados; nenhuma tela mostra `[x]` ou `[ ]`; nenhuma tela alterada tem rolagem horizontal em viewport de `390 px`.
  - Testes: `src/ui/common/common.test.tsx` (`"app.css removes [x] and [ ] checkbox rules and legacy classes"`), `tests/colors.test.ts`, `tests/e2e/guide.spec.ts`, `tests/e2e/remaining-checkboxes.spec.ts` (`"T91: remaining screens use ChoiceCard, Switch and flat CheckLine without [x] styles or horizontal overflow at 390 px"`).

## Contrato de modelos (`src/ui/common/CheckLine.tsx`)

```ts
export interface CheckLineProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function CheckLine(props: CheckLineProps): ReactNode;
```

## Decisões do dono (2026-12-04)

- Fora do grupo Código, só a troca das caixas.
- Um controle por natureza: listas em cartão marcável; liga/desliga em
  interruptor; itens do Guia e linhas do Regex em quadradinho com ✓.

## Out of scope

- Redesenho das telas de Maratona, do Diário e do Guia.

## Files owned

- `src/ui/common/CheckLine.tsx`, `src/ui/common/CheckLine.css`, `src/ui/common/common.test.tsx`
- `src/ui/CompileScreen.tsx`, `src/ui/CompileScreen.test.tsx`
- `src/ui/WaScreen.tsx`, `src/ui/WaScreen.test.tsx`
- `src/ui/IcpcScreen.tsx`, `src/ui/IcpcScreen.test.tsx`
- `src/ui/DailyScreen.tsx`, `src/ui/DailyTypingBlock.test.tsx`
- `src/ui/GuideScreen.tsx`, `src/ui/GuideScreen.test.tsx`
- `src/ui/regex/MatchLines.tsx`, `src/ui/RegexScreen.test.tsx`
- `src/ui/app.css`
- `tests/e2e/remaining-checkboxes.spec.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T91): specify remaining checkboxes acceptance criteria`
- [x] tests — `test(T91): add failing tests for remaining checkboxes`
- [x] models — `feat(T91): add CheckLine component signature`
- [x] behaviour — `feat(T91): replace remaining [x] checkboxes with ChoiceCard, Switch and CheckLine`
- [x] quality — `chore(T91): pass lint, format and coverage ratchet`
- [x] docs — `docs(T91): record remaining checkboxes log`

## Log

- 2026-12-04: nota criada na divisão da T90.
- 2026-12-07: branch `task/T91-remaining-checkboxes` criado a partir de `main`; spec detalhado com testes para AC-1..AC-4 e contrato de `CheckLine`.
- 2026-12-07: testes (AC-1..AC-4), contrato `CheckLine`, implementação (`ChoiceCard` em `CompileScreen` e `WaScreen`, `Switch` em `IcpcScreen` e `DailyScreen`, `CheckLine` em `GuideScreen` e `MatchLines`, remoção das regras `[x]`/`[ ]` e classes legadas de `src/ui/app.css`) e ajustes de qualidade/coerência concluídos; status alterado para `review`.
- 2026-12-07 — BLOCKED (batch, owner): `npm run coverage` fails on `src/ui/**` (lines 99.97% < 100%, statements 99.96% < 100%, branches 96.98% < 97%) due to uncovered code inherited from `main` outside T91's *Files owned* (`src/ui/ref/RefParts.tsx:115` and `src/ui/KactlScreen.tsx:367`); cannot edit files outside *Files owned* or `vite.config.ts` without owner approval. Recommended fix: add tests covering `RefTopicEditorial` (empty/undefined `meta`) and `KactlScreen` `rowSummary` (`noteWhen` fallback) on `main`, or allow T91 to update those tests / `vite.config.ts`.
- 2026-12-07: após merge da correção de cobertura da `main` (`df8f310`), `npm run check` (314 arquivos, 5978 testes), `npm run coverage` e `npm run test:e2e` (118 testes) passaram sem ressalvas; task mantida em `review`.
- Manual checks: conferir visualmente no navegador as telas alteradas (`CompileScreen`, `WaScreen`, `IcpcScreen`, `DailyScreen`, `GuideScreen` e `RegexScreen` no modo Ler) e a impressão do Guia.
