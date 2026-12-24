---
id: ADR-T163-1
title: Similaridade dos verbetes novos conferida na integração
status: accepted
kind: decision
date: 2026-12-23
task: T163
builds_on: []
amends: ["[[ADR-T145-1 Guarda contra cópia por impressão digital de n-gramas de tokens]]"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T163-1 Similaridade dos verbetes novos conferida na integração

## Context

A guarda da ADR-T145-1 roda no `npm run check`. Um verbete acima do limite
reprova a branch, e só o dono pode liberar. Num batch noturno isso para a task,
mesmo quando o código foi escrito do zero e só tem a forma comum do algoritmo.
O dono pediu para decidir na integração.

## Decision

1. Os verbetes de uma task ficam **pendentes** em
   `src/lib/guard/pending/<task>.ts`. A guarda não reprova um pendente.
2. A sessão que escreve o verbete não mede a similaridade nem muda o código por
   causa dela.
3. Na integração, `npm run lib:similarity` mostra cada pendente, os n-gramas em
   comum e os trechos. O dono decide, um a um:
   - abaixo do limite, ou liberado: sai das pendências; o liberado entra em
     `allowed.ts` com o motivo;
   - recusado: o verbete sai, ou volta para a task.
4. O arquivo de pendências é apagado na integração. A `main` não guarda
   pendências.

O limite, o `n` e as exceções da ADR-T145-1 continuam valendo.

## Alternatives considered

- **Exceção automática em `allowed.ts`:** misturaria o que o dono liberou com o
  que ele ainda não viu.
- **Desligar a guarda no batch:** o verbete copiado chegaria à `main` sem aviso.
- **Uma lista única de pendências:** toda branch de grupo editaria o mesmo
  arquivo, com conflito na integração.

## Consequences

- O `check` verde de uma branch não prova mais que os verbetes novos são
  próprios: falta o relatório.
- Esquecer o relatório deixa um pendente na `main`. O arquivo que sobra em
  `pending/` é o sinal.

## Rollback plan

Apagar `src/lib/guard/pending/`, `scripts/lib-similarity.mjs` e o script, e
registrar um ADR de rollback. A guarda volta a reprovar no `check`.
