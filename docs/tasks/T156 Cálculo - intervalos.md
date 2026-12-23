---
id: T156
title: Cálculo - intervalos
status: todo
branch: task/T156-interval-drills
depends_on: []
adrs: []
tags: [task]
---

# T156 Cálculo - intervalos

## Goal

O grupo Cálculo ganha o modo **Intervalos**: contar inteiros, bordas,
interseção, união, múltiplos e subvetores, em 5 níveis cumulativos + **Todos**,
de cabeça e contra o relógio.

Origem: [[Questões com intervalos]]. **Não começar antes dos vereditos do
dono**: o spec abaixo supõe a lista recomendada (I1 a I4 e N1).

## Spec

- **AC-1** — **Tipos, enunciados e faixas.** Toda resposta é um inteiro
  não negativo.

  | Nível | Tipo | Enunciado | Resposta | Faixa | Erro típico |
  |-------|------|-----------|----------|-------|-------------|
  | 1 | `closed` | `inteiros em [a, b]` | `b − a + 1` | 0 ≤ a < b ≤ 30 | `b − a` |
  | 1 | `half-open` | `inteiros em [a, b)` | `b − a` | 0 ≤ a < b ≤ 30 | `b − a + 1` |
  | 2 | `open` | `inteiros em (a, b)` | `b − a − 1` | −50 ≤ a < b ≤ 50 | `b − a` |
  | 2 | `left-open` | `inteiros em (a, b]` | `b − a` | −50 ≤ a < b ≤ 50 | `b − a + 1` |
  | 2 | `end` | `[l, r) tem n inteiros: r = ?` | `l + n` | l de 5 a 99, n de 5 a 60 | `l + n − 1` |
  | 3 | `intersection` | `inteiros em [a, b) ∩ [c, d)` | `max(0, min(b, d) − max(a, c))` | de 0 a 60 | contar as duas bordas |
  | 3 | `union` | `inteiros em [a, b) ∪ [c, d)` | soma menos a interseção | de 0 a 60 | soma, ou o intervalo que cobre os dois |
  | 4 | `multiples` | `múltiplos de k em [a, b]` | `⌊b/k⌋ − ⌊(a − 1)/k⌋` | k de 3 a 12, 1 ≤ a < b ≤ 200 | `⌊(b − a)/k⌋` |
  | 4 | `window` | `x em [0, n) com \|x − c\| ≤ d` | tamanho da janela cortada | n de 10 a 60, a janela sai do vetor | `2d + 1` |
  | 5 | `coverage` | `máximo de sobrepostos: [a, b) [c, d) [e, f)` | maior número de intervalos num ponto | 3 ou 4 intervalos, de 0 a 20 | tratar como fechados |
  | 5 | `subarrays` | `subvetores não vazios dentro de [l, r)` | `m(m + 1)/2`, com `m = r − l` | m de 3 a 20 | `m(m − 1)/2` |
  | 5 | `containing` | `n = N: subvetores que contêm o índice i` | `(i + 1)(N − i)` | N de 5 a 20, índices a partir de 0 | `i(N − i)` |

  Em `intersection` e `union` o sorteio escolhe antes o caso (disjuntos,
  encostados, parciais ou contidos), com a mesma chance para cada um.
  *Teste:* `src/gen/intervals.test.ts`.
- **AC-2** — **Verificador:** aceita só o inteiro canônico (espaços nas pontas são
  ignorados). Rejeita vazio, texto, vizinhos (±1) e o erro típico de cada
  tipo, quando ele difere da resposta.
  *Teste:* `src/gen/intervals.test.ts`.
- **AC-3** — **Propriedades**, para muitas seeds e cada nível: a resposta canônica é
  aceita e coincide com a contagem por força bruta feita no teste a partir do
  enunciado; as faixas da tabela são respeitadas; a mesma seed gera o mesmo
  problema.
  *Teste:* `src/gen/intervals.prop.test.ts`.
- **AC-4** — **Níveis:** 1 "Contar", 2 "Bordas", 3 "Dois intervalos", 4 "Múltiplos
  e janelas", 5 "Vários intervalos". Cada tipo está em exatamente um. No nível
  N, metade das questões é dele e metade dos anteriores (no 1, todas são
  dele). Em **Todos**, os 12 tipos têm a mesma chance. Os parâmetros do modo são
  `{ level: 1 | 2 | 3 | 4 | 5 | "all" }`, com 1 por padrão.
  *Testes:* `src/gen/intervals.test.ts`, `src/gen/intervals.prop.test.ts`.
- **AC-5** — **Modo no registro:** `intervals`, com rótulo "Intervalos", Enter para
  pular, `numeric: true` e `wide: false`. Em `MODE_IDS` ele entra imediatamente
  antes de `primes`, para "Revisar" continuar por último; no menu, entra no fim
  do grupo Cálculo. Revisar repete as suas questões. Cada tipo tem rótulo em
  `skillLabel`.
  *Testes:* `src/modes.test.ts`, `src/ui/shell/sections.test.ts`,
  `src/ui/format.test.ts`.
- **AC-6** — **Configuração:** o nível é escolhido com `LevelPicker` (1 a 5 e
  Todos), com a dica do que cada um acrescenta. A escolha é salva e
  recarregada, e configurações gravadas antes desta task carregam no nível 1.
  *Testes:* `src/storage/history.test.ts`, `src/ui/ConfigScreen.test.tsx`,
  `src/ui/App.test.tsx`.
- **AC-7** — **Nível automático:** desligado por padrão e desabilitado em Todos.
  Ligado, muda no máximo um nível depois da rodada, pela meta de acerto. O
  Treino do dia abre o modo no nível recomendado.
  *Testes:* `src/stats/elo.test.ts`, `src/stats/recommend.test.ts`,
  `src/storage/adaptive.test.ts`, `src/ui/DailyScreen.test.tsx`,
  `src/ui/App.test.tsx`.
- **AC-8** — **Celular:** o enunciado mais longo (`coverage` com 4 intervalos) não
  causa rolagem horizontal em 360 px de largura.
  *Teste:* `tests/e2e/intervals.spec.ts`.

## Out of scope

- Responder digitando o intervalo (R1) e desenho na reta (V1).
- Desafio entre amigos: `CHALLENGE_DRILLS` não muda (ADR-T93-1).
- Trocar as caixas de tipos dos outros modos de Cálculo por níveis.

## Files owned

- `src/gen/intervals*.ts`
- `src/modes.ts`, `src/modes.test.ts`, `src/storage/history*.ts`,
  `src/storage/adaptive*.ts`
- `src/stats/elo*.ts`, `src/stats/recommend*.ts`
- `src/ui/ConfigScreen*.tsx`, `src/ui/App.tsx`, `src/ui/App.test.tsx`,
  `src/ui/DailyScreen*.tsx`, `src/ui/format*.ts`, `src/ui/shell/sections*.ts`
- `tests/e2e/intervals.spec.ts`
- `docs/decisions/ADR-T156-1 *.md` (níveis cumulativos num modo de Cálculo)
- `vite.config.ts` (só para subir limiares de cobertura)

## Subtasks (one commit each)

- [ ] spec — `docs(T156): …`
- [ ] tests — `test(T156): …`
- [ ] models — `feat(T156): …`
- [ ] behaviour — `feat(T156): …`
- [ ] quality — `chore(T156): …`
- [ ] docs — `docs(T156): …`

## Log

- **2026-12-22.** Nota criada a pedido do dono, junto com a proposta
  [[Questões com intervalos]]. Espera os vereditos.
- **2026-12-22.** `src/modes.test.ts` lista os modos com teclado numérico:
  `intervals` entra nessa lista, sem mudar as outras asserções.
