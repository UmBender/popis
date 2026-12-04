---
id: T79
title: Telas - menu agrupado que expande
status: in-progress
wave: 0
branch: task/T79-grouped-menu
depends_on: [T75]
adrs: []
tags: [task, ui]
---

# T79 Telas - menu agrupado que expande

## Goal

M6 do plano (U4): o menu passa a seis grupos (Hoje, Cálculo, Código, Maratona, Referência, Agenda) que expandem, como em `telas/b/menu.html`.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

Modelo (`src/ui/shell/sections.ts`):

- `GroupId = "hoje" | "calculo" | "codigo" | "maratona" | "referencia" | "agenda"`.
- `Group = { id: GroupId; label: string; description: string; folders: readonly Folder[] }`
  e `GROUPS: readonly Group[]`, nesta ordem:
  - `hoje` "Hoje", descrição "Treino do dia, revisão e evolução": pasta
    `hoje` "Hoje" = daily, review, data, progress.
  - `calculo` "Cálculo", "Contas, álgebra e números": pasta `calculo`
    "Cálculo" = arithmetic, algebra, factoring, sums, division, estimation, primes.
  - `codigo` "Código", "Digitação, Vim, GDB, Shell e Regex": pastas
    `digitacao` "Digitação", `vim` "Vim", `gdb` "GDB", `shell` "Shell",
    `regex` "Regex", com os mesmos itens, rótulos, `ariaLabel` e `touch` de hoje.
  - `maratona` "Maratona", "Erros, WA, STL e placar": pasta `maratona`
    (itens de hoje, mesma ordem).
  - `referencia` "Referência", "C++, Python e KACTL": pasta `referencia`.
  - `agenda` "Agenda", "Próximos contests": pasta `agenda`.
- `SECTIONS` passa a ser `GROUPS.flatMap(g => g.folders)` (ids de pasta
  únicos; `folderOf` continua devolvendo a pasta, então o caminho e o
  `coherence.test.tsx` não mudam). `ITEMS` segue a ordem de `SECTIONS`.
- Atalhos explícitos, **iguais aos de hoje**: 1 arithmetic, 2 algebra,
  3 factoring, 4 sums, 5 division, 6 estimation, 7 primes, 8 review, 9 data;
  os demais `null`.
- Nova `groupOf(id: ItemId): Group` (lança em id desconhecido).

Tela (`src/ui/shell/Shell.tsx`):

- `TreeState` ganha o campo opcional `notes?: Readonly<Partial<Record<GroupId, string>>>`
  (o App não muda: sem `notes`, vale a descrição).
- Cada grupo é um `button.folder` com `aria-expanded` e nome
  `` `${aberto ? "▾" : "▸"} ${label}` `` (o mesmo formato de hoje, que
  `leaveHome.ts` usa). Com o grupo fechado, logo abaixo do botão (fora
  dele) vem `<p className="group-note">` com o dado: em Hoje,
  `` `${reviewCount} para revisar` `` quando `reviewCount > 0`; nos outros
  casos `notes[id]` ou, sem ele, a `description`. Aberto, a nota some.
- O corpo do grupo é `div.group-body` com `data-open="true|false"`; fechado
  recebe `inert`, mas **não** `hidden` nem `aria-hidden` (os rádios continuam
  no DOM, para a animação e para `pickItem`). Dentro de Código, cada pasta
  tem um subtítulo `<p className="group-topic">` com o rótulo da pasta;
  nos outros grupos não há subtítulo.
- Um grupo aberto por vez: o estado é local do Shell (`useState<GroupId | null>`),
  começa no grupo de `tree.item` (ou nenhum, na tela inicial) e acompanha
  `tree.item` quando ele muda para outro grupo (atalho, j/k, clique).
  Clicar num grupo fechado o abre e fecha o outro; clicar no aberto o fecha.
  `h`/← fecha o grupo do item; `l`/→ o abre (fechando o outro). Cada
  mudança chama `tree.onFolder(groupId, aberto)`; `tree.closed` não é
  mais lido.
- `j`/`k` percorrem todos os itens (filtro de toque mantido), e o grupo
  aberto segue o item. Os atalhos 1–9 não mudam.
- Animação em `src/ui/shell/menu.css` (importado pelo Shell):
  `.group-body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 180ms ease-out; }`,
  `[data-open="true"]` com `1fr`, filho com `overflow: hidden; min-height: 0`;
  `@media (prefers-reduced-motion: reduce) { .group-body { transition: none; } }`.
  Sem cor literal.

Critérios:

- **AC-1** — Todos os itens ficam nos seis grupos, na ordem acima; Código
  mantém as pastas Digitação, Vim, GDB, Shell e Regex; os atalhos 1–9 são
  os de antes; `groupOf` acha o grupo. *Teste:* `src/ui/shell/sections.test.ts`.
- **AC-2** — Fechado, cada grupo mostra o nome e a nota (Hoje com a contagem
  de revisão; os outros com `notes` ou a descrição). *Teste:* `src/ui/shell/Shell.test.tsx`.
- **AC-3** — Clique ou teclado (h/l, j/k, dígito) abre um grupo por vez; a
  tela inicial começa com todos fechados; os atalhos numéricos não mudam.
  *Teste:* `src/ui/shell/Shell.test.tsx`.
- **AC-4** — `.group-body` tem `transition-duration` 0.18s, e 0s com
  `prefers-reduced-motion: reduce`; com cada grupo aberto, a página não rola
  em 1280×720. *Teste:* `tests/e2e/menu.spec.ts`.

## Out of scope

- Busca global, paleta de comandos, atalhos novos, favoritos e recentes.

## Files owned

- `src/ui/shell/` (inclui o novo `menu.css`)
- `tests/e2e/menu.spec.ts`
- `docs/architecture/Telas.md`

## Subtasks (one commit each)

- [x] spec — `docs(T79): …`
- [ ] tests — `test(T79): …`
- [ ] models — `feat(T79): …`
- [ ] behaviour — `feat(T79): …`
- [ ] quality — `chore(T79): …`
- [ ] docs — `docs(T79): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: o app abre na
  tela inicial, sem item marcado na árvore. `src/ui/testing/leaveHome.ts`
  abre a pasta e clica no `radio` do item: se o menu mudar de marcação, o
  helper muda junto (só o caminho até a tela). Vale o mesmo para os
  comandos `click radio …` da skill `.claude/skills/run-popis/SKILL.md`. A
  tela inicial tem de continuar cabendo em 1280×720
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`).
- 2026-12-04 — UNATTENDED CHOICE: botões com `aria-expanded` em vez de
  `details`/`summary` (padrão do plano): mantêm o nome `▸ Grupo` de que
  `leaveHome.ts` e a skill run-popis dependem, e não exigem mexer neles.
- 2026-12-04 — UNATTENDED CHOICE: o grupo aberto é estado local do Shell e
  `tree.closed` deixa de ser lido: um grupo por vez exigiria mudar o
  `onFolder` do `App.tsx`, fora dos *Files owned*. Os testes antigos
  "h closes…", "j skips…" e "closed folders are saved" são reescritos para
  o novo comportamento (AC-3), não afrouxados.
- 2026-12-04 — UNATTENDED CHOICE: a nota de cada grupo vem de
  `TreeState.notes` (opcional) com a descrição como texto alternativo; só
  Hoje tem dado real (revisões pendentes). Ligar dados de histórico às
  outras notas exige o `App.tsx`: fica para uma task futura.
- 2026-12-04 — UNATTENDED CHOICE: o CSS da animação fica em
  `src/ui/shell/menu.css`, dentro dos *Files owned*, em vez de `app.css`.
