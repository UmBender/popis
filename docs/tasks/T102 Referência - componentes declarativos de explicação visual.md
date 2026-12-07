---
id: T102
title: Referência - componentes declarativos de explicação visual
status: review
wave: 0
branch: task/T102-reference-visuals
depends_on: [T101]
adrs: [ADR-T97-1]
tags: [task, ui]
---

# T102 Referência - componentes declarativos de explicação visual

## Goal

Implementar os tipos puros (fora de `src/ui/`) e os componentes declarativos
de explicação visual da Referência definidos no
[[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]],
usando apenas tokens da paleta Kanagawa Dragon (`src/ui/theme.css`), sem
dependências novas e com cobertura de testes unitários e de componente.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e no protótipo `docs/proposals/telas/b/referencia.html`.

### Contratos de tipos e módulos puros

- `src/ref/visual.ts` (puro, sem DOM/React):
  - `VisualTone`: `"accent" | "correct" | "wrong" | "warning" | "muted"`.
  - `AnnotatedRow`: `{ readonly code: string; readonly note: string; readonly kind?: "code" | "output" }`.
  - `AnnotatedVisualBlock`: `{ readonly kind: "annotated"; readonly title: string; readonly caption?: string; readonly lang?: HighlightLang | null; readonly rows: readonly AnnotatedRow[] }`.
  - `StepCell`: `string | { readonly text: string; readonly code?: boolean; readonly tone?: VisualTone }`.
  - `StepRow`: `{ readonly cells: readonly StepCell[] }`.
  - `StepsVisualBlock`: `{ readonly kind: "steps"; readonly title: string; readonly caption?: string; readonly columns: readonly string[]; readonly rows: readonly StepRow[] }`.
  - `MemoryCell`: `{ readonly value: string; readonly label?: string; readonly state?: "used" | "free" | "active" | "warning" | "wrong" }`.
  - `DiagramRange`: `{ readonly from: number; readonly to: number; readonly label: string; readonly tone?: VisualTone; readonly position?: "top" | "bottom"; readonly halfOpen?: boolean }`.
  - `DiagramMarker`: `{ readonly index: number; readonly label: string; readonly tone?: VisualTone; readonly position?: "top" | "bottom" }`.
  - `DiagramSpec` (união discriminada por `type`):
    - `"memory"`: `cells`, `ranges?`, `markers?` (contêiner contíguo / `size` vs `capacity`).
    - `"range"`: `items`, `ranges`, `markers?` (intervalos `[begin, end)` e ponteiros).
    - `"sequence"`: `mode: "stack" | "queue" | "deque"`, `items`, `ops?`.
    - `"tree"`: `nodes` (`id`, `label`, `parent?`, `side?`, `note?`, `tone?`), `edges?` (`from`, `to`, `label?`, `dashed?`, `tone?`).
    - `"bitmask"`: `rows` (`label?`, `bits`, `highlight?`, `tone?`), `showIndices?`.
  - `DiagramVisualBlock`: `{ readonly kind: "diagram"; readonly title: string; readonly caption?: string; readonly diagram: DiagramSpec }`.
  - `VisualBlock`: `AnnotatedVisualBlock | StepsVisualBlock | DiagramVisualBlock`.
- `src/ref/model.ts`:
  - Reexporta `VisualBlock` (e `export type * from "./visual"` ou `export type { VisualBlock } from "./visual"`), mantendo `Entry.visuals?: readonly VisualBlock[]`.
- `src/ref/visualLayout.ts` (puro, sem DOM/React):
  - `SvgPrimitive`: `SvgRect | SvgLine | SvgCircle | SvgText` com cores restritas a tokens `var(--...)` de `src/ui/theme.css`.
  - `DiagramLayout`: `{ readonly width: number; readonly height: number; readonly viewBox: string; readonly ariaLabel: string; readonly shapes: readonly SvgPrimitive[] }`.
  - `layoutDiagram(spec: DiagramSpec): DiagramLayout` calcula a geometria determinística de todas as cinco famílias de diagrama dentro do `viewBox`.
- `src/ui/ref/VisualBlocks.tsx` e `src/ui/ref/RefParts.css`:
  - `VisualBlocksSection({ visuals, defaultLang, testId })` renderiza `<section className="ref-block" data-testid={testId}>` com `<h3>Explicação visual</h3>` e uma grade `.visual-grid` com `.visual-block[data-visual=...]`, ocultando tudo quando `visuals` é `undefined` ou vazio.
  - Suporta os três formatos (`annotated` com `<Highlighted>`, `steps` com tabela declarativa, `diagram` com `<svg role="img" aria-label={...}>` + `<title>`).
- `src/ui/RefScreen.tsx` e `src/ui/KactlScreen.tsx`:
  - `RefScreen` renderiza `VisualBlocksSection` entre *Complexidade* e *Exemplos completos* (`testId="ref-visuals"`).
  - `KactlScreen` renderiza `VisualBlocksSection` em `NoteDetails` antes de *Como funciona* (`testId="kactl-visuals"`).

### Critérios de aceitação

- **AC-1 (Tipos puros para os três formatos visuais):**
  `src/ref/visual.ts` define a união discriminada `VisualBlock` (`annotated`, `steps`, `diagram`) e todas as especificações puras sem DOM/React; `src/ref/model.ts` reexporta `VisualBlock` e os testes de contrato em `src/ref/model.test.ts`, `src/ref/join.test.ts` e `src/ref/kactl/notes/index.test.ts` usam a forma completa.
  *Testes:* `src/ref/visualLayout.test.ts` (`"pure visual types cover annotated, steps and all diagram specs"`), `src/ref/model.test.ts`, `src/ref/join.test.ts`, `src/ref/kactl/notes/index.test.ts`.
- **AC-2 (Geometria SVG pura e determinística sem literais de cor):**
  `layoutDiagram` em `src/ref/visualLayout.ts` gera coordenadas válidas dentro de `viewBox` para `memory`, `range`, `sequence`, `tree` e `bitmask`, emitindo apenas tokens `var(--...)` de `src/ui/theme.css`.
  *Testes:* `src/ref/visualLayout.test.ts` (`"layoutDiagram computes bounded memory layout for used and free cells"`, `"layoutDiagram computes half-open [begin, end) ranges and end markers"`, `"layoutDiagram computes stack, queue and deque sequence layouts"`, `"layoutDiagram computes deterministic tree and heap node positions with edges"`, `"layoutDiagram computes aligned MSB-to-LSB bitmask rows"`, `"layoutDiagram handles empty collections and emits only Kanagawa Dragon CSS tokens"`), `tests/colors.test.ts`, `tests/purity.test.ts`.
- **AC-3 (Componente de código e saída anotados):**
  `annotated` renderiza pares alinhados código/saída + nota explicativa, usando `<Highlighted>` em linhas de código (`kind !== "output"`) e texto simples em linhas de saída (`kind: "output"`) ou quando `lang: null`.
  *Testes:* `src/ui/ref/VisualBlocks.test.tsx` (`"renders annotated code with syntax highlight and plain output rows"`).
- **AC-4 (Componente de passo a passo de estado):**
  `steps` renderiza tabela com cabeçalhos `columns` e linhas `rows`, suportando células simples, células de código (`code: true`) e tons semânticos (`tone`).
  *Testes:* `src/ui/ref/VisualBlocks.test.tsx` (`"renders step-by-step state table with code and toned cells"`).
- **AC-5 (Renderizador SVG declarativo acessível e responsivo):**
  `diagram` renderiza `<svg role="img" aria-label={...} viewBox={...}>` com `<title>` acessível e todas as primitivas (`rect`, `line` com seta opcional, `circle`, `text`) estilizadas com tokens de `src/ui/theme.css`.
  *Testes:* `src/ui/ref/VisualBlocks.test.tsx` (`"renders accessible SVG diagram with title, primitives and arrowheads"`), `tests/colors.test.ts`.
- **AC-6 (Integração condicional em `RefScreen` e `KactlScreen`):**
  O bloco **Explicação visual** aparece em `RefScreen` (entre *Complexidade* e *Exemplos completos*) e em `KactlScreen` (em `NoteDetails`) apenas quando o verbete ou nota do KACTL possui `visuals` não vazio.
  *Testes:* `src/ui/RefScreen.test.tsx` (`"renders Explicação visual section only when entry has visuals"`), `src/ui/KactlScreen.test.tsx` (`"renders Explicação visual section only when kactl note has visuals"`).

## Out of scope

- Preenchimento em massa dos visuais para os tópicos de C++, Python e KACTL (`T103`–`T106`).
- Passo a passo interativo/animado (decidido fora de escopo na T97).

## Files owned

- `docs/tasks/T102 Referência - componentes declarativos de explicação visual.md`
- `src/ref/visual.ts`
- `src/ref/visualLayout.ts`
- `src/ref/visualLayout.test.ts`
- `src/ref/model.ts`
- `src/ref/model.test.ts`
- `src/ref/join.test.ts`
- `src/ref/kactl/notes/index.test.ts`
- `src/ui/ref/VisualBlocks.tsx`
- `src/ui/ref/VisualBlocks.test.tsx`
- `src/ui/ref/RefParts.css`
- `src/ui/RefScreen.tsx`
- `src/ui/RefScreen.test.tsx`
- `src/ui/KactlScreen.tsx`
- `src/ui/KactlScreen.test.tsx`
- `vite.config.ts` (somente se algum limiar de cobertura subir no passo 6)

## Subtasks

- [x] Definir contratos puros (`src/ref/visual.ts`, `src/ref/model.ts`) e geometria SVG (`src/ref/visualLayout.ts`)
- [x] Escrever testes unitários e de componente para todos os AC-n (vermelhos antes da implementação)
- [x] Implementar os renderizadores declarativos (`VisualBlocks.tsx`, `RefParts.css`) e integrar em `RefScreen` e `KactlScreen`
- [x] Garantir `npm run check`, `npm run coverage` e `npm run test:e2e` verdes

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T102-reference-visuals` criada a partir de `task/T101-reference-ui-and-model` e spec detalhada com AC-1..AC-6.
- 2026-12-07: passos concluídos: `tests` (`a00e0d6`), `models` (`83b0974`), `behaviour` (`2cbcd92`) e `quality` (`8d522bd`). Sem desvios do spec (todos os arquivos dentro de *Files owned*; `vite.config.ts` não precisou de ajuste de limiar; nenhum ADR novo necessário além do `ADR-T97-1`).
- 2026-12-07: gates no passo `quality` (`8d522bd`): `npm run check` verde (`tsc --noEmit`, `eslint . --max-warnings 0`, `prettier --check .`, 310 arquivos / 5948 testes, `vite build`); `npm run coverage` verde em todos os limiares de `vite.config.ts`; `npm run test:e2e` verde (`117 passed`).
- 2026-12-07 — Manual checks: inspeção visual dos SVGs declarativos, blocos de código anotado e tabelas de passo a passo no navegador.
