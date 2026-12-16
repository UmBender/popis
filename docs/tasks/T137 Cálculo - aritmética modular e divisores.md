---
id: T137
title: Cálculo - aritmética modular e divisores
status: dropped
branch: task/T137-modular-drills
depends_on: [T136]
adrs: []
tags: [task]
---

# T137 Cálculo - aritmética modular e divisores

## Goal

O grupo Cálculo ganha o modo **Modular**: produto, potência e inverso módulo
m, mdc, mmc e quantidade de divisores.

Origem: [[Features de treino para CP]], ideias aprovadas pelo dono em
2026-11-18 que ainda não tinham task.

## Spec

O modo segue o registro de `src/modes.ts` e o formato de `KindSettings`, como
Divisão e Somatórios. Sem ADR novo.

- **AC-1** — **Tipos, enunciados e faixas:**

  | Tipo | Enunciado | Faixa | Erro típico |
  |------|-----------|-------|-------------|
  | `mul` | `17·23 mod 29` | m de 7 a 50; a e b de 3 a m − 1, com a·b > m | produto sem mod |
  | `pow` | `3^20 mod 7` | p primo de 5 a 23; a de 2 a p − 1; k de 3 a 30 | a·k mod p |
  | `inverse` | `3⁻¹ mod 11` | p primo de 5 a 31; a de 2 a p − 2; resposta em [1, p − 1] | p − a, quando difere |
  | `gcd` | `mdc(84, 36)` | a ≠ b, de 12 a 200; mdc ≥ 2; nenhum divide o outro | divisor comum menor |
  | `lcm` | `mmc(12, 18)` | a ≠ b, de 4 a 40; mdc ≥ 2; nenhum divide o outro | a·b |
  | `divisors` | `quantos divisores tem 72` | n de 12 a 360, não primo | número de fatores primos |


  *Teste:* `src/gen/modular.test.ts`.
- **AC-2** — **Verificador:** aceita só o inteiro canônico (espaços nas pontas são
  ignorados). Rejeita vazio, texto, sinal trocado, vizinhos (±1) e o erro
  típico de cada tipo (tabela acima), quando ele difere da resposta.
  *Teste:* `src/gen/modular.test.ts`.
- **AC-3** — **Propriedades**, para muitas seeds e cada tipo: a resposta canônica é
  aceita e coincide com um cálculo independente feito no teste; as faixas da
  tabela são respeitadas; a mesma seed gera o mesmo problema.
  *Teste:* `src/gen/modular.prop.test.ts`.
- **AC-4** — **Modo no registro:** `modular`, com rótulo "Modular", Enter para pular,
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

- `src/gen/modular*.ts`
- `src/math/modular*.ts` (`powMod`, `inverseMod`, `gcd`, `lcm`, `countDivisors`;
  reaproveite o que já existir em `src/math/`)
- `src/modes.ts`, `src/modes.test.ts`, `src/storage/history*.ts`
- `src/ui/ConfigScreen*.tsx`, `src/ui/format*.ts`, `src/ui/shell/sections*.ts`,
  `src/ui/App.test.tsx`
- `vite.config.ts` (só para subir limiares de cobertura)

## Subtasks (one commit each)

- [ ] spec — `docs(T137): …`
- [ ] tests — `test(T137): …`
- [ ] models — `feat(T137): …`
- [ ] behaviour — `feat(T137): …`
- [ ] quality — `chore(T137): …`
- [ ] docs — `docs(T137): …`

## Log

- 2026-12-16 — task criada. Depende da T136 só porque as duas mexem nos mesmos arquivos de registro.
- 2026-12-16 — `dropped` pelo dono antes de começar: não pretende usar muito este
  treino. A prioridade passou a ser padronizar as telas de Aprender (T139–T141).
