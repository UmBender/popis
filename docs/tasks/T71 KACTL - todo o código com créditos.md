---
id: T71
title: KACTL - todo o código com créditos
status: review
wave: 0
branch: task/T71-kactl-full-code
depends_on: [T63]
adrs: ["ADR-T63-1", "ADR-T71-1"]
tags: [task]
---

# T71 KACTL - todo o código com créditos

## Goal

Os 23 arquivos do KACTL que a T63 publica só como link (20 sem o campo
`License:`, 2 `Unknown`, 1 MIT sem aviso conferido) passam a aparecer
completos, com o código, mantendo autor, fonte, licença declarada e link
para o original.

## Pedido do dono (2026-12-02)

- Adicionar todos os códigos do KACTL. O dono falou com um mantenedor do
  KACTL, que disse que não há problema, desde que as referências sejam
  mantidas.

## Fatos (2026-12-02)

- Os 23 só link, no commit fixo `a699a7a`: `missing` 20, `unknown` 2
  (`geometry/PolygonUnion.h`, `strings/SuffixArray.h`) e `unconfirmed` 1
  (`numerical/Simplex.h`, MIT do Stanford Notebook, de vários autores).
- `classifyLicense` (`src/ref/kactl/license.ts`) devolve `link` com a
  razão `missing`, `unknown`, `unrecognised` ou `unconfirmed`. Hoje há 122
  completos e 23 só link.
- O mantenedor pode liberar o que é do KACTL, mas não relicenciar código
  de outros autores. Por isso o `Source:` de cada arquivo precisa continuar
  visível.

## Decisões do dono (2026-12-02)

- **Permissão:** a do mantenedor (verbal) basta; a task não espera
  confirmação por escrito. A condição é manter as referências. O ADR novo
  registra que foi verbal, a data e a condição.
- **`Simplex.h`:** entra completo como os outros, com o `Source` (Stanford
  Notebook) e a licença MIT citada no cabeçalho. A página diz que a
  permissão é do mantenedor do KACTL e que a origem é de terceiros. O mesmo
  critério vale para todo arquivo com `Source` externo.
- **Detalhes técnicos (fechados com os padrões propostos):**
  1. Lista explícita `MAINTAINER_PERMITTED` com os 23 caminhos do commit
     `a699a7a`, e não por motivo. Arquivo novo sem licença numa importação
     futura continua só link.
  2. Nova classe de licença `maintainer-permission` ao lado das cinco. A
     página mostra o campo `License:` do arquivo como está (ausente,
     `Unknown` ou `MIT`) e o aviso fixo "publicado com permissão do
     mantenedor do KACTL; licença do arquivo: <campo>".
  3. Autor, data, fonte e link para o original continuam em todo arquivo.
  4. Resultado esperado: 145 completos e 0 só link. O mecanismo link-only e
     seus testes continuam, para importações futuras.
  5. Os 23 `LINK_ONLY_BLURBS` saem, porque a descrição vem do cabeçalho.
  6. AC-1 e AC-3 da T63 mudam em commit próprio, antes do código, com o ADR
     novo (`amends: ADR-T63-1`) explicando. Nenhum caso é apagado: mudam as
     contagens esperadas e entra a nova classe.
  7. Os 23 arquivos passam pelo mesmo `cleanCode` e pelo mesmo destaque
     (T70) dos outros.

## Decisões a registrar

- **ADR novo** `ADR-T71-1`, com `amends: ADR-T63-1`: permissão verbal do
  mantenedor (papel, sem nome), data 2026-12-02, condição (manter as
  referências), vale só para o commit fixo `a699a7a`, a lista
  `MAINTAINER_PERMITTED` e a nova classe. Não é parecer jurídico.

## Spec

Decisões no `ADR-T71-1` (`amends: ADR-T63-1`). Mudam o AC-1, o AC-3 e o
AC-9/AC-10 da T63 só onde dependiam dos 23 só link; a mudança dos testes
da T63 vai no commit próprio
`test(T71): amend T63 KACTL expectations for maintainer permission`, antes
do código, e os testes novos no commit seguinte. Nenhum caso da T63 é
apagado nem afrouxado.

### Critérios

- **AC-1 — Classe `maintainer-permission`.** `classifyLicense(field,
  path, permitted = [])` aplica a tabela do ADR-T63-1 sem mudança; quando
  ela dá `link` e `permitted.includes(path)`, devolve
  `{ kind: "full", license: "maintainer-permission", notice: null }`.
  Licença liberada no arquivo vence a permissão (`CC0` num caminho
  permitido continua `CC0`). Sem o terceiro argumento, todo resultado é o
  da T63 (o caso `MIT` em `numerical/Simplex.h` continua `unconfirmed`).
  `MAINTAINER_PERMITTED` tem exatamente os 23 caminhos (ordem alfabética
  simples, a mesma de `[...].sort()`).
  Testes: `src/ref/kactl/license.test.ts`, describe
  `classifyLicense with the maintainer permission` (todos) e, em
  `licence tables`, `maintainer permission lists exactly the 23 files of
  the pinned commit`; `src/ref/kactl/license.prop.test.ts`
  `classifyLicense with permission differs from the T63 table only on
  permitted link-only paths`.
- **AC-2 — Textos fixos.** `permissionNotice(licenseField)` devolve
  `publicado com permissão do mantenedor do KACTL; licença do arquivo:
  <campo>`, com `ausente` quando o campo é `""`; `THIRD_PARTY_NOTICE` é
  `a fonte indicada pode ser de terceiros: a permissão do mantenedor do
  KACTL não muda os direitos de quem escreveu a fonte`.
  Testes: `license.test.ts`, em `licence tables`,
  `permission notice shows the file licence field or ausente` e
  `third-party notice is written in Portuguese`.
- **AC-3 — Importador com a permissão.** `importKactl(files, commit,
  blurbs, permitted = [])` passa `permitted` a `classifyLicense`. Um
  arquivo permitido sai `full` com `license: "maintainer-permission"`,
  `notice: null`, `licenseField` igual ao campo aparado ou `""` sem o
  campo, os campos opcionais, `includes` e `code` iguais aos de um arquivo
  CC0, e não usa blurb (um blurb para ele falha com `unused blurb`). Um
  arquivo sem licença fora de `permitted` continua `link` e exige blurb.
  O script `kactl:import` passa `MAINTAINER_PERMITTED`.
  Testes: `src/ref/kactl/import.test.ts`, describe
  `importKactl with the maintainer permission` (todos). As fixtures da T63
  (sem o quarto argumento) não mudam.
- **AC-4 — Dados do commit fixo (muda o AC-3 da T63).** 145 entradas
  `full` e 0 `link`; contagem CC0 116, Unlicense 2, MIT 1, BSL-1.0 2,
  GFDL-1.2 1, `maintainer-permission` 23; o `licenseField` dos 23 é `""`
  (20), `Unknown` (`geometry/PolygonUnion.h`, `strings/SuffixArray.h`) e
  `MIT` (`numerical/Simplex.h`). `code === ""` vale só para
  `various/KnuthDP.h`, `graph/MinCut.h` e `graph/MaximumIndependentSet.h`;
  só `contest/template.cpp` e `contest/hash.sh` não têm autor;
  `graph/MinCostMaxFlow.h` mantém `#include <bits/extc++.h>`
  (`keep-include`). `LINK_ONLY_BLURBS` é `{}`.
  Testes: `src/ref/kactl/data.test.ts` (todos; os casos mudados são
  `kactl data publishes code only under a redistributable licence or the
  maintainer permission`, `kactl data lists no link-only file and the 23
  permitted files with their licence field`, `kactl data counts licences
  as in ADR-T71-1`, `published code keeps no KACTL header, pragma or
  include` e `Simplex, MinCut, SuffixArray and the contest files are
  published with the maintainer permission`);
  `src/ref/kactl/blurbs.test.ts` `blurbs are empty for the pinned commit`.
- **AC-5 — Página com a permissão.** Na página de uma entrada
  `maintainer-permission`, os créditos (`aria-label="Créditos"`) mostram
  autor, data, fonte, status e "ver no GitHub" como hoje; no lugar de
  "Licença: <link>" vem `<p data-testid="kactl-permission">` com
  `permissionNotice(licenseField)`, e, quando há `source`,
  `<p data-testid="kactl-third-party">` com `THIRD_PARTY_NOTICE`. Não há
  link de licença, nem "texto da licença", nem "só link". Entradas das
  cinco licenças não mostram nenhum dos dois avisos. O código passa pelo
  mesmo `<Highlighted>` dos outros; sem código (MinCut) não há bloco nem
  copiar.
  Testes: `src/ui/KactlScreen.test.tsx`, describe
  `KactlScreen maintainer permission` (todos), e o caso mudado da T63
  `topic link opens the topic with its sections and compact rows`.
- **AC-6 — Página só link continua (muda o AC-9 da T63).** Sem entradas
  só link nos dados reais, a página só link é provada com dados de fixture
  (`vi.mock("../ref/kactl")`): blurb, motivo, sem código, "ver no GitHub" e
  o selo "só link" na linha, para `missing`, `unconfirmed` e `unknown`.
  Testes: `src/ui/KactlScreen.link.test.tsx` (todos, o caso da T63
  `link-only entry shows the blurb and why the code is not here` mudou
  para lá); em `KactlScreen.test.tsx` o mesmo nome agora prova que MinCut,
  Simplex e SuffixArray não são mais só link.
- **AC-7 — E2E (muda o AC-10 da T63).** `#kactl/numerical/simplex` abre o
  código com o aviso de permissão e o de terceiros, sem rolagem lateral;
  `#kactl/graph/mincut` abre sem "Código não publicado".
  Testes: `tests/e2e/kactl.spec.ts`
  `T71: a hash link opens an algorithm published with the maintainer
  permission` (substitui o caso só link da T63, que não tem mais dado real).

### Contrato para a implementação (passos 4–7)

`src/ref/kactl/model.ts`:

```ts
export type PermissionLicense = "maintainer-permission";
export type EntryLicense = FreeLicense | PermissionLicense;
export type LicenseClass =
  | { readonly kind: "full"; readonly license: FreeLicense; readonly notice: NoticeId | null }
  | { readonly kind: "full"; readonly license: PermissionLicense; readonly notice: null }
  | { readonly kind: "link"; readonly reason: LinkOnlyReason };
// KactlFull: license: EntryLicense; licenseField: string ("" sem o campo)
```

`src/ref/kactl/license.ts`:

```ts
/** The 23 link-only paths of a699a7a published with the maintainer's permission (ADR-T71-1). */
export const MAINTAINER_PERMITTED: readonly string[]; // os 23 caminhos, em ordem
export function classifyLicense(
  field: string | undefined,
  path: string,
  permitted: readonly string[] = [],
): LicenseClass;
export function permissionNotice(licenseField: string): string;
export const THIRD_PARTY_NOTICE: string;
```

`src/ref/kactl/import.ts`:

```ts
export function importKactl(
  files: readonly SourceFile[],
  commit: string,
  blurbs: Readonly<Record<string, string>>,
  permitted: readonly string[] = [],
): KactlData;
// entryOf recebe permitted; licenseField: campo === undefined ? "" : campo.trim()
```

- `src/ref/kactl/blurbs.ts`: `LINK_ONLY_BLURBS = {}` (os 23 saem).
- `scripts/kactl-import.mjs`: `const { MAINTAINER_PERMITTED } = await
  load("license");` e `importKactl(files, KACTL_COMMIT, LINK_ONLY_BLURBS,
  MAINTAINER_PERMITTED)`.
- `src/ref/kactl/data.json`: gerado por
  `npm run kactl:import -- /home/bender/repos/kactl` (clone em `a699a7a`),
  nunca à mão.
- `src/ui/KactlScreen.tsx`, em `Credits`: se
  `entry.license === "maintainer-permission"`, troca o parágrafo
  "Licença:" pelos dois parágrafos do AC-5; senão, como hoje.
  `LICENSE_INFO` continua `Record<FreeLicense, …>`.
- Cobertura: rode `npm run coverage` e suba limiares que subirem.

## Out of scope

- Importar um commit mais novo do KACTL.
- Liberar arquivos futuros sem licença.
- Confirmação por escrito do mantenedor.

## Files owned

- `src/ref/kactl/` (`license.ts`, `model.ts`, `import.ts`, `blurbs.ts`,
  `data.json` e os testes ligados: `license.test.ts`,
  `license.prop.test.ts`, `import.test.ts`, `data.test.ts`,
  `blurbs.test.ts`)
- `src/ui/KactlScreen.tsx` (aviso da nova classe), `src/ui/KactlScreen.test.tsx`,
  `src/ui/KactlScreen.link.test.tsx` (novo)
- `scripts/kactl-import.mjs` (passa `MAINTAINER_PERMITTED`)
- `tests/e2e/kactl.spec.ts` (o caso só link da T63)
- `vite.config.ts` (só limiares de cobertura, se subirem)
- `docs/decisions/ADR-T71-1 Arquivos do KACTL publicados com permissão do mantenedor.md`

## Subtasks (one commit each)

- [x] spec — `docs(T71): specify full KACTL code under maintainer permission`
- [x] tests (T63) — `test(T71): amend T63 KACTL expectations for maintainer permission`
- [x] tests — `test(T71): add failing tests for maintainer permission`
- [x] models — `feat(T71): add the maintainer-permission licence class`
- [x] behaviour — `feat(T71): publish all KACTL code`
- [x] quality — sem commit: nada mudou (ver Log)
- [x] docs — `docs(T71): record full KACTL code log`

## Log

- 2026-12-02 — Spec (fase 1 do batch, base `task/T70-syntax-highlight`).
  A branch ficou `task/T71-kactl-full-code`: renomear para o nome antigo
  da nota foi recusado no modo sem dono.
- 2026-12-02 — UNATTENDED CHOICE: a permissão entra como parâmetro com
  padrão `[]` em `classifyLicense` e `importKactl`, passada só pelo
  script, para não mudar as fixtures da T63 que usam `graph/MinCut.h` e
  `contest/template.cpp` (ADR-T71-1, item 3). Por isso
  `scripts/kactl-import.mjs` entrou em *Files owned*.
- 2026-12-02 — UNATTENDED CHOICE: "Source externo" = toda entrada
  `maintainer-permission` com `source`; o aviso diz "pode ser de
  terceiros" porque algumas fontes são do próprio KACTL
  (`predates tinyKACTL`, `folklore`).
- 2026-12-02 — BLOCKED (batch): passos 4 e 5 commitados (145 completos,
  0 só link; 5528 de 5529 testes passam). Falha só
  `KactlScreen topic > topic link opens the topic with its sections and
  compact rows`: espera `fullAt("graph","mincut").description` inteira na
  linha, mas a linha mostra `summary()`, cortado em `SUMMARY_LIMIT` (120),
  e a descrição do MinCut tem 163 caracteres (uma frase só), então a linha
  termina em "…". O teste está errado (ou `summary()` precisaria mudar,
  fora de *Files owned*). Correção recomendada: o teste comparar com
  `summary(...)` do MinCut, em commit `test(T71)` próprio. Depois falta
  `check`, `coverage`, o e2e e os passos 6 e 7. Os testes não foram
  alterados.
- 2026-12-02 — O bloqueio acima foi resolvido pelo commit
  `test(T71): compare the MinCut row with its summary`. Passo 6 sem
  commit: `npm run check` verde (5529 testes), `npm run coverage` sem
  `ERROR:`, `npm run test:e2e` 78 passados; lint e formato já estavam
  limpos e nenhum limiar de cobertura foi alterado (`test:fuzz` não
  rodado). Sem desvios do spec além das escolhas acima. Passo 7: status
  `review`.
- 2026-12-02 — UNATTENDED CHOICE: a página só link, sem dado real, passa a
  ser provada com fixture em `KactlScreen.link.test.tsx`, e o caso e2e só
  link vira o caso da permissão; por isso os dois arquivos entraram em
  *Files owned*. Os testes da T63 mudam em commit próprio, antes dos
  testes novos (decisão do dono 6), então o passo de testes tem dois
  commits.
