---
id: T82
title: Menu - corpo do grupo rola enquanto abre
status: in-progress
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

- [ ] spec
- [ ] tests (regressão vermelha)
- [ ] fix
- [ ] docs

## Log

