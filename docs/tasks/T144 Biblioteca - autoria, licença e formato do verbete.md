---
id: T144
title: Biblioteca - autoria, licença e formato do verbete
status: review
branch: task/T144-library-entry-format
depends_on: []
adrs: [ADR-T144-1]
tags: [task]
---

# T144 Biblioteca - autoria, licença e formato do verbete

## Goal

Existe uma regra única para o que pode entrar na biblioteca própria e um tipo
`LibraryEntry` que carrega o *Padrão dos verbetes* de [[Biblioteca e computação competitiva próprias]]. A rubrica da
[[Heurística para notas da Referência]] vira uma função pura, testada em todo verbete. Ideia B1 da proposta.

## Spec

- **AC-1** — **ADR de autoria e licença:** `ADR-T144-1` define:
  - o que conta como próprio: escrito no popis, ou do dono em
    `~/.config/nvim/lib` ou no `comp` fora da lista de terceiros do
    ADR-T34-1;
  - a licença MIT, com o texto em `src/lib/LICENSE`;
  - que nada é copiado nem parafraseado do KACTL, do cp-algorithms, do
    AtCoder Library ou do notebook do time;
  - onde os dados vivem (decisão do dono, 2026-12-19):
    - `src/lib/entries/<grupo>/<id>.cpp` é o template;
    - `<id>.example.cpp` é o exemplo, e os dois entram com `?raw`;
    - `<id>.ts` tem os metadados e o texto em português;
    - os testes de estresse e o `test.h` da lib do Neovim são copiados para
      `src/lib/stress/`, para que o oráculo não dependa de `~/.config`.
  - o registro **por grupo**: `src/lib/entries/<grupo>/index.ts` e
    `src/lib/entries/<grupo>/outputs.ts`, juntos por `import.meta.glob` em
    `src/lib/entries.ts`. Assim, uma task de grupo não toca em arquivo de
    outro grupo.
  *Teste:* `library licence is MIT` em `src/lib/model.test.ts` (o texto em
  `src/lib/LICENSE`); o resto é o próprio ADR.
- **AC-2** — **Tipo `LibraryEntry`** (`src/lib/model.ts`):
  - `id`, `group` (`infra`, `structures`, `graphs`, `math`, `strings`,
    `geometry`, `techniques`), `title`;
  - `archetype` (`structure` | `algorithm` | `language` | `math` | `infra`);
  - origem (`popis` ou o caminho na lib do Neovim), autor, data;
  - `code` (o template), `when`, `whenNot`, `io`;
  - `complexity` com tempo e memória;
  - `example` (`title`, `code`, `input?`) e a saída gravada;
  - `visuals` (os blocos da T102), `pitfalls`, `verify` (link opcional de juiz)
    e `stress` (o teste de estresse que o cobre).

  *Teste:* `npx tsc --noEmit`; `src/lib/model.test.ts`
  (`library model lists the seven groups in page order`,
  `library model lists the five archetypes`,
  `LibraryEntry carries every field of the entry standard`). O registro por
  grupo (`joinEntries`) é provado por `library registry …` em
  `src/lib/entries.test.ts`.
- **AC-3** — **Rubrica como função pura:** `rubric(entry)` em `src/lib/rubric.ts`
  devolve a lista do que falta para o arquétipo, com as regras do piloto
  (ADR-T142-1):
  - `whenNot` e `io` com as 4 linhas;
  - armadilhas com três partes separadas por ` → `;
  - visual do arquétipo: **A** `memory` ou `tree`, **B** `steps` ou `graph`,
    **C** `annotated`, **D** `bitmask`, `steps` ou tabela de casos;
  - complexidade com tempo e memória.

  `infra` só exige `when`, `code` e complexidade.
  *Teste:* `src/lib/rubric.test.ts`, com uma tabela de verbetes válidos e
  quase válidos por arquétipo (cada um falhando num item só):
  `rubric accepts a complete …`, `rubric reports only … when …`.
- **AC-4** — **Rubrica em todo verbete:** `src/lib/entries.test.ts` roda a
  `rubric` em todos os verbetes de `src/lib/` e exige lista vazia. Com zero
  verbetes, o teste passa e confere só o registro
  (`every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`,
  `every group folder of the library is a known group`).
- **AC-5** — **Pureza e cores:** os testes de pureza e de cores continuam valendo
  para `src/lib/`. Os arquivos `.cpp` dos verbetes ficam fora dessas varreduras,
  porque contêm C++ (por exemplo, `chrono` e constantes hexadecimais). A
  exclusão é explícita e testada.
  *Teste:* `tests/purity.test.ts` e `tests/colors.test.ts`
  (`… scan leaves library .cpp files out and keeps library TypeScript`).

## Out of scope

- Verbetes de verdade (T146–T150).
- A guarda contra cópia (T145) e o oráculo (T146).
- Tela (T151).

## Files owned

- `src/lib/model.ts`, `src/lib/model.test.ts`, `src/lib/rubric.ts`,
  `src/lib/rubric.test.ts`, `src/lib/entries.ts`, `src/lib/entries.test.ts`,
  `src/lib/LICENSE`
- `tests/purity.test.ts`, `tests/colors.test.ts` (só a exclusão dos `.cpp`)
- `AGENTS.md` (pasta `src/lib/` em *Onde as coisas ficam*)
- `docs/decisions/ADR-T144-1 *.md`

## Subtasks (one commit each)

- [x] spec — `docs(T144): specify library entry format`
- [x] tests — `test(T144): add failing tests for library entry format`
- [x] models — `feat(T144): add library entry format types`
- [x] behaviour — `feat(T144): implement library entry format`
- [x] quality — `chore(T144): cover a missing io contract in the rubric`
- [x] docs — `docs(T144): record library entry format log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-19.** UNATTENDED CHOICE: a "tabela de casos" do arquétipo `math`
  é um bloco `steps`, sem tipo de bloco novo (ADR-T144-1).
- **2026-12-19.** UNATTENDED CHOICE: fora `infra`, a rubrica exige ao menos
  uma armadilha, como no piloto da T142.
- **2026-12-19.** UNATTENDED CHOICE: a linha
  `// SPDX-License-Identifier: MIT` é conferida em `src/lib/entries.test.ts`,
  não pela `rubric`.
- **2026-12-19.** Implementados `rubric` e `joinEntries`, sem desvio do spec.
  `npm run check` verde (417 arquivos, 7190 testes, 2 pulados que já existiam).
  Cobertura de `src/lib/`: 100% de linhas, instruções e funções. Nenhuma tela
  mudou, então não houve E2E.
- **2026-12-19.** O passo de qualidade não precisou de refatoração: só ganhou
  o teste `rubric reports each of the four io lines when io is missing`, que
  cobre o ramo de `io` ausente.
- **2026-12-19.** Pendência: `src/lib/**` ainda não tem limiar de cobertura no
  `vite.config.ts`, que fica fora de *Files owned*. Recomendado adicionar na
  integração.
- **2026-12-19.** Verificação manual para o dono: ler o ADR-T144-1.
