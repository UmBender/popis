---
id: T105
title: Referência - introduções e visuais de Python
status: review
wave: 0
branch: task/T105-py-ref-visuals
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T105 Referência - introduções e visuais de Python

## Goal

Escrever as introduções editoriais (resumo curto, introdução do tópico e tabela
comparativa onde útil), o enriquecimento de exemplos completos (`explain` e
`annotations`) e as explicações visuais declarativas para os nove tópicos da
Referência de Python (`io`, `perf`, `recursion`, `structures`, `sorting`,
`iter_func`, `numbers`, `strings` e `pitfalls`), aplicando os formatos da
[[T102 Referência - componentes declarativos de explicação visual|T102]] apenas
onde ajudam a compreender o comportamento em Python 3.9 / PyPy.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e nos contratos definidos na
[[T101 Referência - nova navegação, modelo e filtros|T101]] (`SectionMeta`,
`ComparisonTable`, `ExampleDraft.explain`, `ExampleDraft.annotations`) e na
[[T102 Referência - componentes declarativos de explicação visual|T102]]
(`VisualBlock`, `DiagramSpec`, `layoutDiagram`).

### Escopo e exportações

- Tópicos cobertos (`PY_TOPICS = ["io", "perf", "recursion", "structures", "sorting", "iter_func", "numbers", "strings", "pitfalls"]`):
  - `src/ref/py/io.ts`: exporta `IO: readonly EntryDraft[]` e `IO_META: SectionMeta` (tópico `io` — *Entrada e saída rápidas*).
  - `src/ref/py/perf.ts`: exporta `PERF: readonly EntryDraft[]` e `PERF_META: SectionMeta` (tópico `perf` — *Desempenho*).
  - `src/ref/py/recursion.ts`: exporta `RECURSION: readonly EntryDraft[]` e `RECURSION_META: SectionMeta` (tópico `recursion` — *Recursão*).
  - `src/ref/py/structures.ts`: exporta `STRUCTURES: readonly EntryDraft[]` e `STRUCTURES_META: SectionMeta` (tópico `structures` — *Estruturas*).
  - `src/ref/py/sorting.ts`: exporta `SORTING: readonly EntryDraft[]` e `SORTING_META: SectionMeta` (tópico `sorting` — *Ordenação*).
  - `src/ref/py/iter_func.ts`: exporta `ITER_FUNC: readonly EntryDraft[]` e `ITER_FUNC_META: SectionMeta` (tópico `iter_func` — *itertools e functools*).
  - `src/ref/py/numbers.ts`: exporta `NUMBERS: readonly EntryDraft[]` e `NUMBERS_META: SectionMeta` (tópico `numbers` — *Números*).
  - `src/ref/py/strings.ts`: exporta `STRINGS: readonly EntryDraft[]` e `STRINGS_META: SectionMeta` (tópico `strings` — *Strings*).
  - `src/ref/py/pitfalls.ts`: exporta `PITFALLS: readonly EntryDraft[]` e `PITFALLS_META: SectionMeta` (tópico `pitfalls` — *Armadilhas*).
  - `src/ref/py/index.ts`: passa os nove `*_META` como quarto elemento das linhas correspondentes em `TABLE` para popular `PY_SECTIONS`.
- Cada `*_META: SectionMeta` define:
  - `summary`: resumo curto aparado e não vazio (1 frase concisa em PT-BR) para o cartão do tópico na capa `#py`.
  - `intro`: introdução editorial prática e objetiva em PT-BR para a página `#py/<tópico>`, destacando particularidades de Python 3.9 e PyPy quando aplicável.
  - `comparison`: `ComparisonTable` com `caption` aparado e não vazio, `head` com pelo menos 2 colunas e `rows` com pelo menos 2 linhas de largura igual a `head.length`, todas as células aparadas e não vazias, comparando alternativas reais do tópico (ex.: `input()` vs `sys.stdin.readline` vs `sys.stdin.buffer.read().split()` em `io`; PyPy vs CPython / concatenação `+=` vs `join` / matriz 2D vs lista plana em `perf`; `setrecursionlimit` vs `threading.stack_size` vs DFS iterativo em `recursion`; `list` vs `deque` vs `heapq` vs `bisect` vs `set`/`dict` em `structures`; `list.sort`/`sorted` vs `key=` vs `cmp_to_key` em `sorting`; `accumulate` vs `groupby` vs `lru_cache` vs geradores em `iter_func`; `int` arbitrário vs `//`/`%` vs `pow(a, b, mod)` vs `Fraction`/`Decimal`/`float` em `numbers`; slicing vs `split`/`join` vs `f-string` vs `removeprefix` em `strings`; `[[0]*m]*n` vs comprehension, cópia rasa vs profunda, `is` vs `==`, argumento padrão mutável em `pitfalls`).
- Revisão dos exemplos completos (`ExampleDraft`):
  - Enriquecer exemplos-chave de todos os nove tópicos com `explain` (explicação direta do exemplo completo) e/ou `annotations` (`readonly ExampleAnnotation[]` com `code` e `note` aparados e não vazios).
  - Preservar o código dos exemplos existentes sempre que possível e manter compatibilidade estrita com Python 3.9 nos verbetes sem `judge: true`; se algum código precisar de ajuste, atualizar `src/ref/py/outputs.ts` via `npm run ref:oracle`.
- Visuais declarativos (`EntryDraft.visuals?: readonly VisualBlock[]`):
  - Adicionar `visuals` apenas nos verbetes em que código/saída anotado (`annotated`), tabela passo a passo (`steps`) ou diagrama SVG (`diagram`: `memory`, `range`, `sequence`, `tree`, `bitmask`) esclarece o comportamento em Python 3.9 / PyPy — sem forçar em verbetes triviais (ex.: `print_sep_end`, `print_unpack`, `ord_chr`, `str_zfill`).
  - Cobrir obrigatoriamente os nove tópicos, incluindo: `deque` (`sequence`), `heapq_min` (`tree`), `bisect_left` e `bisect_right` (`range`), `slicing` (`range` ou `memory`), `shallow_matrix_mul` (`memory` ou `annotated` mostrando aliasing), `bitpack_int` ou `int_base_bin_hex` (`bitmask`), e ao menos dois verbetes em `iter_func` (`accumulate`, `groupby`, `lru_cache` ou `pairwise`).
  - Utilizar exclusivamente tokens de cor de `src/ui/theme.css` via `VisualTone` (`accent`, `correct`, `wrong`, `warning`, `muted`) — zero literais de cor em `src/`.

### Critérios de aceitação

- **AC-1 (Metadados editoriais e tabelas comparativas nos 9 tópicos de Python):**
  Cada uma das 9 seções em `PY_SECTIONS` (`io`, `perf`, `recursion`, `structures`, `sorting`, `iter_func`, `numbers`, `strings`, `pitfalls`) possui `summary`, `intro` e `comparison` definidos, com strings aparadas e não vazias, `comparison.caption` não vazio, `comparison.head.length >= 2`, `comparison.rows.length >= 2` e todas as linhas com largura igual a `comparison.head.length`.
  *Testes:* `src/ref/py/visuals.test.ts` (`"all 9 Python sections define trimmed summary, intro and valid comparison table"`).
- **AC-2 (Cobertura criteriosa de visuais nos 9 tópicos e formatos declarativos):**
  Cada um dos 9 tópicos de Python tem ao menos um verbete com `visuals` não vazio; os verbetes centrais (`deque`, `heapq_min`, `bisect_left`, `bisect_right`, `slicing`, `shallow_matrix_mul` e ao menos dois verbetes de `iter_func`) possuem `visuals`; os visuais de Python cobrem todos os três `VisualBlock.kind` (`annotated`, `steps`, `diagram`) e todas as cinco famílias de `DiagramSpec.type` (`memory`, `range`, `sequence`, `tree`, `bitmask`); verbetes triviais (`print_sep_end`, `print_unpack`, `ord_chr`, `str_zfill`) não possuem `visuals`.
  *Testes:* `src/ref/py/visuals.test.ts` (`"each of the 9 Python topics has visuals on key entries without forcing trivial ones"`, `"Python visuals cover all three VisualBlock kinds and all five DiagramSpec types"`).
- **AC-3 (Validade estrutural, geométrica, acessibilidade e pureza de tokens dos visuais):**
  Todo `VisualBlock` nos 9 tópicos de Python tem `title` aparado e não vazio (e `caption` aparado quando presente); todo `annotated` tem `rows` não vazias com `code` e `note` aparados; todo `steps` tem `columns.length >= 2`, `rows.length >= 1` e linhas com largura igual a `columns.length`; todo `diagram` gera via `layoutDiagram` um `DiagramLayout` com `width > 0`, `height > 0`, `ariaLabel` não vazio, todas as primitivas dentro do `viewBox` e somente tokens `var(--...)` declarados em `src/ui/theme.css`.
  *Testes:* `src/ref/py/visuals.test.ts` (`"all Python visual blocks have consistent structure and valid bounded diagram layouts"`), `tests/colors.test.ts`, `tests/purity.test.ts`.
- **AC-4 (Exemplos enriquecidos e compatibilidade Python 3.9 / oráculo):**
  Cada um dos 9 tópicos possui ao menos um exemplo completo enriquecido com `explain` ou `annotations` (`code` e `note` aparados e não vazios), todos os campos opcionais preenchidos seguem `trim()`, verbetes sem `judge: true` permanecem compatíveis com Python 3.9, e todos os códigos e saídas dos exemplos continuam válidos perante `src/ref/py/outputs.ts`.
  *Testes:* `src/ref/py/visuals.test.ts` (`"Python enriched examples have trimmed explain and valid annotations across all 9 topics"`), `src/ref/py/content.test.ts`, `src/ref/py/compat.test.ts`, `src/ref/examples.test.ts`, `src/ref/model.test.ts`.
- **AC-5 (Compatibilidade de renderização na tela sem editar UI):**
  Os verbetes e metadados dos 9 tópicos funcionam com `RefScreen` e `VisualBlocksSection` sem modificar nenhum arquivo em `src/ui/`, mantendo `src/ui/RefScreen.test.tsx` verde.
  *Testes:* `src/ui/RefScreen.test.tsx`.

## Out of scope

- C++ (`T103`, `T104`) e KACTL (`T106`).
- Mudanças nos componentes visuais (`src/ui/`), em `src/ref/model.ts`, `src/ref/visualLayout.ts` ou nas regras de compatibilidade Python 3.9 (`src/ref/py/compat.ts`).

## Files owned

- `docs/tasks/T105 Referência - introduções e visuais de Python.md`
- `src/ref/py/io.ts`
- `src/ref/py/perf.ts`
- `src/ref/py/recursion.ts`
- `src/ref/py/structures.ts`
- `src/ref/py/sorting.ts`
- `src/ref/py/iter_func.ts`
- `src/ref/py/numbers.ts`
- `src/ref/py/strings.ts`
- `src/ref/py/pitfalls.ts`
- `src/ref/py/classes.ts`
- `src/ref/py/index.ts`
- `src/ref/py/visuals.test.ts`
- `src/ref/py/outputs.ts` (somente se algum código de exemplo precisar ser atualizado via `npm run ref:oracle`)

## Subtasks (one commit each)

- [x] spec — `docs(T105): specify Python reference intros and visuals acceptance criteria`
- [x] tests — `test(T105): add failing tests for Python section intros and visuals`
- [x] models — `feat(T105): export Python section metadata stubs in index`
- [x] behaviour — `feat(T105): add Python intros, comparisons, annotations and visuals`
- [x] quality — `chore(T105): pass lint, format and coverage`
- [x] docs — `docs(T105): record Python reference visuals log`

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T105-py-ref-visuals` criada a partir de `task/T102-reference-visuals` e spec detalhada com AC-1..AC-5.
- 2026-12-07 — UNATTENDED CHOICE: incluir `src/ref/py/classes.ts` em *Files owned* (além dos 9 módulos principais) porque seus verbetes integram os tópicos `structures`, `sorting` e `iter_func` em `src/ref/py/index.ts`, sem sobreposição com nenhuma outra task; e usar `src/ref/py/visuals.test.ts` para os testes específicos da `T105` sem alterar `src/ui/`.
- 2026-12-07: testes (`src/ref/py/visuals.test.ts`), stubs de metadados (`src/ref/py/index.ts`), introduções/tabelas comparativas/exemplos enriquecidos/visuais declarativos nos 9 tópicos (`io`, `perf`, `recursion`, `structures`, `sorting`, `iter_func`, `numbers`, `strings`, `pitfalls`) implementados e validados no passo de qualidade (`npm run check` e `npm run coverage`).
- 2026-12-07 — Manual checks: revisar visualmente no navegador (`#py` e páginas `#py/<tópico>`) a legibilidade das introduções, tabelas comparativas e diagramas SVG renderizados.
