---
id: T66
title: Vim - teste de tempo instável
status: review
depends_on: []
branch: fix/vim-optimal-timing-flake
adrs: [ADR-T66-1]
tags: [task, bug]
---

# T66 Vim - teste de tempo instável

## Goal

O teste de tempo de `recalculateOptimal` dá o mesmo resultado em toda
execução dos gates, sem deixar de proteger o requisito de resposta rápida
da T21.

## Evidência

Em 2026-11-28, no lote, a verificação do runner bloqueou a T61 por esta
única falha (4767 testes passaram, 1 falhou):

```text
src/vim/optimal.test.ts > recalculateOptimal (T21 AC-2, AC-3) >
recalculateOptimal answers in under 16 ms on level 7 worst-case corpus snippets
AssertionError: cpp-sieve level 7: expected 18.21427500000027 to be less than 16
```

O teste não importa o código alterado pela T61. Na mesma data, ele passou
no `npm run check` e na `npm run coverage` da integração do lote. O teste
já usa a mais rápida de 5 execuções.

## Hipótese (não confirmada)

A carga da máquina com a suíte em paralelo leva as 5 execuções acima do
limite. Falta medir o tempo isolado e sob carga, e descobrir se a falha foi
no `check` ou na `coverage` (`.batch/logs/T61-verify.log`, fora do git).

## Spec

Fluxo de regressão do `AGENTS.md`: reproduzir, reduzir, teste vermelho,
corrigir. O passo de spec define a correção a partir das medições e nomeia
os testes.

Correção (decisão do dono no lote, detalhada no ADR-T66-1): `check` e
`coverage` verificam um **orçamento de trabalho** do solver nos mesmos seis
piores trechos. O limite de 16 ms continua igual numa execução à parte,
`npm run test:timing`.

- `src/vim/optimal.ts` exporta `SolverWork`
  (`{ commands: number; scans: number }`). `optimalSolution` e
  `recalculateOptimal` ganham um último parâmetro opcional
  `work: SolverWork` e somam nele o que fizeram.
- `src/vim/optimal.timing.test.ts` recebe o teste de 16 ms.
- `vite.config.ts` exclui `src/**/*.timing.test.ts` por padrão e roda só
  esses arquivos com `--mode timing`.
- `package.json` ganha `"test:timing": "vitest run --mode timing"`.

- **AC-1**: a causa é reproduzida e registrada no *Log*, com os tempos
  medidos isolado e com a suíte completa. O caso literal da falha
  (`cpp-sieve`) fica no teste de regressão.
  - `tests/regressions/T66-vim-optimal-timing-flake.test.ts` (`the gates
    judge cpp-sieve by a work count that a slow machine does not change`)
- **AC-2**: o requisito de tempo é verificado de forma que não dependa da
  carga da máquina. Um teste de regressão em
  `tests/regressions/T66-vim-optimal-timing-flake.test.ts` prova isso.
  - o teste do AC-1;
  - `tests/regressions/T66-vim-optimal-timing-flake.test.ts` (`check and
    coverage leave the wall-clock limit to npm run test:timing`)
  - `src/vim/optimal.test.ts` (`recalculateOptimal stays within its work
    budget on level 7 worst-case corpus snippets`)
  - `src/vim/optimal.test.ts` (`the solver counts the same work again when
    the buffer is already cached`)
- **AC-3**: o requisito não é enfraquecido para o teste passar: sem
  aumentar o limite sozinho, sem `.skip`, sem repetir até passar e sem
  tirar snippets. Mudar o que o teste mede exige um ADR que diga o que
  continua protegido (ADR-T66-1).
  - `src/vim/optimal.timing.test.ts` (`recalculateOptimal answers in under
    16 ms on level 7 worst-case corpus snippets`), roda em
    `npm run test:timing`
  - `src/vim/optimal.test.ts` (`the solver's work grows with each key of
    search depth`)
  - `src/vim/optimal.test.ts` (`the work budget rejects the full search
    with patterns on every worst-case snippet`)
  - `src/vim/optimal.test.ts` (`recalculateOptimal returns the same keys on
    level 7 worst-case corpus snippets`)

## Out of scope

- Mudar o resultado do solver (as teclas ótimas).
- Outros testes de tempo ou lentos (ex.: `src/storage/size.test.ts`).

## Files owned

- `src/vim/optimal.ts` e `src/vim/optimal.test.ts`
- `tests/regressions/T66-vim-optimal-timing-flake.test.ts`
- `src/vim/optimal.timing.test.ts` (novo)
- `package.json` (só o script `test:timing`)
- `vite.config.ts` (só o que o `test:timing` precisa; os limiares de
  cobertura não baixam)
- `docs/decisions/ADR-T66-1 Orçamento de trabalho nos gates e tempo à
  parte.md` (novo)

## Subtasks (one commit each)

- [x] spec — `docs(T66): specify vim timing flake fix`
- [x] tests — `test(T66): add regression test for vim timing flake`
- [x] models — `feat(T66): add the solver work count type`
- [x] behaviour — `fix(T66): judge the vim solver by its work, not the wall
  clock`
- [x] quality — sem commit: nada mudou (ver *Log*)
- [x] docs — `docs(T66): record timing flake log`

## Log

- 2026-11-28: criada na revisão do lote, a partir do bloqueio da T61.
- 2026-11-29: *Files owned* ampliado, como o plano do lote permite:
  `package.json`, `vite.config.ts`, o arquivo novo do teste de tempo e o
  ADR-T66-1.
- 2026-11-29 (AC-1): o log da verificação da T61
  (`.batch-2026-11-28b/logs/T61-verify.log`) mostra que a falha foi na
  **`coverage`**; o `check` tinha passado logo antes. Tempos em ms (mais
  rápida de 5), na `main`:

  | Trecho | Isolado | Isolado, coverage | Suíte completa | Suíte completa, coverage |
  |--------|---------|-------------------|----------------|--------------------------|
  | cpp-dijkstra | 1,56 | 3,72 | 2,29 | 7,54 |
  | py-dijkstra | 0,86 | 1,56 | 0,96 | 3,07 |
  | cpp-bfs | 0,71 | 1,51 | 0,98 | 3,33 |
  | cpp-sieve | 1,30 | 4,20 | 2,63 | 9,23 |
  | cpp-fast-io | 0,94 | 2,71 | 1,87 | 6,25 |
  | cpp-dsu | 1,18 | 3,09 | 2,45 | 7,48 |

- 2026-11-29 — `UNATTENDED CHOICE:` a falha não se reproduziu na suíte
  completa com cobertura (pior caso: 9,23 ms). Conforme o plano, ficam
  registrados os tempos e o trabalho segue. A causa é sustentada por eles:
  instrumentação mais paralelismo deixam o mesmo código até 7 vezes mais
  lento, e o `cpp-sieve`, o trecho que falhou, é o mais lento sob essa
  carga. Uma tentativa extra com 48 workers foi cortada pelo fim da sessão,
  sem resultado, e não foi repetida.
- 2026-11-29 — `UNATTENDED CHOICE:` (para o dono revisar no ADR-T66-1):
  duas contagens (`commands` e `scans`), orçamento por trecho igual à
  contagem medida mais 10%, e a regra para subir um orçamento.
- 2026-11-29 — bug: o teste de 16 ms de `recalculateOptimal` falhava ao
  acaso na `coverage`. Causa: ele media o relógio com a instrumentação do
  V8 e a suíte em paralelo. Teste de regressão:
  `tests/regressions/T66-vim-optimal-timing-flake.test.ts`, commitado
  vermelho antes da correção. No commit de testes, os 6 testes de
  comportamento falhavam porque a contagem era 0 e o `vite.config.ts` não
  separava os arquivos de tempo. O teste das teclas devolvidas já passava:
  ele fixa a saída da `main`, e ela não mudou.
- 2026-11-29: o teste de 16 ms saiu de `src/vim/optimal.test.ts` para
  `src/vim/optimal.timing.test.ts` com o mesmo corpo, limite, trechos e 5
  execuções (decisão do dono, ADR-T66-1). No passo de modelos, `void work;`
  segurou o `noUnusedParameters` e saiu no passo de comportamento.
- 2026-11-29: o orçamento foi posto à prova com regressões plantadas no
  solver e desfeitas em seguida (nada disso foi commitado). No
  `cpp-dijkstra` (limite 733): sem a poda do último passo, 1260 comandos;
  sem a deduplicação de estados, 904; com 3 teclas de profundidade em vez
  de 2, 3105. As três fazem o teste do orçamento falhar.
- 2026-11-29 — gates: `npm run check` verde (238 arquivos, 4824 testes).
  `npm run coverage` verde, com `src/vim` em 100%; nenhum limiar mudou.
  **`npm run test:timing` verde** (1 teste, limite de 16 ms).
  `npm run test:e2e` verde (71 testes). `npm run test:fuzz` verde (43
  arquivos, 302 testes). As formas com `FC_SEED` e `FC_NUM_RUNS` foram
  recusadas pelas permissões do lote, e a execução usou uma seed sorteada,
  que a saída verde não mostra. O passo de qualidade não mudou nenhum
  arquivo.
- 2026-11-29 — para o dono revisar:
  - o ADR-T66-1 e a folga de 10%;
  - o `test:timing` só protege se alguém o rodar. O `AGENTS.md` (*Quality
    gates*, "Fora do `check`") ainda não o cita e está fora de *Files
    owned*;
  - continuam nos gates, medindo o relógio e fora do escopo: o teste de
    16 ms de `recalculateEditPreview` (`src/vim/preview.test.ts`, que
    também chama `recalculateOptimal`) e os de 50 ms e 250 ms de
    `optimalSolution` (`src/vim/optimal.test.ts`). Podem falhar do mesmo
    jeito.
