---
id: T142
title: Referência - piloto da heurística de notas
status: in-progress
branch: task/T142-reference-heuristic-pilot
depends_on: []
adrs: [ADR-T142-1]
tags: [task]
---

# T142 Referência - piloto da heurística de notas

## Goal

Aplicar a [[Heurística para notas da Referência]] a 4 verbetes, um por arquétipo,
para medir na prática se a leitura fica mais rápida e se algum bloco sobra ou
falta antes de evoluir o modelo para os ~287 verbetes. Depois desta task, o
verbete pode dizer **quando não usar** e trazer um **contrato de entrada e saída**,
e os 4 verbetes do piloto seguem a heurística por inteiro.

Vereditos da proposta (2026-12-19): 5 arquétipos (os 4 da proposta mais
*E. Infra/Template*, fora da rubrica); contrato de I/O em **texto livre com
checklist**; `whenNot` como campo próprio; `graph` depois do piloto, `grid`
mais tarde; armadilhas no formato *sintoma → causa → como evitar* como texto.

## Spec

Os 4 verbetes do piloto:

| Arquétipo | Verbete | Onde |
|---|---|---|
| A. Estrutura | `cpp/unordered_map` | `src/ref/cpp/containers.ts` |
| B. Algoritmo | KACTL `graph/dinic` | `src/ref/kactl/notes/graph.ts` |
| C. Linguagem | `py/late_binding_closure` | `src/ref/py/pitfalls.ts` |
| D. Matemática/Bits | `cpp/clz` | `src/ref/cpp/bits.ts` |

- **AC-1** — **Modelo:** `Entry` (`src/ref/model.ts`) e `KactlEntryNote`
  (`src/ref/kactl/notes/index.ts`) ganham dois campos opcionais de texto:
  `whenNot` (quando não usar e o que usar no lugar) e `io` (contrato de entrada
  e saída, em texto livre). Verbetes sem eles continuam válidos.
  *Teste:* `npx tsc --noEmit` e os testes de AC-2 a AC-4.
- **AC-2** — **Tela da Referência:** com `whenNot`, aparece o bloco
  `Quando não usar` logo depois de `Quando usar` (`data-testid="ref-when-not"`).
  Com `io`, aparece o bloco `Entrada e saída` depois de `Complexidade` e antes
  da explicação visual (`data-testid="ref-io-contract"`), preservando as quebras
  de linha do texto. Verbete sem os campos não mostra nenhum dos dois blocos.
  *Teste:* `src/ui/RefScreen.test.tsx` (`T142 AC-2 …`).
- **AC-3** — **Tela do KACTL:** o mesmo para a nota do KACTL:
  `kactl-note-when-not` depois de `Quando usar`, e `kactl-note-io` depois de
  `Como utilizar` e `Complexidade` (o Dinic não tem `Time` no KACTL, então não
  tem `Complexidade`) e antes da explicação visual. Sem os campos, nada muda.
  *Teste:* `src/ui/KactlScreen.test.tsx` (`T142 AC-3 …`).
- **AC-4** — **Rubrica do piloto:** os 4 verbetes passam no checklist, verificado
  em `src/ref/heuristic.test.ts`:
  - `whenNot` não vazio;
  - `io` com as linhas `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:` (o
    checklist do texto livre);
  - cada armadilha no formato `sintoma → causa → como evitar`: três partes não
    vazias separadas por ` → `;
  - pelo menos 1 visual, conforme o arquétipo: **A** tabela de custos por
    operação e diagrama `memory`; **B** tabela `steps`; **C** bloco `annotated`;
    **D** diagrama `bitmask`, com o caso `0` no `io`.
- **AC-5** — **Conteúdo correto:** os textos novos descrevem o comportamento real
  (pré-condições, bordas, invalidação). As saídas gravadas pelo oráculo não
  mudam: o piloto não altera código de exemplo.
  *Teste:* os testes existentes de `src/ref/` (`examples.test.ts`,
  `model.test.ts`, `kactl/notes/index.test.ts`) continuam verdes.
- **AC-6** — **Registro:** `ADR-T142-1` registra os campos `whenNot` e `io`, a
  ordem dos blocos e o formato das armadilhas em texto.
- **AC-7** — **Navegador:** os specs da Referência e do KACTL em `tests/e2e/`
  continuam passando.

## Out of scope

- Aplicar a heurística aos demais verbetes (auditoria por lotes, task futura).
- Campo `archetype` no modelo e rubrica para todos os verbetes.
- Diagramas `graph` e `grid`.
- Subcampos estruturados de `io` e tipo novo para `pitfalls`.
- Reordenar os blocos que já existem na tela.

## Files owned

- `src/ref/model.ts`, `src/ref/heuristic.test.ts`
- `src/ref/cpp/containers.ts`, `src/ref/cpp/bits.ts`, `src/ref/py/pitfalls.ts`
- `src/ref/kactl/notes/index.ts`, `src/ref/kactl/notes/graph.ts`
- `src/ui/RefScreen.tsx`, `src/ui/RefScreen.test.tsx`
- `src/ui/KactlScreen.tsx`, `src/ui/KactlScreen.test.tsx`
- `src/ui/ref/RefParts.css`
- `docs/decisions/ADR-T142-1 *.md`,
  `docs/proposals/Heurística para notas da Referência.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T142): specify reference heuristic pilot`
- [ ] tests — `test(T142): add failing tests for the heuristic pilot`
- [ ] models — `feat(T142): add whenNot and io to reference entries`
- [ ] behaviour — `feat(T142): show the new blocks and rewrite the pilot entries`
- [ ] quality — `chore(T142): …`
- [ ] docs — `docs(T142): record heuristic pilot log`

## Log

