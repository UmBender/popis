---
id: T74
title: Telas - base de componentes e timer
status: review
wave: 0
branch: task/T74-ui-base
depends_on: []
adrs: [ADR-T74-1]
tags: [task, ui]
---

# T74 Telas - base de componentes e timer

## Goal

M1 do plano (U9, U10, U11; R6): escala única de tipografia e espaçamento, componentes comuns de interface e um hook de timer, usados pelas tasks seguintes.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

Regra do dono: **nenhuma mudança visível**. Os valores da escala são os
que já existem em `app.css`; os componentes novos não trocam a marcação de
nenhuma tela nesta task (a migração visual é M2–M7).

- **AC-1** — A escala fica em `src/ui/scale.css`, num bloco `:root` com
  exatamente `--text-sm`, `--text-md`, `--text-lg`, `--text-xl`,
  `--text-xxl` e `--space-1` … `--space-5`, com os mesmos valores de hoje
  (movidos das linhas 3–12 de `app.css`). A primeira regra de `app.css`
  (depois do comentário da linha 1) é `@import "./scale.css";`, e ele não define mais nenhum `--text-*` ou
  `--space-*`. Nos CSS de `src/ui/common/`, todo `font-size` usa
  `var(--text-*)` e todo `padding`, `margin` e `gap` usa só `var(--space-*)`
  ou `0`. *Testes* (`src/ui/coherence.test.tsx`, `describe("T74 AC-1: …")`):
  - `scale.css defines the type and space scale with today's values`
  - `app.css imports scale.css and no longer defines scale tokens`
  - `common component css uses only scale tokens for size and spacing`
- **AC-2** — `Button`, `Card`, `Table` e `Notice` são componentes em
  `src/ui/common/`, cada um com seu `.css` importado pelo próprio `.tsx`.
  `app.css` tem menos de 3914 linhas (o tamanho na `main` ao abrir a task).
  *Testes* (`src/ui/common/common.test.tsx`; o tamanho de `app.css` em
  `src/ui/coherence.test.tsx`):
  - `Button renders a typed button with btn class and forwards clicks`
  - `Button submit and primary variant set type and class`
  - `Card renders a section with card class and optional heading`
  - `Table renders caption, header cells and body rows`
  - `Notice renders a status region with tone class`
  - `Notice warning tone uses role alert`
  - `each common component imports its own css file` (coherence)
  - `app.css is smaller than at the start of T74` (coherence)
- **AC-3** — `useTimer` (relógio injetado, tique de 100 ms) substitui o
  `setInterval` próprio das oito telas migradas: `GameScreen`,
  `TypingScreen`, `TextTypingScreen`, `WeakTypingScreen`, `StlScreen`,
  `CompileScreen`, `IcpcScreen`, `WaScreen`. Os drills em `vim/`, `gdb/`,
  `shell-drill/` e `regex/` ficam para as tasks M3/M4. Os testes de tela já
  existentes continuam verdes sem mudança; a única exceção é o teste dos
  tokens em `shell/Shell.test.tsx`, que passa a ler `app.css` e `scale.css`,
  com os mesmos valores esperados. *Testes*:
  - `src/ui/useTimer.test.tsx`:
    - `useTimer starts at the clock time`
    - `useTimer updates now every tick while running`
    - `useTimer calls onTick with the clock time on each tick`
    - `useTimer stops ticking when running turns false`
    - `useTimer uses the latest onTick without restarting the interval`
    - `useTimer setter overrides now until the next tick`
    - `useTimer clears its interval on unmount`
  - `src/ui/coherence.test.tsx`: `migrated screens use useTimer instead of their own interval`
- **AC-4** — Nenhum literal de cor fora de `theme.css`, inclusive nos CSS
  novos. *Teste:* `tests/colors.test.ts` (já existente; cobre `src/`).

### Contrato para a implementação

Arquivos novos (todos em `src/ui/`):

- `scale.css` — só o bloco `:root` do AC-1.
- `useTimer.ts`:
  ```ts
  export const TIMER_TICK_MS = 100;
  export function useTimer(
    clock: Clock,
    running: boolean,
    onTick?: (now: number) => void,
  ): readonly [now: number, setNow: (t: number) => void];
  ```
  Estado inicial `clock.now()` (lazy). Enquanto `running`, a cada
  `TIMER_TICK_MS`: `t = clock.now()`, `setNow(t)`, `onTick?.(t)`. `onTick`
  fica num ref atualizado a cada render, então trocá-lo não reinicia o
  intervalo; as dependências do efeito são só `[clock, running]`. O
  intervalo é limpo quando `running` vira `false` e no unmount. `setNow` é o
  setter do `useState` (estável).
- `common/Button.tsx` + `common/Button.css`:
  ```ts
  export interface ButtonProps
    extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
    type?: "button" | "submit";   // padrão "button"
    variant?: "default" | "primary"; // padrão "default"
  }
  export function Button(props: ButtonProps): ReactNode;
  ```
  Renderiza `<button>` com `type`, classe `btn` (mais `btn-primary` se
  `variant="primary"`, mais `className` se dado) e o resto das props.
- `common/Card.tsx` + `common/Card.css`:
  ```ts
  export interface CardProps {
    title?: string; className?: string; children: ReactNode;
  }
  export function Card(props: CardProps): ReactNode;
  ```
  `<section class="card …">`; com `title`, um `<h2 class="card-title">`
  primeiro e a seção com `aria-label` igual ao título.
- `common/Table.tsx` + `common/Table.css`:
  ```ts
  export interface TableProps {
    caption?: string; className?: string;
    head: readonly ReactNode[];
    rows: readonly (readonly ReactNode[])[];
  }
  export function Table(props: TableProps): ReactNode;
  ```
  `<table class="table …">`, `<caption>` se houver, `<thead>` com um
  `<th scope="col">` por item de `head`, `<tbody>` com um `<tr>` por linha
  e um `<td>` por célula.
- `common/Notice.tsx` + `common/Notice.css`:
  ```ts
  export type NoticeTone = "info" | "warning" | "success";
  export interface NoticeProps {
    tone?: NoticeTone; className?: string; children: ReactNode;
  }
  export function Notice(props: NoticeProps): ReactNode;
  ```
  `<div class="notice notice-<tone>">` (padrão `info`), `role="alert"`
  para `warning` e `role="status"` para os outros.

CSS dos componentes: cores só por `var(--token)` de `theme.css`
(`.btn`: borda `--muted`, texto `--text`; `.btn-primary`: borda e texto
`--accent`; `.card`: fundo `--surface`; `.table th`: `--muted`;
`.notice-warning`: `--warning`, `.notice-success`: `--correct`,
`.notice-info`: `--accent`).

Telas migradas: trocar `const [now, setNow] = useState(() => clock.now())`
e o `useEffect` com `setInterval` por
`const [now, setNow] = useTimer(clock, running, onTick)`, onde `onTick` é
o corpo antigo do intervalo sem o `setNow` (ex.: `(t) => apply(tick(latest.current, t))`;
`TypingScreen` e `WaScreen` sem `onTick`). Remover a constante local
`TICK_MS` desses oito arquivos quando ela não tiver outro uso; se tiver,
importar `TIMER_TICK_MS`. A variável `running` de cada tela é a condição
que o efeito antigo usava no `if (!running) return`.

`app.css` diminui porque perde o bloco da escala (linhas 3–12) e ganha uma
linha de `@import`.

## Out of scope

- Mudar a aparência das telas (M2 a M7).
- Código fora de `src/ui/`.

## Files owned

- `src/ui/` — em particular: `scale.css`, `app.css`, `useTimer.ts`,
  `useTimer.test.tsx`, `common/` (8 arquivos + `common.test.tsx`),
  `coherence.test.tsx` e as oito telas do AC-3.

## Subtasks (one commit each)

- [x] spec — `docs(T74): specify ui base acceptance criteria`
- [x] tests — `test(T74): add failing tests for ui base`
- [x] models — `feat(T74): add ui base signatures`
- [x] behaviour — `feat(T74): add shared timer hook and common components`
      e `feat(T74): move the type and space scale to scale.css`
- [x] quality — sem commit (ver *Log*)
- [x] docs — `docs(T74): record ui base log`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-03 — UNATTENDED CHOICE: a escala mantém os cinco degraus de fonte e
  os cinco de espaço que já existem (o plano sugeria ~4), porque mudar
  valores seria mudança visível, e o dono pediu nenhuma.
- 2026-12-03 — UNATTENDED CHOICE: os componentes comuns são criados e
  testados, mas nenhuma tela troca de marcação nesta task (sem mudança
  visível); as tasks M2–M7 os adotam. `app.css` diminui pela saída da escala.
- 2026-12-03 — UNATTENDED CHOICE: o `useTimer` migra só as oito telas de
  topo com o laço padrão; os drills de `vim/`, `gdb/`, `shell-drill/` e
  `regex/` ficam para T76/T77, que reescrevem essas telas.
- 2026-12-03 — testes (passo 3): `useTimer.test.tsx` e `common/common.test.tsx`
  falham por módulo ausente; os seis testes T74 de `coherence.test.tsx` falham
  por `scale.css`, componentes e `useTimer` ausentes e `app.css` com 3914
  linhas. Nos CSS de `common/`, `padding*`, `margin*` e `gap`/`row-gap`/
  `column-gap` só aceitam `0` ou `var(--space-1..5)` (um valor por parte).
- 2026-12-03 — comportamento (parcial): `useTimer`, os quatro componentes
  comuns e as oito telas migradas estão commitados; `tsc`, ESLint em
  `src/ui` e os testes que já existiam passam. Em `TextTypingScreen` e
  `WeakTypingScreen` o antigo `apply` virou `commit(state, t)` (usado pelo
  `onTick`) mais um `apply` que atualiza `now`, porque o hook precisa vir
  depois da função que o `onTick` chama (regras do React Compiler no lint).
  Falta o AC-1: `scale.css` e a edição de `app.css` estão prontos no stash
  `batch-T74-2026-12-03`. 16 testes T74 seguem vermelhos.
- 2026-12-03 — BLOCKED (batch): três defeitos nos testes commitados, que a
  fase de implementação não pode alterar. (1) `src/ui/useTimer.test.tsx` e
  `src/ui/common/common.test.tsx` não têm `// @vitest-environment jsdom`, e
  os 13 testes falham com `document is not defined`; com
  `npx vitest run --environment jsdom` os 13 passam. (2) Em
  `src/ui/coherence.test.tsx`, o regex de `declarations()` usa `([a-z-]+)`,
  que não casa `--space-1` … `--space-5`; o teste de `scale.css` nunca pode
  passar. (3) O teste já existente `app.css defines the text, space and rail
  tokens of Shell` (`src/ui/shell/Shell.test.tsx:535`) exige em `app.css` os
  tokens que o AC-1 manda tirar de lá; testado com o AC-1 aplicado, ele
  falha. Correção recomendada, num commit `test(T74)` próprio: adicionar a
  linha do jsdom nos dois arquivos; trocar o regex por `([a-z0-9-]+)`; no
  teste do Shell, procurar os tokens na concatenação de `app.css` e
  `scale.css`, sem mudar nenhum valor esperado (e ajustar a frase do AC-3
  sobre testes existentes sem mudança). Depois: `git stash pop` do stash
  acima e seguir com os passos 5 a 7.
- 2026-12-03 — o dono aprovou as três correções nos testes. Vão num commit
  `test(T74)` próprio, antes do resto do comportamento: a linha do jsdom nos
  dois arquivos, o regex `([a-z0-9-]+)` e o teste do Shell lendo também
  `scale.css`. Nenhum valor esperado muda.
- 2026-12-03 — a saída da escala de `app.css` contradiz uma frase do
  ADR-T18-1; o ADR-T74-1 a emenda.
- 2026-12-03 — bloqueio resolvido: testes corrigidos em `a4d123a`, stash
  aplicado e AC-1 concluído. A cobertura de `src/ui/**` ficou em 99,95% de
  statements pela guarda repetida no `apply` de `TextTypingScreen` e
  `WeakTypingScreen`; `commit` passou a devolver se houve estado novo, e
  `apply` só então atualiza `now`, como antes da T74.
- 2026-12-03 — gates: `npm run check` verde (284 arquivos, 5644 testes e
  build), `npm run test:e2e` 78 de 78, `npm run coverage` sem `ERROR`,
  `npm run test:fuzz` 328 de 328. Nenhum limiar subiu (`src/ui/**`: ramos
  97,7%, limiar 97). Passo de qualidade sem commit: nada a mudar.
- 2026-12-03 — fora desta task: `VimScreen` e `DailyTypingBlock` ainda têm
  `setInterval` próprio e não estão na lista do AC-3.
- 2026-12-03 — conferência manual do dono: comparar algumas telas antes e
  depois (nada deve mudar).
