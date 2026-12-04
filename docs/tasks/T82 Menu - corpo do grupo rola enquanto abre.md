---
id: T82
title: Menu - corpo do grupo rola enquanto abre
status: review
depends_on: [T79]
branch: fix/menu-open-scroll
adrs: []
tags: [task, bug]
---

# T82 Menu - corpo do grupo rola enquanto abre

## Goal

Enquanto um grupo do menu abre, os itens ficam no lugar final e só são
revelados. Um clique num item não se perde, e os e2e que passam pelo menu
deixam de falhar às vezes.

## O bug (visto na revisão do batch T77–T80, 2026-12-04)

Em rodadas completas de `npm run test:e2e` na ponta da T80, um teste
diferente falhava de vez em quando, sempre logo depois de escolher um item
no menu: `progress.spec.ts` (Evolução), `gdb.spec.ts` (Saída, caminho
parado em `popis`) e, no batch, `shell-drill.spec.ts` (mobile).

**Causa:** o corpo do grupo (`.group-body > div`, T79) usa
`overflow: hidden`, que ainda é uma caixa rolável por programa.
`scrollIntoView` (do Playwright) ou `focus()` num item ainda recortado
rolam essa caixa durante os 180 ms da animação: medido `scrollTop` de
101 px, com *Evolução* em y=104 em vez de y=205. Ao terminar de crescer, a
rolagem volta a zero e o item anda; um clique mirado na posição antiga se
perde.

## Spec

- **AC-1**: com um grupo abrindo, focar ou pedir a rolagem até um item
  ainda recortado não rola o corpo do grupo; o item fica no lugar final.
  - Teste: `tests/e2e/regression-T82-menu-open-scroll.spec.ts` ("opening
    group does not scroll its body to a clipped item").

## Out of scope

- A animação e a marcação do menu.

## Files owned

- `src/ui/shell/menu.css`,
  `tests/e2e/regression-T82-menu-open-scroll.spec.ts` (novo)

## Subtasks (one commit each)

- [x] spec
- [x] tests (regressão vermelha)
- [x] fix
- [x] docs

## Log

- 2026-12-04 — **Bug:** e2e que escolhem um item no menu falhavam às vezes.
  **Causa:** `overflow: hidden` em `.group-body > div` deixava `focus()` e
  `scrollIntoView` rolarem o grupo durante a animação. **Correção:**
  `overflow: clip`, que recorta sem criar caixa rolável. **Teste:**
  `tests/e2e/regression-T82-menu-open-scroll.spec.ts` (vermelho com
  `scrollTop` 112).
- 2026-12-04 — a falha foi reproduzida antes da correção em 1 de 450
  execuções (`npx playwright test --repeat-each=5`); no rastro, o clique em
  *Evolução* foi dado em y=147, no meio da animação, e a tela continuou no
  Início. Depois da correção, a mesma rodada passou 455 de 455. A taxa é
  baixa, então a prova é o teste de regressão, que não depende de tempo. A
  falha do `shell-drill.spec.ts` vista no batch não foi reproduzida; é
  atribuída à mesma causa só pelo padrão.
- 2026-12-04 — modelos: pulado (mudança só de CSS). Qualidade: sem commit.
  `npm run check` e `npm run coverage` (5805 testes) verdes.
- A branch parte de `task/T80-direction-b-identity`, porque o bug nasce na
  T79, ainda fora da `main`. Integrar depois da T77–T80.
