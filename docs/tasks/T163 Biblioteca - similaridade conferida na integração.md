---
id: T163
title: Biblioteca - similaridade conferida na integração
status: review
branch: task/T163-similarity-at-integration
depends_on: [T145]
adrs: [ADR-T163-1]
tags: [task]
---

# T163 Biblioteca - similaridade conferida na integração

## Goal

Um verbete escrito do zero não trava o batch por parecer com o KACTL ou com o
notebook. Ele fica pendente na branch, e o dono decide na integração, com um
relatório de similaridade.

## Spec

- **AC-1** — **Pendências:** cada `src/lib/guard/pending/<task>.ts` exporta
  `pending: readonly string[]`, os ids dos verbetes da task. A guarda junta
  todos por `import.meta.glob` e não reprova esses ids. Sem nenhum arquivo, a
  guarda se comporta como hoje.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard skips an entry pending the
  owner's review`, `guard still fails a copied entry that is not pending`,
  `guard joins the pending ids of every task file`; o teste da biblioteca
  inteira passa as pendências à guarda.
- **AC-2** — **Lista coerente:** a guarda aponta pendência sem verbete e id que
  está ao mesmo tempo em `allowed.ts` e nas pendências.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard points out a pending id with
  no matching entry`, `guard points out an id both pending and released`.
- **AC-3** — **Relatório:** a função pura `similarityReport` dá, para cada pendente,
  os n-gramas em comum, o limite, a porcentagem e os trechos que contam, do
  `code` e do `example.code`, do mais parecido para o menos.
  `npm run lib:similarity` imprime o relatório e sai com código 1 se algum
  pendente passa do limite, e 0 se nenhum passa ou se não há pendentes.
  *Teste:* `src/lib/guard/similarity.test.ts` — `similarity report lists pending
  entries from the most to the least similar`, `similarity report marks the
  entries over the limit`, `similarity report with nothing pending is empty`.
- **AC-4** — **Regra escrita:** o `AGENTS.md` diz, no item de `src/lib/`, que a
  similaridade dos pendentes é conferida na integração com `npm run
  lib:similarity`.
  *Verificação:* leitura.

## Out of scope

- Mudar o n, o limite ou a impressão digital da guarda (ADR-T145-1).
- Verbetes novos.

## Files owned

- `src/lib/guard/*`, menos `allowed.ts` e `fingerprint.json`
- `scripts/lib-similarity.mjs`, `package.json` (só o script)
- `AGENTS.md` (uma frase)

## Subtasks (one commit each)

- [x] spec — `docs(T163): …`
- [x] tests — `test(T163): …`
- [x] models — `feat(T163): …`
- [x] behaviour — `feat(T163): …`
- [x] quality — `chore(T163): …`
- [x] docs — `docs(T163): …`

## Log

- **2026-12-23.** Comportamento e docs prontos; `npm run check` verde. O passo
  de qualidade não gerou commit: nada a refatorar e nenhum `todo` restante.
  Cobertura de `src/lib/guard/`: 100% das linhas. O relatório foi conferido com
  um arquivo de pendências temporário (não commitado).
- **2026-12-23.** `AC-4` conferido por leitura.
- **2026-12-23.** Modelos: `checkCopies` ganha as pendências como último
  argumento opcional; `pendingIds.ts` junta os arquivos de `pending/`;
  `similarity.ts` tem `similarityReport`. Nenhum ADR novo (ADR-T163-1).
- **2026-12-23.** Nota criada a pedido do dono: a similaridade é conferida na
  integração, para o batch não parar à noite.
