---
id: T138
title: Cálculo - sequências
status: dropped
branch: task/T138-sequence-drills
depends_on: [T137]
adrs: []
tags: [task]
---

# T138 Cálculo - sequências

## Goal

O grupo Cálculo ganha o modo **Sequências**: ver os primeiros termos e digitar
o próximo, em PA, PG, quadrática e duas PAs intercaladas.

Origem: [[Features de treino para CP]], ideias aprovadas pelo dono em
2026-11-18 que ainda não tinham task.

## Spec

O modo segue o registro de `src/modes.ts` e o formato de `KindSettings`, como
Divisão e Somatórios. Sem ADR novo.

- **AC-1** — **Tipos, enunciados e faixas:**

  | Tipo | Enunciado | Faixa | Erro típico |
  |------|-----------|-------|-------------|
  | `linear` | `7, 11, 15, 19, ?` | 4 termos; razão de −15 a 15, com módulo ≥ 2 | repetir o último termo |
  | `geometric` | `3, 6, 12, 24, ?` | 4 termos; razão de 2 a 4; primeiro termo de 1 a 9 | somar a última diferença |
  | `quadratic` | `2, 5, 10, 17, 26, ?` | 5 termos; segunda diferença constante de 1 a 6 | somar a última diferença |
  | `interleaved` | `1, 10, 3, 20, 5, 30, ?` | 6 termos; duas PAs de razões diferentes e não nulas | continuar a outra PA |

  Todos os termos e a resposta são inteiros de 1 a 999, porque o teclado
  numérico do celular não tem sinal.

  *Teste:* `src/gen/sequences.test.ts`.
- **AC-2** — **Verificador:** aceita só o inteiro canônico (espaços nas pontas são
  ignorados). Rejeita vazio, texto, sinal trocado, vizinhos (±1) e o erro
  típico de cada tipo (tabela acima), quando ele difere da resposta.
  *Teste:* `src/gen/sequences.test.ts`.
- **AC-3** — **Propriedades**, para muitas seeds e cada tipo: a resposta canônica é
  aceita e coincide com um cálculo independente feito no teste; as faixas da
  tabela são respeitadas; a mesma seed gera o mesmo problema.
  *Teste:* `src/gen/sequences.prop.test.ts`.
- **AC-4** — **Sem ambiguidade:** os termos exibidos obedecem a exatamente uma das
  quatro regras. A intercalada só é testada com 6 termos ou mais, porque com
  4 ou 5 uma das metades tem só 2 termos e é PA por definição. Um sorteio que também sirva a outra regra é refeito com
  `retry`. O rótulo do tipo não aparece durante a questão.
  *Teste:* `src/gen/sequences.prop.test.ts` ("shown terms fit exactly one rule").
- **AC-5** — **Modo no registro:** `sequences`, com rótulo "Sequências", Enter para pular,
  `numeric: true` e `wide: false`. Em `MODE_IDS` ele entra imediatamente antes
  de `primes`, para "Revisar" continuar por último; no menu, entra no fim do
  grupo Cálculo. Revisar repete as suas questões. Cada tipo tem rótulo em
  `skillLabel`.
  *Testes:* `src/modes.test.ts`, `src/ui/shell/sections.test.ts`,
  `src/ui/format.test.ts`.
- **AC-6** — **Configurações:** os tipos são escolhidos com `KindFields`, todos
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

- `src/gen/sequences*.ts`
- `src/modes.ts`, `src/modes.test.ts`, `src/storage/history*.ts`
- `src/ui/ConfigScreen*.tsx`, `src/ui/format*.ts`, `src/ui/shell/sections*.ts`,
  `src/ui/App.test.tsx`
- `vite.config.ts` (só para subir limiares de cobertura)

## Subtasks (one commit each)

- [ ] spec — `docs(T138): …`
- [ ] tests — `test(T138): …`
- [ ] models — `feat(T138): …`
- [ ] behaviour — `feat(T138): …`
- [ ] quality — `chore(T138): …`
- [ ] docs — `docs(T138): …`

## Log

- 2026-12-16 — task criada. Depende da T137 só porque as duas mexem nos mesmos arquivos de registro.
- 2026-12-16 — `dropped` pelo dono antes de começar: não pretende usar muito este
  treino. A prioridade passou a ser padronizar as telas de Aprender (T139–T141).
