---
id: T136
title: Cálculo - bits e potências de 2
status: dropped
branch: task/T136-bits-drills
depends_on: []
adrs: []
tags: [task]
---

# T136 Cálculo - bits e potências de 2

## Goal

O grupo Cálculo ganha o modo **Bits**: potências de 2, piso do log₂,
`popcount`, `x & -x` e XOR, de cabeça e contra o relógio.

Origem: [[Features de treino para CP]], ideias aprovadas pelo dono em
2026-11-18 que ainda não tinham task.

## Spec

O modo segue o registro de `src/modes.ts` e o formato de `KindSettings`, como
Divisão e Somatórios. Sem ADR novo.

- **AC-1** — **Tipos, enunciados e faixas:**

  | Tipo | Enunciado | Faixa | Erro típico |
  |------|-----------|-------|-------------|
  | `pow2` | `2^13` | expoente de 3 a 20 | expoente vizinho |
  | `log2` | `⌊log₂ 1000⌋` | n de 5 a 1 000 000, nunca potência de 2 | teto |
  | `popcount` | `popcount(181)` | n de 5 a 255 | quantidade de zeros |
  | `lowbit` | `88 & -88` | n par de 6 a 1023 | índice do bit |
  | `xor` | `45 ^ 27` | a ≠ b, de 5 a 63, com algum bit em comum | soma |


  *Teste:* `src/gen/bits.test.ts`.
- **AC-2** — **Verificador:** aceita só o inteiro canônico (espaços nas pontas são
  ignorados). Rejeita vazio, texto, sinal trocado, vizinhos (±1) e o erro
  típico de cada tipo (tabela acima), quando ele difere da resposta.
  *Teste:* `src/gen/bits.test.ts`.
- **AC-3** — **Propriedades**, para muitas seeds e cada tipo: a resposta canônica é
  aceita e coincide com um cálculo independente feito no teste; as faixas da
  tabela são respeitadas; a mesma seed gera o mesmo problema.
  *Teste:* `src/gen/bits.prop.test.ts`.
- **AC-4** — **Modo no registro:** `bits`, com rótulo "Bits", Enter para pular,
  `numeric: true` e `wide: false`. Em `MODE_IDS` ele entra imediatamente antes
  de `primes`, para "Revisar" continuar por último; no menu, entra no fim do
  grupo Cálculo. Revisar repete as suas questões. Cada tipo tem rótulo em
  `skillLabel`.
  *Testes:* `src/modes.test.ts`, `src/ui/shell/sections.test.ts`,
  `src/ui/format.test.ts`.
- **AC-5** — **Configurações:** os tipos são escolhidos com `KindFields`, todos
  ligados por padrão; nenhum ligado impede começar. A escolha é salva e
  recarregada, e configurações gravadas antes desta task carregam com o padrão.
  *Testes:* `src/storage/history.test.ts`, `src/ui/ConfigScreen.test.tsx`,
  `src/ui/App.test.tsx`.

## Out of scope

- Níveis, dificuldade automática e preset "Todos" (`ALL_MODES`, `src/stats/elo.ts`).
- Desafio entre amigos: `CHALLENGE_DRILLS` não muda (o formato do link é da
  ADR-T93-1).
- Recomendações e Treino do dia.

## Files owned

- `src/gen/bits*.ts`
- `src/modes.ts`, `src/modes.test.ts`, `src/storage/history*.ts`
- `src/ui/ConfigScreen*.tsx`, `src/ui/format*.ts`, `src/ui/shell/sections*.ts`,
  `src/ui/App.test.tsx`
- `vite.config.ts` (só para subir limiares de cobertura)

## Subtasks (one commit each)

- [ ] spec — `docs(T136): …`
- [ ] tests — `test(T136): …`
- [ ] models — `feat(T136): …`
- [ ] behaviour — `feat(T136): …`
- [ ] quality — `chore(T136): …`
- [ ] docs — `docs(T136): …`

## Log

- 2026-12-16 — task criada. Só números decimais: a conversão para binário é parte do treino.
- 2026-12-16 — `dropped` pelo dono antes de começar: não pretende usar muito este
  treino. A prioridade passou a ser padronizar as telas de Aprender (T139–T141).
