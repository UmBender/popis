---
id: T143
title: KACTL - template, complexidade e exemplo na página do algoritmo
status: dropped
branch: task/T143-kactl-template-example
depends_on: [T142]
adrs: [ADR-T143-1]
tags: [task]
---

# T143 KACTL - template, complexidade e exemplo na página do algoritmo

## Goal

Na página de um algoritmo do KACTL, o código aparece como o que ele é, um
**Template** para copiar. A **Complexidade** sempre tem bloco próprio, mesmo
quando o KACTL não traz o campo `Time`. Depois do template pode vir um
**exemplo de uso colapsável**, com a saída gravada pelo oráculo, como nos
verbetes de C++.

Origem: revisão do dono no piloto da T142 (2026-12-19), olhando o Dinic. A
página já era montada assim na `main` desde a T107, então isso não foi
corrigido na branch da T142.

Decisões do dono (2026-12-19):

- **Template** vale para os 145 algoritmos.
- A complexidade que falta entra num campo `complexity` da nota em português.
- Por enquanto, só o Dinic ganha exemplo, com o oráculo estendido para o KACTL.
  Os demais ganham exemplo na auditoria em lotes da
  [[Heurística para notas da Referência]].

## Spec

- **AC-1** — **Template:** o bloco `Como utilizar` da página do algoritmo passa a
  se chamar `Template`, nos 145 algoritmos completos. A ordem interna não muda:
  texto de uso do KACTL (quando há), `depende de:` e o código com **copiar**.
  *Teste:* `src/ui/KactlScreen.test.tsx` (`T143 AC-1 …`: Dinic e Floyd–Warshall
  têm o título `Template` e nenhum `Como utilizar`).
- **AC-2** — **Complexidade na nota:** `KactlEntryNote` ganha `complexity?: string`,
  em português. O bloco `Complexidade` mostra o `Time` do KACTL quando existe e,
  se não existir, o `complexity` da nota. Uma nota não pode ter `complexity` num
  algoritmo que já tem `Time`. Os dois algoritmos sem `Time` que têm a
  complexidade só na descrição ganham o campo:
  - `graph/dinic`: `O(V·E·log U)`, com `U = max |cap|`; `O(min(√E, V^(2/3))·E)`
    com capacidades 1; `O(√V·E)` em emparelhamento bipartido;
  - `graph/edmondskarp`: `O(V·E²)`. Este algoritmo ainda não tem nota, então
    ganha uma completa (`when`, `explain`, `pitfalls`, `complexity`), e a
    contagem de notas em `src/ref/kactl/notes/index.test.ts` passa de 31 para 32
    num commit próprio, com o motivo no *Log*.

  *Testes:* `src/ref/kactl/notes/index.test.ts` (`T143 AC-2 …`),
  `src/ui/KactlScreen.test.tsx` (`T143 AC-2 …`: o Dinic mostra `Complexidade`
  com o texto da nota; Floyd–Warshall continua mostrando o `Time`).
- **AC-3** — **Exemplo colapsável:** `KactlEntryNote` ganha
  `example?: { title, code, input? }`. O `code` é só o que vem depois do
  template: um `int main()` com no máximo 30 linhas, que usa a estrutura. Na
  página, o exemplo vem **logo depois do bloco Template** e antes de
  `Complexidade`, num `<details>` fechado por padrão, com `<summary>`
  `Exemplo: <title>`. Aberto, ele mostra o código com **copiar**, a entrada
  (quando há) e a saída gravada. Algoritmo sem exemplo não mostra o bloco.
  *Teste:* `src/ui/KactlScreen.test.tsx` (`T143 AC-3 …`: fechado ao abrir a
  página; ao abrir, código, saída e **copiar**; vem depois do template e antes
  da complexidade; Floyd–Warshall não tem exemplo).
- **AC-4** — **Oráculo do KACTL:** `npm run ref:oracle -- kactl` monta, para cada
  exemplo:
  1. o cabeçalho do `contest/template.cpp` do KACTL, sem o `main`;
  2. o código do algoritmo;
  3. o `code` do exemplo.

  Depois compila com `g++ -std=gnu++20 -O2 -Wall`, roda com `input` e confere a
  saída gravada. Com `--write`, grava as saídas em `src/ref/kactl/outputs.ts`.
  Um algoritmo cujo `includes` vá além do template falha com uma mensagem clara:
  incluir outros headers do KACTL fica fora desta task.
  *Teste:* rodar `npm run ref:oracle -- kactl` (fora do `check`, como em C++ e
  Python) e registrar o resultado no *Log*.
- **AC-5** — **Exemplo do Dinic:** a rede de 4 vértices do exemplo tem fluxo
  máximo conhecido. O programa imprime o fluxo, o fluxo de cada aresta
  (`e.flow()`) e o lado de cada vértice no corte mínimo (`leftOfMinCut`).
  *Teste:* `src/ref/kactl/examples.test.ts`:
  - todo exemplo tem título, código aparado com no máximo 30 linhas e
    `int main(`;
  - todo exemplo tem saída gravada e não vazia;
  - não sobra saída gravada sem exemplo.
- **AC-6** — **Registro:** `ADR-T143-1` registra o bloco `Template`, o
  `complexity` da nota e o exemplo colapsável com o oráculo do KACTL.
- **AC-7** — **Navegador:** `tests/e2e/kactl.spec.ts` continua passando, adaptado
  só onde esta nota muda a tela. Sem rolagem horizontal em 390 px, também com o
  exemplo aberto.

## Out of scope

- Exemplos para os demais algoritmos (auditoria em lotes).
- Exemplos de algoritmos que incluem outros headers do KACTL.
- Traduzir as descrições em inglês do KACTL.
- Mudar a página dos verbetes de C++ e Python.

## Files owned

- `src/ui/KactlScreen.tsx`, `src/ui/KactlScreen.test.tsx`, `src/ui/ref/RefParts.css`
- `src/ref/kactl/notes/index.ts`, `src/ref/kactl/notes/index.test.ts`,
  `src/ref/kactl/notes/graph.ts`
- `src/ref/kactl/outputs.ts`, `src/ref/kactl/examples.test.ts`
- `scripts/ref-oracle.mjs`
- `tests/e2e/kactl.spec.ts`
- `docs/decisions/ADR-T143-1 *.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T143): specify KACTL template, complexity and example`
- [ ] tests — `test(T143): add failing tests for the KACTL entry page`
- [ ] models — `feat(T143): add complexity and example to KACTL notes`
- [ ] behaviour — `feat(T143): show template, complexity and example`
- [ ] quality — `chore(T143): …`
- [ ] docs — `docs(T143): record KACTL entry page log`

## Log

- **2026-12-19.** Nota criada a partir da revisão do dono no piloto da T142.
- **2026-12-19, `dropped`.** O dono decidiu não melhorar a página do KACTL: o
  KACTL sai do app (B7, aceita em [[Biblioteca e computação competitiva próprias]]),
  então o trabalho seria feito duas vezes. As exigências desta nota (bloco
  **Template**, **Complexidade** sempre num bloco próprio, **exemplo
  colapsável** logo depois do template, com saída gravada pelo oráculo) passam
  a valer para a página da Biblioteca (B4) e para o formato dos verbetes (B1,
  B3), junto com a [[Heurística para notas da Referência]]. Nenhuma task
  depende desta.
