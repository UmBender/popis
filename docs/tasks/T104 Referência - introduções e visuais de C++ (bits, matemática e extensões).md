---
id: T104
title: Referência - introduções e visuais de C++ (bits, matemática e extensões)
status: review
wave: 0
branch: task/T104-cpp-ref-visuals-extra
depends_on: [T102]
adrs: [ADR-T97-1]
tags: [task]
---

# T104 Referência - introduções e visuais de C++ (bits, matemática e extensões)

## Goal

Escrever as introduções editoriais (resumo de capa, introdução do tópico com
alertas de World Finals / compilador e tabela comparativa) e as explicações
visuais declarativas (e anotações de exemplos onde úteis) para os seis tópicos
restantes da Referência de C++ (`bits`, `math`, `random`, `pb_ds`, `gnu` e
`extras`), aplicando os formatos da [[T102 Referência - componentes declarativos de explicação visual|T102]]
apenas onde agregam clareza.

## Spec

Baseada no [[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais|ADR-T97-1]]
e nos contratos de `src/ref/model.ts` e `src/ref/visual.ts` entregues na `T101` e `T102`.

### Estrutura editorial e conexões

- Cada módulo de tópico exporta um objeto `SectionMeta`:
  - `BITS_META: SectionMeta` em `src/ref/cpp/bits.ts`
  - `MATH_META: SectionMeta` em `src/ref/cpp/math.ts`
  - `RANDOM_META: SectionMeta` em `src/ref/cpp/random.ts`
  - `PB_DS_META: SectionMeta` em `src/ref/cpp/pb_ds.ts`
  - `GNU_META: SectionMeta` em `src/ref/cpp/gnu.ts`
  - `EXTRAS_META: SectionMeta` em `src/ref/cpp/extras.ts`
- `src/ref/cpp/index.ts` conecta esses seis `*_META` na `TABLE` de `CPP_SECTIONS`, sem alterar as linhas de `io`, `types`, `containers`, `algorithms` e `strings` (`T103`).
- Cada `SectionMeta` define:
  - `summary`: resumo curto de 1 frase para o cartão na capa (`#cpp`).
  - `intro`: parágrafo único objetivo (sem quebras de linha) para a página do tópico (`#cpp/<tópico>`), destacando escolha de ferramentas e disponibilidade na ICPC World Finals / compilador quando aplicável.
  - `comparison`: `ComparisonTable` (`caption`, `head`, `rows`) útil para decidir entre alternativas do tópico (mínimo 2 colunas e 3 linhas alinhadas com `head`).

### Verbetes com explicação visual (`visuals`)

Aplicar `VisualBlock` (`diagram`, `steps` ou `annotated`) apenas nos verbetes em
que a representação visual esclarece o comportamento — sem forçar em verbetes
triviais. Cobertura mínima esperada:

- `bits`: `submasks` (`diagram` `bitmask` + `steps`), `bit_ops` (`diagram` `bitmask`), `clz` (`diagram` `bitmask`), `ctz` (`diagram` `bitmask`), `bit_ceil_floor` (`diagram` `bitmask`), `rotl_rotr` (`diagram` `bitmask`).
- `math`: `powmod` (`steps`), `mod_negative` (`steps`), `ceil_div` (`steps`), `isqrt` (`steps`), `midpoint` (`annotated`).
- `random`: `uniform_int_distribution` (`annotated`), `time_cutoff` (`annotated`).
- `pb_ds`: `ordered_set` (`diagram` `tree`), `ordered_multiset` (`steps`), `pbds_split_join` (`steps`), `gp_hash_table` (`diagram` `memory`), `gp_hash_table_hash` (`annotated`).
- `gnu`: `rope` (`diagram` `sequence` ou `steps`), `bitset_find_first` (`diagram` `bitmask`), `print_int128` (`annotated`), `builtin_overflow` (`annotated`).
- `extras`: `glibcxx_debug` (`annotated`), `fsanitize` (`annotated`), `dbg_macro` (`annotated`), `lambda_rec` (`annotated`), `views_enumerate` (`annotated`), `views_zip` (`annotated`).

### Critérios de aceitação

- **AC-1 (Metadados editoriais nos 6 tópicos):**
  Os tópicos `bits`, `math`, `random`, `pb_ds`, `gnu` e `extras` em `sectionsOf("cpp")` possuem `summary`, `intro` e `comparison` não vazios e aparados; `intro` não tem quebras de linha, `comparison.head.length >= 2`, `comparison.rows.length >= 3` e toda linha de `rows` tem o mesmo comprimento de `head` e células não vazias.
  *Test:* `src/ref/cpp/extraVisuals.test.ts` (`"T104 topics provide editorial summary, intro and comparison tables"`).
- **AC-2 (Alertas claros de World Finals e compilador):**
  As introduções de `pb_ds`, `gnu` e `extras` informam explicitamente as restrições de ambiente: `pb_ds` aponta dependência do GCC/libstdc++ (não é C++ padrão, disponível no ambiente GCC da WF); `gnu` aponta que são extensões do GCC (`__gnu_cxx` / `__builtin_*` / `#pragma GCC target`) e podem depender do compilador/juiz; `extras` diferencia ferramentas apenas locais (`-D_GLIBCXX_DEBUG`, `-fsanitize`, `dbg`) dos recursos C++23 ausentes na World Finals (`views::enumerate`, `views::zip`).
  *Test:* `src/ref/cpp/extraVisuals.test.ts` (`"T104 topic intros include explicit World Finals and compiler availability notes"`).
- **AC-3 (Cobertura de visuais nos verbetes-chave e nos três formatos):**
  Os verbetes listados na especificação possuem `visuals` não vazio; o conjunto da `T104` utiliza os três formatos (`diagram`, `steps`, `annotated`) e inclui diagramas `bitmask`, `tree` e `memory`.
  *Test:* `src/ref/cpp/extraVisuals.test.ts` (`"key T104 entries carry declarative visuals across diagram, steps and annotated formats"`).
- **AC-4 (Validade estrutural e layout SVG determinístico sem literais de cor):**
  Todo `VisualBlock` nos seis tópicos possui `title` não vazio e aparado; `annotated` tem `rows` não vazias com `code` e `note` não vazios; `steps` tem `columns` e `rows` com mesma aridade; todo `diagram` gera `layoutDiagram` válido e determinístico contendo apenas tokens CSS (`var(--...)`) sem literais `#`/`rgb`/`hsl`, com `bitmask` usando apenas `0`/`1`/espaço e índices de `highlight` válidos, `tree` com `id`s únicos e `parent`s existentes, e `memory`/`range` com intervalos e marcadores dentro dos limites.
  *Test:* `src/ref/cpp/extraVisuals.test.ts` (`"every T104 visual block has valid structure and produces deterministic token-only diagram layouts"`).
- **AC-5 (Integridade de exemplos, anotações e oráculo):**
  Nenhuma `annotations` em `examples` referencia trecho ausente em `ex.code`; `when`, `explain`, `examples`, `pitfalls` e todos os outputs gravados em `src/ref/cpp/outputs.ts` permanecem íntegros.
  *Test:* `src/ref/cpp/extraVisuals.test.ts` (`"T104 example annotations match code snippets and preserve all model/oracle invariants"`), `src/ref/model.test.ts`, `src/ref/examples.test.ts`, `src/ref/cpp/content.test.ts`.
- **AC-6 (Quality gates):**
  `npm run check` e `npm run coverage` passam sem avisos ou queda de cobertura.
  *Test:* `npm run check`, `npm run coverage`.

## Out of scope

- Tópicos `io`, `types`, `containers`, `algorithms` e `strings` (`T103`).
- `src/ref/cpp/classes.ts` (compartilhado com `types` e `containers`; apenas os verbetes próprios de `extras.ts` são editados na seção `extras`).
- `src/ref/cpp/outputs.ts` (nenhum código de exemplo existente será alterado).
- Python (`T105`), KACTL (`T106`) e componentes de UI / layout visual (`src/ui/`, `src/ref/visual.ts`, `src/ref/visualLayout.ts`).

## Files owned

- `src/ref/cpp/bits.ts`
- `src/ref/cpp/math.ts`
- `src/ref/cpp/random.ts`
- `src/ref/cpp/pb_ds.ts`
- `src/ref/cpp/gnu.ts`
- `src/ref/cpp/extras.ts`
- `src/ref/cpp/index.ts` (apenas conexão de `BITS_META`, `MATH_META`, `RANDOM_META`, `PB_DS_META`, `GNU_META`, `EXTRAS_META` na `TABLE`)
- `src/ref/cpp/extraVisuals.test.ts`
- `docs/tasks/T104 Referência - introduções e visuais de C++ (bits, matemática e extensões).md`

## Subtasks (one commit each)

- [x] spec — `docs(T104): specify C++ extra topics editorial and visual criteria`
- [x] tests — `test(T104): add failing tests for C++ extra topics metadata and visuals`
- [x] models — `feat(T104): declare topic metadata exports in cpp extra modules`
- [x] behaviour — `feat(T104): add intros, comparisons and visuals for cpp extra topics`
- [x] quality — `chore(T104): pass check and coverage gates`
- [x] docs — `docs(T104): record C++ extra topics editorial and visuals log`

## Log

- 2026-12-06: nota criada a partir da [[T97 Referência - reestruturação da documentação|T97]].
- 2026-12-07: branch `task/T104-cpp-ref-visuals-extra` criada a partir de `task/T102-reference-visuals` e spec detalhada com AC-1..AC-6.
- 2026-12-07: UNATTENDED CHOICE: cada módulo de tópico (`bits`, `math`, `random`, `pb_ds`, `gnu`, `extras`) exportará seu `<TOPIC>_META: SectionMeta` conectado em `src/ref/cpp/index.ts`, e os testes da T104 ficarão em `src/ref/cpp/extraVisuals.test.ts` (sem tocar `classes.ts`, `outputs.ts` ou `content.test.ts`), evitando conflito de merge com a `T103`.
- 2026-12-07: testes escritos em `src/ref/cpp/extraVisuals.test.ts` cobrindo AC-1..AC-5 (`646784c`), modelos `<TOPIC>_META` declarados e conectados em `src/ref/cpp/index.ts` (`fdd1bd7`), introduções, tabelas comparativas e `visuals` implementados nos 6 módulos (`11c2c84`) e formatação/gates `check` e `coverage` validados (`1d363b4`).
- 2026-12-07: nota atualizada para `status: review` após passagem nos gates de qualidade.
- Manual checks: conferir visualmente no app (`#cpp`, `#cpp/bits`, `#cpp/math`, `#cpp/random`, `#cpp/pb_ds`, `#cpp/gnu`, `#cpp/extras`) a legibilidade dos diagramas e tabelas comparativas.
