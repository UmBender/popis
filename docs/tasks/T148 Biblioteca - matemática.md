---
id: T148
title: Biblioteca - matemática
status: review
branch: task/T148-library-math
depends_on: [T146]
adrs: []
tags: [task]
---

# T148 Biblioteca - matemática

## Goal

Entram os 7 verbetes de matemática do núcleo.

## Spec

- **AC-1** — **Verbetes:** o grupo `math` tem, nesta ordem, os 7 verbetes abaixo,
  importados de `~/.config/nvim/lib/math/` (só a versão genérica).

  | `id` | Verbete | `origin` | Arquétipo | Template (`<id>.cpp`) |
  |------|---------|----------|-----------|------------------------|
  | `modint` | aritmética modular | `math/modint.cpp` | `math` | `modint.cpp` |
  | `pow-mod` | exponenciação | `math/powm.cpp` | `math` | `powm.cpp` |
  | `mod-inverse` | inverso modular | `math/egcd.cpp` | `math` | `egcd.cpp`; o texto cita `ModInt::inv` |
  | `sieve` | crivo | `math/sieve.cpp` | `algorithm` | `sieve.cpp` |
  | `factorization` | fatoração | `math/factor.cpp` | `algorithm` | `primality.cpp` + `factor.cpp` |
  | `crt` | CRT | `math/crt.cpp` | `math` | `egcd.cpp` + `crt.cpp` |
  | `binomials` | combinações com fatoriais | `math/modint.comb.cpp` | `math` | `modint.cpp` + `modint.comb.cpp` |

  Cada template compila sozinho (com o preâmbulo que o oráculo já usa).
  *Teste:* `src/lib/entries/math/math.test.ts`:
  `math holds the seven entries in page order`,
  `math templates bring the code they require` e
  `modular inverse entry points to ModInt inv`.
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
  *Teste:* `src/lib/entries.test.ts` (rubrica, SPDX, registro),
  `src/lib/guard/guard.test.ts` e `src/lib/outputs.test.ts` (stress gravado,
  saídas), depois de `npm run lib:oracle -- math --write`; e
  `every math entry records the output of its example` em
  `src/lib/entries/math/math.test.ts`.
- **AC-3** — **Stress:** cada verbete tem `src/lib/stress/math/<id>.cpp`,
  cópia do teste do dono em `~/.config/nvim/tests/math/`, mudando só os
  `#include` para `"math/<id>.cpp"`. O verbete o nomeia em `stress`.
  *Teste:* `every math entry names its own stress test` em
  `src/lib/entries/math/math.test.ts` e os de `src/lib/outputs.test.ts`.

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.

## Files owned

- `src/lib/entries/math/*` (com o `index.ts` e o `outputs.ts` do grupo),
  `src/lib/stress/math/*`

## Subtasks (one commit each)

- [x] spec — `docs(T148): specify library math`
- [x] tests — `test(T148): add failing tests for library math`
- [x] behaviour — `feat(T148): implement library math`
- [x] quality — sem commit: nada a mudar (ver *Log*)
- [x] docs — `docs(T148): record library math log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
- 2026-12-19 — UNATTENDED CHOICE: verbetes com `Requires:` (fatoração, CRT,
  combinações) levam no template os arquivos requeridos, na ordem da tabela
  do AC-1, para que o template possa ser digitado sozinho. O código do dono
  não muda; só a linha SPDX entra no topo, uma vez.
- 2026-12-19 — UNATTENDED CHOICE: crivo e fatoração são `algorithm` (visual
  `steps`); os demais são `math` (`steps` ou `bitmask`).
- 2026-12-19 — Os testes do grupo ficam em `src/lib/entries/math/math.test.ts`
  (dentro de *Files owned*), para não disputar os arquivos de teste
  compartilhados com a T149 e a T150.
- 2026-12-19 — Os 7 verbetes entraram, com saída e stress gravados por
  `npm run lib:oracle -- math --write`. A guarda contra cópia não acusou
  nenhum deles.
- 2026-12-19 — **Sem passo de qualidade:** `npm run check` ficou verde no
  commit de comportamento (7224 testes, 2 pulados), a cobertura dos arquivos
  novos é 100% e não há `todo`. Nenhuma tela mudou, então não há E2E.
- 2026-12-19 — *Manual checks:* o dono lê os textos em português dos 7
  verbetes.
