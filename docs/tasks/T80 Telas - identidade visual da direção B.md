---
id: T80
title: Telas - identidade visual da direção B
status: todo
wave: 0
branch: task/T80-direction-b-identity
depends_on: [T74, T75, T76, T77, T78, T79]
adrs: []
tags: [task, ui]
---

# T80 Telas - identidade visual da direção B

## Goal

M7 do plano (U14, U15; R5): o app inteiro adota a direção B, com Inter na interface e Hack no código.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

**Em aberto (decidir no spec):** o dono aprovou em `telas/b/codigo.html`
cores com os nomes `--code-*`. A T70, integrada depois, usa `--syn-*` e
difere em função (`#7bb57b` na T70, `#7fa8bc` na tela), texto (`#75b8d3`
contra `#8aa86e`) e pré-processador (`#ecc57e`; sem cor própria na tela).

## Spec

- **AC-1** — A interface usa Inter e o código usa Hack, empacotadas com o app, sem CDN e sem ligaduras no código. *Teste:* `tests/e2e/identity.spec.ts`.
- **AC-2** — As telas seguem a direção B, e os itens de toque continuam funcionando sem rolagem horizontal. *Teste:* `tests/e2e/mobile.spec.ts`.
- **AC-3** — As cores de sintaxe seguem a decisão do dono (ver abaixo), registrada em ADR. *Teste:* `tests/colors.test.ts`.

## Out of scope

- Mudar o destaque de sintaxe além das cores.

## Files owned

- `src/ui/`
- `docs/decisions/`
- `docs/architecture/Theme.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T80): …`
- [ ] tests — `test(T80): …`
- [ ] models — `feat(T80): …`
- [ ] behaviour — `feat(T80): …`
- [ ] quality — `chore(T80): …`
- [ ] docs — `docs(T80): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: Inter e os
  cartões mudam as medidas da tela inicial; ela tem de continuar cabendo em
  1280×720 com nomes longos de contests
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`; os nomes são
  cortados na segunda linha). Os cartões da tela inicial ainda não têm
  fundo nem cantos como em `inicio.html` (AC-2). A disposição em três
  colunas fica como está até o dono decidir (o protótipo usa duas), assim
  como o conteúdo da rodada anotado no Log da T76.
