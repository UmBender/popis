---
id: T170
title: Cálculo - valor absoluto
status: review
branch: task/T170-absolute-drills
depends_on: []
adrs: []
tags: [task]
---

# T170 Cálculo - valor absoluto

## Goal

O grupo Cálculo ganha o modo **Valor absoluto**: distância na reta, equação e
contagem com módulo, mínimo de uma soma de módulos e distância de Manhattan, de
cabeça e contra o relógio.

## Spec

O modo segue o registro de `src/modes.ts` e o formato de `KindSettings`, como
Divisão. Sem ADR novo.

- **AC-1** — **Tipos, enunciados e faixas.** Toda resposta é um inteiro não
  negativo, para o teclado numérico do celular.

  | Tipo | Enunciado | Resposta | Faixa | Erro típico |
  |------|-----------|----------|-------|-------------|
  | `distance` | `\|−17 − 25\|`, `\|8 − (−5)\|` | distância entre a e b | a, b de −60 a 60, não nulos; resposta ≥ 5 | trocar a soma dos módulos pela diferença deles, e vice-versa |
  | `solve` | `\|x − 12\| = 7: maior x` (ou `menor x`) | `a + b` (ou `a − b`) | 1 ≤ b < a ≤ 60 | a outra raiz |
  | `count` | `inteiros x com \|x − 4\| ≤ 3` (ou `< 3`) | `2b + 1` (ou `2b − 1`) | a de −30 a 30, não nulo; b de 2 a 40 | `2b` |
  | `min-sum` | `mínimo de \|x − 2\| + \|x − 5\| + \|x − 11\|` | soma das distâncias à mediana | 3 ou 4 pontos distintos de 1 a 30, embaralhados | a soma na média arredondada, quando difere |
  | `manhattan` | `Manhattan de (−3, 4) a (5, −2)` | `\|Δx\| + \|Δy\|` | coordenadas de −20 a 20, com Δx e Δy não nulos | o maior dos dois |

  Com `a` negativo, `count` mostra `|x + 4|`. O sinal de menos é `−`, como nos
  outros modos.
  *Teste:* `src/gen/absolute.test.ts`.
- **AC-2** — **Verificador:** aceita só o inteiro canônico (espaços nas pontas são
  ignorados). Rejeita vazio, texto, sinal trocado, vizinhos (±1) e o erro típico
  de cada tipo.
  *Teste:* `src/gen/absolute.test.ts`.
- **AC-3** — **Propriedades**, para muitas seeds e cada tipo: a resposta canônica é
  aceita e coincide com a força bruta feita no teste a partir do enunciado; as
  faixas da tabela são respeitadas; a mesma seed gera o mesmo problema.
  *Teste:* `src/gen/absolute.prop.test.ts`.
- **AC-4** — **Modo no registro:** `absolute`, com rótulo "Valor absoluto", Enter
  para pular, `numeric: true` e `wide: false`. Em `MODE_IDS` ele entra
  imediatamente antes de `primes`, para "Revisar" continuar por último; no menu,
  entra no fim do grupo Cálculo. Revisar repete as suas questões. Cada tipo tem
  rótulo em `skillLabel`.
  *Testes:* `src/modes.test.ts`, `src/ui/shell/sections.test.ts`,
  `src/ui/format.test.ts`.
- **AC-5** — **Configurações:** os tipos são escolhidos com `KindFields`, todos
  ligados por padrão; nenhum ligado impede começar. A escolha é salva e
  recarregada, e configurações gravadas antes desta task carregam com o padrão.
  *Testes:* `src/storage/history.test.ts`, `src/ui/ConfigScreen.test.tsx`,
  `src/ui/App.test.tsx`.
- **AC-6** — **Celular:** o enunciado mais longo (`min-sum` com 4 pontos) não causa
  rolagem horizontal em 360 px de largura.
  *Teste:* `tests/e2e/absolute.spec.ts`.

## Out of scope

- Níveis, nível automático e preset "Todos" (`ALL_MODES`, `src/stats/elo.ts`).
- Desafio entre amigos: `CHALLENGE_DRILLS` não muda (ADR-T93-1).
- Recomendações e Treino do dia.
- Módulo no sentido de resto da divisão, que é do modo Divisão inteira.

## Files owned

- `src/gen/absolute*.ts`
- `src/modes.ts`, `src/modes.test.ts`, `src/storage/history*.ts`
- `src/ui/ConfigScreen*.tsx`, `src/ui/format*.ts`, `src/ui/shell/sections*.ts`,
  `src/ui/App.test.tsx`
- `tests/e2e/absolute.spec.ts`
- `vite.config.ts` (só para subir limiares de cobertura)

## Subtasks (one commit each)

- [x] spec — `docs(T170): …`
- [x] tests — `test(T170): …`
- [x] models — `feat(T170): …`
- [x] behaviour — `feat(T170): …`
- [x] quality — `chore(T170): …`
- [x] docs — `docs(T170): …`

## Log

- **2026-12-23.** Nota criada a pedido do dono, como modo próprio. A
  [[T156 Cálculo - intervalos]] continua à espera dos vereditos.
- **2026-12-23.** `src/modes.test.ts` lista os modos com teclado numérico: `absolute`
  entra nessa lista, sem mudar as outras asserções.
- **2026-12-23.** `UNATTENDED CHOICE:` o teste `tests/ui-proposal.test.ts` exige
  uma linha e uma captura de desktop para cada item do menu. Entraram, fora dos
  *Files owned*, a linha `absolute` em `docs/architecture/Telas.md`, as capturas
  em `docs/attachments/telas/2026-12-23/` e o item em `scripts/screenshots.mjs`.
  As capturas saíram de uma cópia temporária do script, que abre o grupo do menu;
  o defeito do script virou a [[T171 Screenshots - abrir o grupo do menu]].
- **2026-12-23.** `UNATTENDED CHOICE:` rótulos das configurações: "Distância na
  reta", "Equação", "Contagem", "Mínimo de uma soma" e "Manhattan". No menu,
  "Valor absoluto" vem depois de "Primos".
- **2026-12-23.** Verificação: `npm run check` verde (7116 testes, 2 pulados),
  `src/gen/absolute.ts` com 100% de cobertura e `tests/e2e/absolute.spec.ts`
  verde. Sem refatoração. Os limiares de cobertura não mudaram.
- **Verificação manual pendente:** uma rodada no celular, com o teclado numérico.
