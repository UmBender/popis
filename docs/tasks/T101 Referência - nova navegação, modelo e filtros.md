---
id: T101
title: Referência - nova navegação, modelo e filtros
status: review
wave: 0
branch: task/T101-reference-ui-and-model
depends_on: [T97]
adrs: [ADR-T97-1]
tags: [task, ui]
---

# T101 Referência - nova navegação, modelo e filtros

## Goal

Reestruturar a interface e o modelo da Referência (C++, Python e KACTL)
seguindo o [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e o protótipo aprovado em `docs/proposals/telas/b/referencia.html`: navegação
em três níveis (capa → tópico → verbete), topo unificado com `<GroupTabs>`,
busca local com filtros rápidos, blocos padronizados de verbete, preservação de
hashes e remoção da impressão.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e no protótipo `docs/proposals/telas/b/referencia.html`.

### Contratos de tipos e módulos puros

- `src/ref/model.ts`:
  - `VisualBlock`: `{ readonly kind: "annotated" | "steps" | "diagram"; readonly title: string; readonly caption?: string }` (gancho de tipo refinado na T102).
  - `ExampleAnnotation`: `{ readonly code: string; readonly note: string }`.
  - `ExampleDraft`: inclui `readonly explain?: string` e `readonly annotations?: readonly ExampleAnnotation[]`.
  - `ComparisonTable`: `{ readonly caption?: string; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }`.
  - `SectionMeta`: `{ readonly summary?: string; readonly intro?: string; readonly comparison?: ComparisonTable }`.
  - `Section`: `SectionMeta & { readonly id: string; readonly lang: Lang; readonly title: string }`.
  - `Entry`: `when: string`, `examples: readonly Example[]` e `explain: string` passam a obrigatórios; adiciona `readonly visuals?: readonly VisualBlock[]`.
  - `EntryDraft`: `Omit<Entry, "lang" | "section" | "output" | "examples"> & { readonly examples: readonly ExampleDraft[] }`.
- `src/ref/join.ts`:
  - `joinEntry` sempre junta `examples` obrigatórios com `exampleOutputs` (preservando `explain` e `annotations` de cada exemplo).
- `src/ref/cpp/index.ts` e `src/ref/py/index.ts`:
  - `TABLE` aceita um 4º elemento opcional `meta?: SectionMeta` repassado para `CPP_SECTIONS` / `PY_SECTIONS`, permitindo que `T103`, `T104` e `T105` preencham cada tópico com baixo conflito.
- `src/ref/link.ts`:
  - Mantém `parseRefHash` e `refLink` intactos.
  - Exporta `RefView`: `{ kind: "cover"; lang: Lang } | { kind: "topic"; lang: Lang; topic: string } | { kind: "entry"; lang: Lang; id: string }`.
  - Exporta `parseRefView(hash: string): RefView | null` (lê `#cpp`, `#py`, `#cpp/<tópico>`, `#cpp/<id>`, `#py/<tópico>`, `#py/<id>` com ou sem `#`; retorna `cover` para `#<lang>` ou id desconhecido, `null` para outros hashes) e `refHref(view: RefView): string`.
- `src/ref/search.ts`:
  - Mantém `normalize` e `search`.
  - Exporta `RefFilter` (`query?`, `section?`, `tag?`, `since?`, `judgeOnly?`), `filterEntries(entries, filter)`, `availableVersions(entries)` e `availableTags(entries)`.
- `src/ref/kactl/notes/index.ts`:
  - Exporta `KactlTopicNote` (`summary?`, `intro?`, `comparison?`), `KactlEntryNote` (`when?`, `explain?`, `pitfalls?`, `visuals?`), `KACTL_TOPIC_NOTES`, `KACTL_ENTRY_NOTES`, `kactlTopicNote(topic)` e `kactlEntryNote(topic, id)` (vazios por padrão na T101).
- `src/ref/kactl/query.ts`:
  - Exporta `KactlFilter` (`query?`, `topic?`, `license?`) e `filterKactlRows(rows, filter)` e `availableKactlLicenses(rows)`.

### Critérios de aceitação

- **AC-1 (Modelo obrigatório, anotações por exemplo, metadados de seção e gancho visual):**
  `when`, `examples` e `explain` são obrigatórios em `Entry` e `EntryDraft`;
  `Example` aceita `explain` e `annotations`; `Section` aceita `SectionMeta`;
  `Entry` aceita `visuals?: readonly VisualBlock[]`; `joinEntry` preserva todos
  os campos.
  *Testes:* `src/ref/model.test.ts` (`"sections accept optional editorial metadata and entries accept visual hooks"`, `"every shipped entry satisfies required when, examples and explain"`), `src/ref/join.test.ts` (`"joinEntry gives each example its recorded output and preserves annotations"`).
- **AC-2 (Gancho de notas em português do KACTL fora de `data.json`):**
  `src/ref/kactl/notes/index.ts` expõe lookup vazio por padrão por `topic` e
  `topic/id`, sem alterar `src/ref/kactl/data.json` nem licenças.
  *Testes:* `src/ref/kactl/notes/index.test.ts` (`"kactlTopicNote and kactlEntryNote return undefined by default"`).
- **AC-3 (Navegação em três níveis e compatibilidade de hashes):**
  `#cpp`, `#py`, `#kactl` abrem capas; `#cpp/<tópico>`, `#py/<tópico>`,
  `#kactl/<tópico>` abrem páginas de tópico; `#cpp/<id>`, `#py/<id>`,
  `#kactl/<tópico>/<id>` abrem verbetes; `parseRefHash` e `refLink` seguem
  inalterados; `App` abre a aba correta a partir de qualquer um dos três níveis.
  *Testes:* `src/ref/link.test.ts` (`"parseRefView resolves cover, topic, entry and unknown fallback"`, `"refHref builds hashes for cover, topic and entry"`), `src/ui/RefScreen.test.tsx` (`"hash opens cover, topic or entry and falls back to cover on unknown id"`, `"app opens cover, topic and entry hashes and switches tabs"`), `src/ui/KactlScreen.test.tsx` (`"hash changes switch the view and unknown targets fall back"`).
- **AC-4 (Topo unificado com `<GroupTabs>`, sem níveis ou pesos):**
  `RefScreen` e `KactlScreen` exibem `<h1>Referência</h1>` com `<GroupTabs>`
  (`C++ | Python | KACTL`), integrados em `App.tsx`, sem rótulos de nível ou
  peso em nenhum tópico ou verbete.
  *Testes:* `src/ui/RefScreen.test.tsx` (`"renders unified Referência heading and GroupTabs"`), `src/ui/KactlScreen.test.tsx` (`"renders unified Referência heading and GroupTabs"`, `"app opens KACTL from the hash"`).
- **AC-5 (Busca local e filtros rápidos):**
  `/` foca a busca e `Escape` limpa; filtros rápidos filtram por tópico, tag,
  versão mínima (`since`) e selo `não existe na WF` em C++/Python, e por tópico
  e licença/permissão no KACTL.
  *Testes:* `src/ref/search.test.ts` (`"filterEntries filters by section, tag, since, judgeOnly and query"`, `"availableVersions and availableTags list sorted distinct values"`), `src/ref/kactl/query.test.ts` (`"filterKactlRows filters by topic, license and query"`), `src/ui/RefScreen.test.tsx` (`"typing and quick filters filter entries by topic, tag, version and WF badge"`), `src/ui/KactlScreen.test.tsx` (`"quick filters filter algorithms by topic and license"`).
- **AC-6 (Visões de capa, tópico e verbete com paginação e links cruzados):**
  Capa exibe cartões de tópicos com contagem e resumo opcional; página do tópico
  exibe breadcrumb, introdução/tabela comparativa quando presentes e lista de
  verbetes; página do verbete exibe breadcrumb, link de par (`em Python` /
  `em C++`), documentação oficial / GitHub e paginação Anterior/Próximo dentro
  do tópico.
  *Testes:* `src/ui/RefScreen.test.tsx` (`"cover shows topic cards and opens topic and entry pages with pager"`, `"topic page renders optional editorial intro and comparison table"`), `src/ui/KactlScreen.test.tsx` (`"home lists every topic with its algorithm count"`, `"topic link opens the topic with its sections and compact rows"`, `"entry page shows prev/next pager within topic and optional portuguese note"`).
- **AC-7 (Blocos padronizados de verbete em C++, Python e KACTL):**
  Verbete exibe blocos uniformes (`Quando usar`, `Como utilizar` com botão
  copiar no exemplo rápido e no código KACTL, `Complexidade`, `Exemplos completos`
  com botão copiar próprio e `explain`/`annotations` por exemplo além de
  `explain` geral, `Armadilhas` com destaque de aviso, e `Créditos` no KACTL
  mantendo integralmente os avisos de licença/permissão).
  *Testes:* `src/ui/RefScreen.test.tsx` (`"entry page shows standardized blocks, copy on quick and full examples, and per-example annotations"`), `src/ui/KactlScreen.test.tsx` (`"entry page shows description, complexity, code and credits"`, `"permission page shows the highlighted code, the file licence field and the references"`, `"licence notice shows the full text the licence requires"`), `src/ui/Highlight.test.tsx` (`"RefScreen highlights the signature and example of a C++ entry"`, `"RefScreen highlights a Python example as python"`, `"RefScreen keeps input and output plain"`).
- **AC-8 (Remoção da impressão na Referência):**
  Botão `imprimir` removido de `RefScreen` e regras `@media print` de `.ref`
  removidas de `src/ui/app.css` (mantendo a impressão do `GuideScreen`).
  *Testes:* `src/ui/RefScreen.test.tsx` (`"reference screen has no print button and app.css has no ref print rules"`).
- **AC-9 (Fluxos E2E desktop e mobile):**
  Navegação em 3 níveis, busca, filtros rápidos, cópia, links de par, KACTL e
  coerência de `GroupTabs` sem overflow horizontal.
  *Testes:* `tests/e2e/ref.spec.ts`, `tests/e2e/kactl.spec.ts`, `tests/e2e/coherence.spec.ts`.

## Out of scope

- Componentes declarativos de explicação visual (`T102`).
- Escrita das introduções de tópicos, visuais de C++/Python e notas em
  português do KACTL (`T103`–`T106`).
- Alterações em `src/ref/kactl/data.json` ou na política de licenças.

## Files owned

- `docs/tasks/T101 Referência - nova navegação, modelo e filtros.md`
- `src/ref/model.ts`
- `src/ref/model.test.ts`
- `src/ref/join.ts`
- `src/ref/join.test.ts`
- `src/ref/link.ts`
- `src/ref/link.test.ts`
- `src/ref/search.ts`
- `src/ref/search.test.ts`
- `src/ref/cpp/index.ts`
- `src/ref/py/index.ts`
- `src/ref/kactl/query.ts`
- `src/ref/kactl/query.test.ts`
- `src/ref/kactl/notes/index.ts`
- `src/ref/kactl/notes/index.test.ts`
- `src/ui/ref/RefParts.tsx`
- `src/ui/ref/RefParts.css`
- `src/ui/RefScreen.tsx`
- `src/ui/RefScreen.test.tsx`
- `src/ui/KactlScreen.tsx`
- `src/ui/KactlScreen.test.tsx`
- `src/ui/KactlScreen.edges.test.tsx`
- `src/ui/Highlight.test.tsx`
- `src/ui/coherence.test.tsx`
- `src/ui/App.tsx`
- `src/ui/app.css`
- `tests/e2e/ref.spec.ts`
- `tests/e2e/kactl.spec.ts`
- `tests/e2e/coherence.spec.ts`
- `tests/e2e/highlight.spec.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T101): specify reference navigation, model and filters`
- [x] tests — `test(T101): add failing tests for reference navigation, model and filters`
- [x] models — `feat(T101): evolve reference model, routing, filters and kactl notes hook`
- [x] behaviour — `feat(T101): implement three-level reference UI, GroupTabs and filters`
- [x] quality — `chore(T101): pass check, coverage and e2e gates`
- [x] docs — `docs(T101): record reference overhaul log`

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T101-reference-ui-and-model` criada a partir de `main`; spec refinada com critérios AC-1 a AC-9, contratos de tipos e arquivos de posse.
- 2026-12-07 — TEST REPAIR: `src/ui/coherence.test.tsx` (`T19 AC-2: unique h1 titles`), `GROUP_TITLE_BY_ITEM` não listava `ref-cpp`, `ref-py` e `ref-kactl` no grupo `Referência` (ao contrário de `tests/e2e/coherence.spec.ts`), contradizendo AC-4 (`<h1>Referência</h1>` com `<GroupTabs>`). Adicionadas também `src/ui/coherence.test.tsx` e `src/ui/ref/RefParts.css` (para manter `app.css` abaixo do limite de linhas da T74) em *Files owned*.
- 2026-12-07 — TEST REPAIR: `tests/e2e/highlight.spec.ts` (`T70: the C++ reference paints keywords, types and numbers with the syntax tokens`), buscava `.syn-keyword` apenas em `[data-testid="ref-example"]` esperando que `#cpp/sort` renderizasse toda a referência C++; sob AC-3 e AC-6 (`#cpp/sort` exibe só o verbete `sort`, cujo exemplo rápido não tem keywords, enquanto o exemplo completo na mesma página tem), o seletor foi ajustado para `.ref-entry .ref-code`. Adicionado `tests/e2e/highlight.spec.ts` em *Files owned*.
- 2026-12-07: passos concluídos: `tests` (`96585a1`), `models` (`d5657fd`), `behaviour` (`ef13da7`) e `quality` (`0df6b49`). Desvios do spec original: `src/ui/ref/RefParts.css` criado para manter `src/ui/app.css` abaixo do limite de linhas da T74; `src/ui/coherence.test.tsx` e `tests/e2e/highlight.spec.ts` reparados e adicionados a *Files owned*; `src/ui/KactlScreen.edges.test.tsx` não precisou de alterações porque os casos de borda ficaram em `src/ui/KactlScreen.test.tsx`. Nenhum ADR novo necessário (tudo seguiu o `ADR-T97-1`).
- 2026-12-07: gates no passo `quality` (`0df6b49`): `npm run check` verde (`tsc --noEmit`, `eslint` 0 avisos, `prettier --check` limpo, 308 arquivos / 5931 testes passando, `vite build` ok); `npm run coverage` verde em todos os limiares por pasta (zero `ERROR:`); `npm run test:e2e` verde (`117 passed`).
- 2026-12-07 — Manual checks: revisão visual das páginas de capa, tópico e verbete (C++, Python e KACTL) em viewports desktop e estreitos comparadas a `docs/proposals/telas/b/referencia.html`.
