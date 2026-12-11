---
id: T127
title: GDB - rótulo do cartão de Saída sem a resposta
status: review
branch: task/T127-gdb-out-card-label
depends_on: [T28]
adrs: []
tags: [task]
---

# T127 GDB - rótulo do cartão de Saída sem a resposta

## Goal

O cartão de Saída do GDB no Revisar não mostra a resposta antes de ser
aberto.

## Spec

Achado na revisão da T28. O AC-1 da T28 define o rótulo do cartão de Saída
como `<comando> → <valor>` (`src/storage/review.ts`), e o AC-6 manda o
Revisar mostrá-lo. O jogador vê o valor esperado antes de abrir o cartão.

- **AC-1** — o rótulo de um cartão de Saída novo é só o comando
  (`item.command`). Substitui o formato `<comando> → <valor>` do AC-1 da T28.
  - `src/storage/review-gdb.test.ts`: *output review turns a wrong value into
    a gdb-out card with the literal item*.
- **AC-2** — cartões de Saída já guardados com o rótulo antigo passam a
  mostrar só o comando. `loadReviewCards` migra ao carregar: reescreve o
  rótulo de todo cartão `gdb-out` para `item.command` e grava o baralho
  quando algo mudou. Sem `item.command` de texto, o cartão fica como está.
  `ReviewCard.tsx` não muda.
  - `src/storage/review-gdb.test.ts`, `describe("gdb-out label migration
    (T127 AC-2)")`: tabela com rótulos antigos (carregados e gravados); outros
    tipos de cartão intactos; segunda carga não grava; cartão sem comando
    intacto.

## Out of scope

- Rótulos dos cartões de Comandos e de Sessão.

## Files owned

- `src/storage/review.ts` e seus testes

## Subtasks

- [x] Spec
- [x] Testes
- [x] Comportamento (AC-1, AC-2)
- [x] Qualidade
- [x] Docs

## Log

- 2026-12-10 — registrada na triagem da batch da T28 (decisão do dono).
- 2026-12-10 — decisão do dono (batch): migrar ao carregar em
  `loadReviewCards`. Não contraria ADR existente, então não há ADR novo.
- 2026-12-10 — a expectativa antiga do rótulo (AC-1 da T28) mudou no teste
  *output review turns a wrong value…*, porque o AC-1 desta task troca o
  formato.
- 2026-12-10 — passo 4 (modelos) sem código: não há tipos nem assinaturas
  novos.
- 2026-12-10 — achada a T128: itens de Saída têm `BigInt` e o baralho não é
  gravado. Não é corrigida aqui. Por isso os testes do AC-2 usam um cartão
  guardado literal.
- 2026-12-10 — qualidade sem mudança de código: `npm run check` verde (6886
  testes, 2 pulados) e `src/storage/review.ts` com 100% de cobertura (testes
  de `src/storage` e das telas de GDB, Diário e Vim). Nenhuma tela mudou, então
  não houve E2E.
- 2026-12-10 — pronta para revisão. A verificação manual do plano (um erro na
  Saída aparece no Revisar só com o comando) depende da T128: hoje o cartão
  de Saída não chega a ser gravado. Pelo mesmo motivo, a migração do AC-2 só
  alcança cartões que já estejam no armazenamento.
