---
id: T79
title: Telas - menu agrupado que expande
status: review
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

Marcação exata (os testes dependem dela): cada grupo é um
`div.tree-folder` com, em ordem, `button.folder`, `p.group-note` (só
fechado) e `div.group-body[data-open]`, cujo único filho é um `div` com os
`p.group-topic` (só Código) e os `label.tree-item` de hoje. Quando abrir um
grupo fecha outro, `onFolder(fechado, false)` vem antes de
`onFolder(aberto, true)`. O caminho (`popis/<pasta>/<item>`) usa a pasta:
Divisão, Estimativa e Primos passam de `cp` a `cálculo`.

Testes por critério (passo 3):

- AC-1: `sections.test.ts` — "sections list the folders…", "folderOf
  finds…", "sections place Treino do dia…" e o bloco `groups`.
- AC-2: `Shell.test.tsx`, bloco `grouped menu` — "the home screen shows the
  six groups closed…", "the Hoje note counts…", "an open group hides its
  note…", "a group note comes from tree notes…", "a group note sits right
  below…", "a closed group body is inert…", "only the Código group shows a
  topic line…".
- AC-3: `Shell.test.tsx` — "h closes the group…", "j moves past a closed
  group…", "clicking a closed group opens it…", "a digit opens the group…",
  "clicking an item of another group…", "l opens the group…", "each group
  change calls onFolder…", "the Shell ignores tree closed…", "j and k on
  touch screens…".
- AC-4: `tests/e2e/menu.spec.ts`.

Para o passo 5 (comportamento), além do Shell e do `sections.ts`:

- Os e2e que clicam num `radio` da árvore passam a usar
  `pickItem(page, nome)` de `tests/e2e/tree.ts` (abre o grupo antes), pois
  um grupo fechado é `inert` e tem altura 0. Troca mecânica: um
  `page.getByRole("radio", { name: X, … }).click()` vira
  `await pickItem(page, X)`; as asserções sobre o rádio ficam.
- Os comandos `click radio …` da skill `.claude/skills/run-popis/SKILL.md`
  abrem o grupo antes (`click button ▸ <Grupo>`).
- `npm run test:e2e` verde antes do `review`.

## Out of scope

- Busca global, paleta de comandos, atalhos novos, favoritos e recentes.

## Files owned

- `src/ui/shell/` (inclui o novo `menu.css`)
- `tests/e2e/menu.spec.ts`
- `docs/architecture/Telas.md`

## Subtasks (one commit each)

- [x] spec — `docs(T79): …`
- [x] tests — `test(T79): …`
- [x] models — `feat(T79): …`
- [x] behaviour — `feat(T79): …`
- [x] quality — `chore(T79): …`
- [x] docs — `docs(T79): …`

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
- 2026-12-04 — UNATTENDED CHOICE: com CP fundido em Cálculo, o caminho de
  Divisão, Estimativa e Primos vira `popis/cálculo/…`; os testes que
  fixavam `popis/cp/…` (`src/ui/GuideScreen.test.tsx`,
  `tests/e2e/guide.spec.ts`, `tests/e2e/mobile.spec.ts`) mudam no commit de
  testes (*Files owned* ampliados pelo plano para `tests/`; o
  `GuideScreen.test.tsx` só troca o valor esperado do caminho).
- 2026-12-04 — testes (passo 3): os testes antigos de pastas fechadas
  ("h closes the folder…", "j skips…", "closed folders are saved") foram
  reescritos para grupos (AC-3); as checagens `ITEMS.slice(1, 10)` dos
  atalhos viraram `expectShortcuts()` (mesmos atalhos, sem depender da
  posição). Novo helper e2e `tests/e2e/tree.ts`.
- 2026-12-04 — modelos (passo 4): `GroupId`, `Group`, `GROUPS` (vazio
  até o passo 5) e `groupOf` (lança `todo`) em `sections.ts`;
  `TreeState.notes` no Shell. O passo 5 preenche `GROUPS`, deriva
  `SECTIONS` dele, implementa `groupOf`, o Shell agrupado e `menu.css`.
- 2026-12-04 — TEST REPAIR: `Shell.test.tsx` (3 testes: "choosing an item closes the drawer…", "the Dados item holds the export and import", "shell ignores unmapped keys…") ainda esperavam o menu antigo: caminho `popis/cp/primos` e `popis/treino/dados`, e `k` a partir de Aritmética indo para Treino do dia. O spec (AC-1) diz que o caminho usa a pasta nova (`cálculo`, `hoje`) e que Hoje é daily, review, data, progress, logo o item anterior a Aritmética é Evolução. Só os valores esperados mudaram, sem tirar asserções.
- 2026-12-04 — TEST REPAIR: `tests/e2e/regression-T49-independent-scroll.spec.ts`, "tree scrolls on its own when taller than the window": com um grupo aberto por vez a árvore cabe em 1280×720 (AC-4), então a premissa do teste (árvore mais alta que a janela) deixou de valer a 720 px. O teste passa a usar 1280×300 e mantém as mesmas asserções; o bug da T49 (a árvore rola sozinha) continua coberto. Os cliques nos rádios viraram `pickItem`.
- 2026-12-04 — comportamento e qualidade (passos 5–6): `GROUPS` com os
  seis grupos, `SECTIONS` derivado dele e `groupOf` em `sections.ts`; Shell
  com um grupo aberto por vez (estado local), notas, `inert` no corpo
  fechado e `menu.css` com a animação (tokens de escala, sem cor literal).
  Os e2e usam `pickItem` (`tests/e2e/tree.ts`); a skill run-popis abre o
  grupo antes de `click radio …`; `docs/architecture/Telas.md` com as
  pastas novas (Cálculo, Hoje).
- 2026-12-04 — docs (passo 7): subtasks marcadas e status `review`.
  `npm run check`, `npm run coverage` (5798 testes) e `npm run test:e2e`
  (87) verdes. Nenhum ADR novo: as escolhas estão como `UNATTENDED CHOICE`
  acima.
- Manual checks: ver o menu agrupado no navegador (animação de abrir e
  fechar, leitura das notas) e em tela de toque.
