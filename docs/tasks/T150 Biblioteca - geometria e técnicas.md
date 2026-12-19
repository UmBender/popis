---
id: T150
title: Biblioteca - geometria e técnicas
status: todo
branch: task/T150-library-geometry-techniques
depends_on: [T146]
adrs: []
tags: [task]
---

# T150 Biblioteca - geometria e técnicas

## Goal

Entram os 7 verbetes de geometria e de técnicas do núcleo.

## Spec

- **AC-1** — **Verbetes:**
  - produto vetorial e orientação (`point.cpp`), casco convexo
    (`convex-hull.cpp`) e área de polígono (`polygon-area.cpp`), de
    `~/.config/nvim/lib/geometry/`;
  - busca binária na resposta (`dsa/binary-search.cpp`) e LIS (`dsa/lis.cpp`);
  - mochila, escrita no popis (a lib do Neovim não tem).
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
  `src/lib/outputs.test.ts`, depois de `npm run lib:oracle -- --write`.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.

## Files owned

- `src/lib/entries/geometry/*`, `src/lib/entries/techniques/*`,
  `src/lib/entries.ts`, `src/lib/outputs.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T150): specify library geometry and techniques`
- [ ] tests — `test(T150): add failing tests for library geometry and techniques`
- [ ] behaviour — `feat(T150): implement library geometry and techniques`
- [ ] quality — `chore(T150): …`
- [ ] docs — `docs(T150): record library geometry and techniques log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
