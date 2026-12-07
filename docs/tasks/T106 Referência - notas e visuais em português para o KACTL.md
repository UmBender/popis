---
id: T106
title: Referência - notas e visuais em português para o KACTL
status: review
wave: 0
branch: task/T106-kactl-pt-notes
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T106 Referência - notas e visuais em português para o KACTL

## Goal

Criar a camada opcional de notas e explicações visuais em português para o
KACTL em `src/ref/kactl/notes/`, completamente separada de
`src/ref/kactl/data.json`, populando a primeira leva com introduções dos
tópicos e explicações/visuais dos algoritmos mais usados em maratona sem
alterar o código importado nem a política de licenças (ADR-T63-1, ADR-T71-1).

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]],
nos tipos `KactlTopicNote` / `KactlEntryNote` criados na T101 e nos blocos
declarativos `VisualBlock` definidos na T102 (`src/ref/visual.ts`).

### Estrutura de módulos e assinaturas (`src/ref/kactl/notes/`)

- `src/ref/kactl/notes/index.ts`:
  - Mantém os tipos exportados:
    - `KactlTopicNote = SectionMeta` (`summary?`, `intro?`, `comparison?`).
    - `KactlEntryNote = { readonly when?: string; readonly explain?: string; readonly pitfalls?: readonly string[]; readonly visuals?: readonly VisualBlock[] }`.
  - Constrói e exporta os dicionários com protótipo nulo (`Object.assign(Object.create(null), ...)`):
    - `KACTL_TOPIC_NOTES: Readonly<Record<string, KactlTopicNote>>` a partir de `TOPIC_NOTES`.
    - `KACTL_ENTRY_NOTES: Readonly<Record<string, KactlEntryNote>>` unindo `DATA_STRUCTURE_NOTES`, `GRAPH_NOTES`, `STRINGS_NOTES`, `MATH_NOTES` e `GEOMETRY_NOTES`.
  - Mantém `kactlTopicNote(topic: string): KactlTopicNote | undefined` e
    `kactlEntryNote(topic: string, id: string): KactlEntryNote | undefined`.
- `src/ref/kactl/notes/topics.ts`:
  - Exporta `TOPIC_NOTES: Readonly<Record<string, KactlTopicNote>>` cobrindo
    todos os 10 tópicos de `KACTL_DATA.topics` (`contest`, `data-structures`,
    `numerical`, `number-theory`, `combinatorial`, `graph`, `geometry`,
    `strings`, `various`, `tex`), cada um com `summary` e `intro` em português,
    além de `comparison` nos tópicos com múltiplas alternativas algorítmicas
    (`data-structures`, `numerical`, `number-theory`, `graph`, `geometry`,
    `strings`, `various`).
- Módulos de notas de algoritmos (exportando `Readonly<Record<string, KactlEntryNote>>`,
  chaves no formato `topic/id`), totalizando **31 algoritmos** na primeira leva:
  - `src/ref/kactl/notes/dataStructures.ts` → `DATA_STRUCTURE_NOTES` (6):
    `data-structures/fenwicktree`, `data-structures/segmenttree`,
    `data-structures/lazysegmenttree`, `data-structures/unionfind`,
    `data-structures/rmq`, `data-structures/orderstatistictree`.
  - `src/ref/kactl/notes/graph.ts` → `GRAPH_NOTES` (9):
    `graph/dinic`, `graph/mincostmaxflow`, `graph/bellmanford`,
    `graph/floydwarshall`, `graph/toposort`, `graph/scc`,
    `graph/biconnectedcomponents`, `graph/lca`, `graph/hld`.
  - `src/ref/kactl/notes/strings.ts` → `STRINGS_NOTES` (5):
    `strings/kmp`, `strings/zfunc`, `strings/hashing`,
    `strings/ahocorasick`, `strings/suffixarray`.
  - `src/ref/kactl/notes/math.ts` → `MATH_NOTES` (7):
    `number-theory/modulararithmetic`, `number-theory/modpow`,
    `number-theory/fasteratosthenes`, `number-theory/euclid`,
    `number-theory/crt`, `numerical/fastfouriertransform`,
    `numerical/numbertheoretictransform`.
  - `src/ref/kactl/notes/geometry.ts` → `GEOMETRY_NOTES` (4):
    `geometry/point`, `geometry/convexhull`,
    `geometry/lineintersection`, `geometry/polygonarea`.

### Regras de conteúdo, visuais e integração

- Toda nota de algoritmo traz `when` ("Quando usar"), `explain` ("Como funciona")
  e `pitfalls` (pelo menos 1 armadilha prática) em português conciso.
- Pelo menos 12 algoritmos da primeira leva incluem `visuals` não vazios com
  `VisualBlock` (cobrindo os três formatos: `annotated`, `steps` e `diagram`,
  incluindo `tree`, `range`, `bitmask` e `memory`), sem literais de cor e com
  geometria válida em `layoutDiagram`.
- `src/ui/KactlScreen.tsx` já integra `kactlTopicNote` e `kactlEntryNote` (via
  T101/T102); nenhum código importado em `src/ref/kactl/data.json`,
  `KACTL_COMMIT`, `MAINTAINER_PERMITTED` ou avisos de licença é alterado.

### Critérios de aceitação

- **AC-1 (Camada separada, imutabilidade do `data.json` e proteção de protótipo):**
  `KACTL_TOPIC_NOTES` e `KACTL_ENTRY_NOTES` ficam apenas em `src/ref/kactl/notes/`
  com lookup seguro contra chaves de protótipo (`toString`, `constructor`,
  `valueOf`); `data.json`, `KACTL_COMMIT` e os 145 verbetes importados (com suas
  licenças e `MAINTAINER_PERMITTED`) permanecem intactos.
  *Testes:* `src/ref/kactl/notes/index.test.ts` (`"kactl notes stay separate from data.json and guard prototype keys"`), `src/ref/kactl/data.test.ts`, `src/ref/kactl/license.test.ts`.
- **AC-2 (Introduções em português para todos os tópicos do KACTL):**
  Todos os 10 tópicos de `KACTL_DATA.topics` possuem nota em `KACTL_TOPIC_NOTES`
  com `summary` e `intro` não vazios (e `comparison` nos 7 tópicos com múltiplas
  alternativas), e toda chave em `KACTL_TOPIC_NOTES` existe em `KACTL_DATA.topics`.
  *Testes:* `src/ref/kactl/notes/index.test.ts` (`"every KACTL topic has a valid Portuguese topic note and no stale topic keys"`).
- **AC-3 (Primeira leva de 31 algoritmos com chaves válidas em `KACTL_DATA`):**
  `KACTL_ENTRY_NOTES` contém os 31 algoritmos esperados entre estruturas de dados,
  grafos, strings, matemática e geometria; toda chave tem formato `topic/id` e
  resolve via `findEntry(KACTL_DATA, topic, id)` para um verbete existente; toda
  nota tem `when`, `explain` e `pitfalls` (não vazio) em português.
  *Testes:* `src/ref/kactl/notes/index.test.ts` (`"first-wave entry notes resolve to existing KACTL entries with complete Portuguese fields"`).
- **AC-4 (Explicações visuais declarativas válidas e módulos puros):**
  As notas da primeira leva cobrem os três formatos de `VisualBlock`
  (`annotated`, `steps`, `diagram`), todo diagrama gera layout válido dentro de
  `viewBox` via `layoutDiagram`, e `src/ref/kactl/notes/` mantém pureza e uso
  exclusivo de tokens Kanagawa Dragon.
  *Testes:* `src/ref/kactl/notes/index.test.ts` (`"entry note visuals cover annotated, steps and diagram formats with valid layouts"`), `tests/colors.test.ts`, `tests/purity.test.ts`.
- **AC-5 (Integração real na `KactlScreen` preservando créditos e licenças):**
  `KactlScreen` exibe os resumos reais dos tópicos na capa, a introdução e tabela
  comparativa reais no tópico, e os blocos em português (`Quando usar`,
  `Explicação visual`, `Como funciona`, `Armadilhas`) junto aos `Créditos`
  intactos (incluindo `kactl-permission` e `kactl-third-party` em verbetes com
  permissão do mantenedor).
  *Testes:* `src/ui/KactlScreen.test.tsx` (`"renders real Portuguese topic and entry notes alongside preserved credits and permission notices"`).

## Out of scope

- Reescrever ou traduzir o código-fonte do KACTL em `data.json`.
- Alterar `KACTL_COMMIT` ou a política de licenças dos ADRs T63-1 e T71-1.
- Cobrir obrigatoriamente todos os 145 algoritmos de uma só vez (a camada é
  extensível de forma incremental).

## Files owned

- `docs/tasks/T106 Referência - notas e visuais em português para o KACTL.md`
- `src/ref/kactl/notes/index.ts`
- `src/ref/kactl/notes/topics.ts`
- `src/ref/kactl/notes/dataStructures.ts`
- `src/ref/kactl/notes/graph.ts`
- `src/ref/kactl/notes/strings.ts`
- `src/ref/kactl/notes/math.ts`
- `src/ref/kactl/notes/geometry.ts`
- `src/ref/kactl/notes/index.test.ts`
- `src/ui/KactlScreen.test.tsx`
- `vite.config.ts` (somente se algum limiar de cobertura subir no passo 6)

## Subtasks

- [x] Escrever testes para os AC-1..AC-5 em `src/ref/kactl/notes/index.test.ts` e `src/ui/KactlScreen.test.tsx` (vermelhos antes da implementação)
- [x] Estruturar stubs de `src/ref/kactl/notes/` (`topics.ts`, `dataStructures.ts`, `graph.ts`, `strings.ts`, `math.ts`, `geometry.ts`, `index.ts`) com `tsc --noEmit` verde
- [x] Popular as introduções dos 10 tópicos e a primeira leva de 31 algoritmos com visuais declarativos
- [x] Garantir `npm run check`, `npm run coverage` e `npm run test:e2e` verdes

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T106-kactl-pt-notes` criada a partir de `task/T102-reference-visuals` e spec detalhada com AC-1..AC-5.
- 2026-12-07 — UNATTENDED CHOICE: `KACTL_DATA.topics` no commit fixo `a699a7a` possui 10 tópicos (`contest`, `data-structures`, `numerical`, `number-theory`, `combinatorial`, `graph`, `geometry`, `strings`, `various`, `tex`), embora `ADR-T97-1` e o rascunho tenham citado 11 por simetria com C++; `KACTL_TOPIC_NOTES` cobre todos os 10 tópicos existentes em `KACTL_DATA.topics`.
- 2026-12-07 — UNATTENDED CHOICE: primeira leva fixada em 31 algoritmos clássicos (dentro da faixa 25–35 definida pelo dono) organizados por área em 5 módulos (`dataStructures.ts`, `graph.ts`, `strings.ts`, `math.ts`, `geometry.ts`), reexportados via `Object.assign(Object.create(null), ...)` em `src/ref/kactl/notes/index.ts`.
- 2026-12-07: testes (AC-1..AC-5), stubs e implementação das notas em português para os 10 tópicos e 31 algoritmos concluídos; formatação e quality gates verificados no passo 6 (`chore(T106)`).
- 2026-12-07: status atualizado para `review`.
- Manual checks: conferir visualmente na `KactlScreen` no navegador a legibilidade das introduções de tópicos, tabelas comparativas e blocos visuais (`annotated`, `steps`, `diagram`) em português.
