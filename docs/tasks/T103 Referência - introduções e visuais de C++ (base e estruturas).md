---
id: T103
title: Referência - introduções e visuais de C++ (base e estruturas)
status: review
wave: 0
branch: task/T103-cpp-ref-visuals-core
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T103 Referência - introduções e visuais de C++ (base e estruturas)

## Goal

Escrever as introduções editoriais (com tabelas comparativas onde útil) e as
explicações visuais declarativas para os cinco primeiros tópicos da Referência
de C++ (`io`, `types`, `containers`, `algorithms` e `strings`), aplicando os
três formatos da [[T102 Referência - componentes declarativos de explicação visual|T102]]
apenas onde ajudam a entender o conceito.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e nos contratos definidos na
[[T101 Referência - nova navegação, modelo e filtros|T101]] (`SectionMeta`,
`ExampleDraft.explain`, `ExampleDraft.annotations`) e na
[[T102 Referência - componentes declarativos de explicação visual|T102]]
(`VisualBlock`, `DiagramSpec`, `layoutDiagram`).

### Escopo e exportações

- Tópicos cobertos (`CORE_TOPICS = ["io", "types", "containers", "algorithms", "strings"]`):
  - `src/ref/cpp/io.ts`: exporta `IO: readonly EntryDraft[]` e `IO_META: SectionMeta` (tópico `io` — *Template e I/O*).
  - `src/ref/cpp/types.ts`: exporta `TYPES: readonly EntryDraft[]` e `TYPES_META: SectionMeta` (tópico `types` — *Tipos e limites*).
  - `src/ref/cpp/containers.ts`: exporta `CONTAINERS: readonly EntryDraft[]` e `CONTAINERS_META: SectionMeta` (tópico `containers` — *Contêineres*).
  - `src/ref/cpp/algorithms.ts`: exporta `ALGORITHMS: readonly EntryDraft[]` e `ALGORITHMS_META: SectionMeta` (tópico `algorithms` — *Algoritmos*).
  - `src/ref/cpp/strings.ts`: exporta `STRINGS: readonly EntryDraft[]` e `STRINGS_META: SectionMeta` (tópico `strings` — *Strings*).
  - `src/ref/cpp/index.ts`: passa `IO_META`, `TYPES_META`, `CONTAINERS_META`, `ALGORITHMS_META` e `STRINGS_META` como quarto elemento das linhas correspondentes em `TABLE`, deixando os seis tópicos de `T104` intocados.
- Cada `*_META: SectionMeta` define:
  - `summary`: resumo curto não vazio (1 frase concisa em PT-BR) para o cartão do tópico na capa `#cpp`.
  - `intro`: introdução editorial prática e objetiva para a página `#cpp/<tópico>`.
  - `comparison`: `ComparisonTable` com `caption` não vazio, `head` com pelo menos 2 colunas e `rows` com pelo menos 2 linhas comparando alternativas reais do tópico (ex.: `cin`/`cout` vs `scanf`/`printf` vs `getline` em `io`; tipos inteiros/ponto flutuante e faixas em `types`; contêineres sequenciais/associativos e complexidades em `containers`; algoritmos de ordenação/busca/prefixos em `algorithms`; `string`/`string_view`/`stringstream`/busca em `strings`).
- Revisão dos exemplos completos (`ExampleDraft`):
  - Enriquecer exemplos-chave dos cinco tópicos com `explain` (explicação direta do exemplo) e/ou `annotations` (`readonly ExampleAnnotation[]` com `code` e `note` aparados e não vazios) onde esclarecem armadilhas ou passos do código completo.
  - Preservar o código dos exemplos existentes sempre que possível; se algum código precisar de ajuste, atualizar `src/ref/cpp/outputs.ts` via `npm run ref:oracle` (`g++`).
- Visuais declarativos (`EntryDraft.visuals?: readonly VisualBlock[]`):
  - Adicionar `visuals` apenas nos verbetes em que código/saída anotado (`annotated`), tabela de estado (`steps`) ou diagrama SVG (`diagram`) esclarecem o funcionamento — nunca forçando em verbetes triviais (como `bits_stdcpp`, `endl`, `int`).
  - Alvos mínimos por tópico, cobrindo os três formatos (`annotated`, `steps`, `diagram`) e todas as cinco famílias de diagrama (`memory`, `range`, `sequence`, `tree`, `bitmask`):
    - `io`: pelo menos 1 verbete com visual (ex.: `getline_after_extract` com `annotated` / `steps` mostrando o `\n` residual no buffer; opcionalmente `sync_with_stdio` ou `setprecision`).
    - `types`: pelo menos 1 verbete com visual (ex.: `shift_1ll` com `bitmask` comparando `1 << 40` em 32 bits com `1LL << 40` em 64 bits; opcionalmente `unsigned` ou `long_double`).
    - `containers`: visuais nos contêineres centrais, incluindo obrigatoriamente `vector` (`memory` de `size` vs `capacity`), `deque` (`sequence` `mode: "deque"`), `set` (`tree`), além de outros que se beneficiem (`stack`, `queue`, `priority_queue`, `bitset`).
    - `algorithms`: visuais nos algoritmos centrais, incluindo obrigatoriamente `sort` (`range` ou `steps` com `[begin, end)`), `lower_bound` (`range` com marcadores `lower_bound` / `upper_bound` em `[begin, end)`), `unique_erase` (`steps` ou `range` mostrando a cauda duplicada antes do `erase`), além de outros úteis (`partial_sum`, `nth_element`, `next_permutation`).
    - `strings`: visuais nos verbetes centrais de strings, como `kmp` (`steps` da função de prefixo `pi`), `z_function` (`range`/`steps` da janela `[l, r)`), `substr`/`find` (`range`) ou `string_view` (`memory`/`range` sem cópia).
  - Decisão explícita (`UNATTENDED CHOICE`): manter `src/ref/cpp/classes.ts` fora do escopo da `T103` (conforme `.batch/plan.md`, que delimita `T103` aos arquivos `io.ts`, `types.ts`, `containers.ts`, `algorithms.ts`, `strings.ts`) para evitar conflito com `T104` (que edita `extras` no mesmo arquivo) e manter o escopo enxuto.
  - Nota de compatibilidade com `T102`: em `src/ui/RefScreen.test.tsx`, o fixture mockado `withVisuals` do teste de `T102` (`"renders Explicação visual section only when entry has visuals"`) assume que `lower_bound` não tem `visuals` na entrada real; como `T103` adiciona `visuals` em `lower_bound`, esse fixture deve limpar `visuals: undefined` em `lower_bound` (sem alterar nenhum componente de `src/ui/`).

### Critérios de aceitação

- **AC-1 (Metadados editoriais e tabelas comparativas nos 5 tópicos):**
  Cada um dos cinco tópicos (`io`, `types`, `containers`, `algorithms`, `strings`) expõe `summary`, `intro` e `comparison` (com `caption`, `head.length >= 2`, `rows.length >= 2` e todas as linhas com `row.length === head.length`) via `sectionsOf("cpp")`.
  *Testes:* `src/ref/cpp/coreVisuals.test.ts` (`"each of the 5 core C++ topics has summary, intro and valid comparison table"`).
- **AC-2 (Visuais declarativos nos conceitos-chave sem forçar em verbetes triviais):**
  Cada um dos cinco tópicos possui ao menos um verbete com `visuals` não vazio (incluindo obrigatoriamente `vector`, `deque`, `set`, `lower_bound`, `unique_erase` e `sort`), cobrindo os três formatos (`annotated`, `steps`, `diagram`) e todas as cinco famílias de diagrama (`memory`, `range`, `sequence`, `tree`, `bitmask`), sem adicionar `visuals` em verbetes triviais (`bits_stdcpp`, `endl`, `int`).
  *Testes:* `src/ref/cpp/coreVisuals.test.ts` (`"each of the 5 core C++ topics has visuals on key entries without forcing trivial ones"`, `"T103 visuals cover all three VisualBlock kinds and all five DiagramSpec types"`).
- **AC-3 (Validade geométrica, acessibilidade e pureza de tokens dos visuais):**
  Todo `VisualBlock` nos 5 tópicos tem `title` não vazio; todo `annotated` tem `rows` não vazias com `code` e `note` aparados; todo `steps` tem `columns` e `rows` com largura consistente; todo `diagram` gera via `layoutDiagram` um `DiagramLayout` com `width > 0`, `height > 0`, `ariaLabel` não vazio, todas as primitivas dentro do `viewBox` e somente tokens `var(--...)` presentes em `src/ui/theme.css`.
  *Testes:* `src/ref/cpp/coreVisuals.test.ts` (`"all T103 visual blocks have consistent structure and valid bounded diagram layouts"`), `tests/colors.test.ts`, `tests/purity.test.ts`.
- **AC-4 (Explicações e anotações ligadas aos exemplos completos):**
  Nos 5 tópicos, cada tópico possui ao menos um exemplo completo enriquecido com `explain` ou `annotations` (`code` e `note` aparados e não vazios), todos os campos opcionais preenchidos seguem a higiene de texto (`trim()`), e todos os códigos e saídas dos exemplos continuam válidos perante o oráculo (`src/ref/cpp/outputs.ts`).
  *Testes:* `src/ref/cpp/coreVisuals.test.ts` (`"T103 enriched examples have trimmed explain and valid annotations across the 5 topics"`), `src/ref/examples.test.ts`, `src/ref/model.test.ts`.
- **AC-5 (Compatibilidade de renderização na tela sem editar UI):**
  Os verbetes e metadados dos 5 tópicos funcionam com `RefScreen` e `VisualBlocksSection` sem modificar nenhum componente em `src/ui/`, mantendo a suíte de UI (`src/ui/RefScreen.test.tsx`) verde.
  *Testes:* `src/ui/RefScreen.test.tsx`.

## Out of scope

- Demais tópicos de C++ (`T104`: `bits`, `math`, `random`, `pb_ds`, `gnu`, `extras`), `src/ref/cpp/classes.ts`, Python (`T105`) e KACTL (`T106`).
- Mudanças nos componentes visuais ou na navegação (`T101`, `T102`).

## Files owned

- `docs/tasks/T103 Referência - introduções e visuais de C++ (base e estruturas).md`
- `src/ref/cpp/io.ts`
- `src/ref/cpp/types.ts`
- `src/ref/cpp/containers.ts`
- `src/ref/cpp/algorithms.ts`
- `src/ref/cpp/strings.ts`
- `src/ref/cpp/index.ts`
- `src/ref/cpp/coreVisuals.test.ts`
- `src/ui/RefScreen.test.tsx` (apenas ajuste de 1 linha no fixture mockado `withVisuals` para limpar `visuals` de `lower_bound` no teste da T102)
- `src/ref/cpp/outputs.ts` (somente se algum código de exemplo precisar ser atualizado via `npm run ref:oracle`)

## Subtasks

- [x] Escrever testes para AC-1..AC-4 em `src/ref/cpp/coreVisuals.test.ts` e ajustar o fixture `withVisuals` em `src/ui/RefScreen.test.tsx` (passo vermelho)
- [x] Exportar as assinaturas/stubs `IO_META`, `TYPES_META`, `CONTAINERS_META`, `ALGORITHMS_META` e `STRINGS_META` e ligá-las em `src/ref/cpp/index.ts` (`todo` no passo de modelos)
- [x] Preencher resumos, introduções, tabelas comparativas, revisões de exemplos (`explain`/`annotations`) e visuais declarativos nos 5 tópicos (`io`, `types`, `containers`, `algorithms`, `strings`)
- [x] Validar com `npm run check`, `npm run coverage` e `npm run test:e2e`

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T103-cpp-ref-visuals-core` criada a partir de `task/T102-reference-visuals` e spec detalhada com AC-1..AC-5.
- 2026-12-07 — UNATTENDED CHOICE: manter `src/ref/cpp/classes.ts` fora de `T103` (conforme `.batch/plan.md`) para evitar sobreposição com `T104`, concentrando os visuais e revisões de exemplos nos 5 módulos (`io.ts`, `types.ts`, `containers.ts`, `algorithms.ts`, `strings.ts`). Também incluir ajuste de 1 linha no fixture mockado `withVisuals` de `src/ui/RefScreen.test.tsx` (sem alterar código de UI) para que o teste da `T102` continue testando `visuals: undefined` em `lower_bound`.
- 2026-12-07: implementados `IO_META`, `TYPES_META`, `CONTAINERS_META`, `ALGORITHMS_META` e `STRINGS_META` (resumos, introduções, tabelas comparativas), revisões de exemplos (`explain`/`annotations`) e visuais declarativos (`annotated`, `steps` e diagramas `memory`, `range`, `sequence`, `tree`, `bitmask`) nos 5 tópicos de `src/ref/cpp/`. `npm run check` (311 arquivos, 5953 testes) e `npm run coverage` verdes; movida para `review`.
- Manual checks: conferir visualmente os diagramas e tabelas comparativas dos 5 tópicos (`io`, `types`, `containers`, `algorithms`, `strings`) na Referência C++ (`#cpp`).
