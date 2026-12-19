---
id: T149
title: Biblioteca - strings
status: todo
branch: task/T149-library-strings
depends_on: [T146]
adrs: []
tags: [task]
---

# T149 Biblioteca - strings

## Goal

Entram os 4 verbetes de strings do núcleo.

## Spec

- **AC-1** — **Verbetes:**
  - KMP e função Z, de `~/.config/nvim/lib/strings/`;
  - hashing de string e trie, escritos no popis (a lib do Neovim não tem
    nenhum dos dois).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* da proposta e
  passa na rubrica da T144:
  - arquétipo;
  - `when` e `whenNot`;
  - `io` com `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`;
  - complexidade de tempo e memória;
  - exemplo com a saída gravada pelo `lib:oracle`;
  - um visual que explique o mecanismo;
  - armadilhas no formato `sintoma → causa → como evitar`.

  O código passa pela guarda contra cópia (T145).
  *Teste:* `src/lib/entries.test.ts`, `src/lib/guard/guard.test.ts` e
  `src/lib/outputs.test.ts`, depois de `npm run lib:oracle -- <grupo> --write`.

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.

## Files owned

- `src/lib/entries/strings/*` (com o `index.ts` e o `outputs.ts` do grupo),
  `src/lib/stress/strings/*`

## Subtasks (one commit each)

- [ ] spec — `docs(T149): specify library strings`
- [ ] tests — `test(T149): add failing tests for library strings`
- [ ] behaviour — `feat(T149): implement library strings`
- [ ] quality — `chore(T149): …`
- [ ] docs — `docs(T149): record library strings log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
