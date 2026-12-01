---
id: T63
title: Referência - KACTL
status: review
depends_on: []
branch: task/T63-reference-kactl
adrs: ["ADR-T63-1", "ADR-T46-1", "ADR-T47-1", "ADR-T34-1"]
tags: [task]
---

# T63 Referência - KACTL

## Goal

A Referência ganha o KACTL, com créditos e uma forma melhor de navegar
(por tópico etc.).

## Pedidos do dono (2026-11-28)

- Suporte ao KACTL na página, dando créditos.
- Navegação melhor, dividida por tópico e afins.

## Fatos (2026-11-28, levantamento parcial)

- Repositório: `github.com/kth-competitive-programming/kactl`. Não foi
  achada licença para o repositório inteiro. O README diz que a situação é
  "a bit unclear": muitos arquivos são marcados (tenta-se CC0), mas muitos
  não. Só dois arquivos foram abertos (`UnionFind.h`, `Dinic.h`), ambos
  CC0; não se sabe que outras licenças existem.
- O README sugere que muitas vezes não é preciso permissão porque o código
  não é distribuído. O popis publica no GitHub Pages, então isso não se
  aplica, e crédito não substitui licença.
- Tópicos em `content/`: contest, math, data-structures, numerical,
  number-theory, combinatorial, graph, geometry, strings, various,
  appendix. A ordem vem de `content/kactl.tex` e de um `chapter.tex` por
  pasta.
- Cabeçalho dos arquivos: Author, Date, License, Source, Description e, às
  vezes, Time e Status.
- A mineração de trechos já exclui código com origem no KACTL
  (ADR-T34-1).

## Levantamento de licenças (2026-11-28, commit `a699a7a`)

145 arquivos de código em `content/`, lendo só o primeiro campo
`License:` de cada cabeçalho:

| Campo | Arquivos |
|-------|----------|
| CC0 | 116 |
| Unlicense | 2 |
| MIT | 2 |
| Boost Software License | 2 |
| GNU Free Documentation License 1.2 | 1 |
| sem o campo | 20 |
| Unknown | 2 |

## Decisões do dono (2026-11-28)

- **Licença:** os 123 arquivos com licença que permite redistribuir (CC0,
  Unlicense, MIT, Boost, GFDL 1.2) entram completos, com autor, fonte,
  licença, link para o original e os textos que cada licença exige. Os 22
  sem o campo ou `Unknown` aparecem na mesma navegação só com nome,
  descrição escrita por nós e link. Um teste impede publicar código sem
  licença liberada. Um deles pode ser liberado depois, com permissão ou
  origem verificada.
- As condições da GFDL 1.2 são conferidas no passo de spec. A política
  vira ADR nesse passo. Isto é um critério de cautela, não um parecer
  jurídico.
- **Navegação:** área própria "KACTL" na pasta Referência, ao lado de C++
  e Python. Entra pelos tópicos, com a contagem de algoritmos; o tópico
  mostra uma lista compacta (nome, descrição curta, complexidade quando
  houver); cada algoritmo abre numa página própria com descrição, código,
  copiar e créditos. A busca com `/` cobre todos os tópicos e cada
  algoritmo tem link direto. Não se mistura com os verbetes de C++.
- **Atualização:** versão fixa. Um script importa de um commit
  específico e o resultado é commitado no popis; a página mostra a versão
  de origem. Atualizar é rodar o script e revisar o diff, inclusive
  mudanças de licença; arquivo novo sem licença liberada entra só como
  link. O build não depende do GitHub.

## Spec

Escrito em 2026-11-30 (fase 1 de uma execução dividida). A fase 2
implementa contra estes testes, sem mudar nenhum teste e sem editar este
spec para caber no código. Política de licença e versão fixa:
[[ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo]].

Fonte: o clone local `/home/bender/repos/kactl`, no commit
`a699a7a26a2e61d0fdac07fc3f062c7661420009`, só leitura. O código dele
nunca é executado.

### Critérios

- **AC-1 — Licença por arquivo.** `classifyLicense` segue a tabela do
  ADR-T63-1 para todo valor do campo: os cinco aceitos, `MIT` com e sem
  aviso conferido, `Unknown`, ausente, vazio, espaços nas pontas,
  maiúsculas trocadas, variações (`MIT License`, `Boost`, GFDL 1.3) e
  nomes de propriedades de `Object` (`constructor`, `toString`,
  `__proto__`). Para qualquer string, o resultado é completo só para os
  valores aceitos.
  Testes: `src/ref/kactl/license.test.ts` (todos),
  `src/ref/kactl/license.prop.test.ts` (todos).
- **AC-2 — Textos de licença conferidos.** Os três textos de
  `src/ref/kactl/licenses/` têm os SHA-256 do ADR, e `NOTICE_TEXTS` os
  entrega sem alteração.
  Testes: `src/ref/kactl/notices.test.ts` (todos).
- **AC-3 — Nenhum código sem licença liberada.** Nos dados gerados, toda
  entrada com código é `full`, sua licença sai de
  `classifyLicense(licenseField, path)`, e toda entrada `link` tem só as
  chaves `kind, id, name, path, topic, url, reason, blurb` (sem código,
  sem descrição do KACTL, sem autor). Os 23 arquivos só link são
  exatamente os listados no teste; as contagens são CC0 116, Unlicense 2,
  MIT 1, BSL-1.0 2, GFDL-1.2 1, `missing` 20, `unknown` 2,
  `unconfirmed` 1. Toda entrada `full` tem `code` não vazio, exceto
  `various/KnuthDP.h` (CC0): no commit fixo o arquivo é só o comentário
  de cabeçalho, então `cleanCode` dá `code === ""`; ela continua `full`
  (descrição e créditos publicados) e as contagens acima não mudam
  (decisão do dono, 2026-12-01).
  Testes: `src/ref/kactl/data.test.ts` (todos; em
  `kactl data publishes code only under a redistributable licence`,
  `code === ""` vale só para `various/KnuthDP.h`), `LINK_ONLY_BLURBS` em
  `src/ref/kactl/blurbs.test.ts`.
- **AC-4 — Cabeçalho e código como no KACTL.** `parseHeader` lê os campos
  com as regras do `preprocessor.py` do KACTL (`/** */` em `.h`, `.cpp` e
  `.java`; linhas `#` em `.py` e `.sh`). `cleanCode` aplica as regras de
  linha (`exclude-line`, `include-line`, `///`, `#pragma once`,
  `#include` com `keep-include`) e tira os comentários `/** */`.
  Testes: `src/ref/kactl/header.test.ts` (todos).
- **AC-5 — LaTeX vira texto.** `latexToText` aplica as regras R0–R9
  abaixo; o que não está nelas fica como escrito.
  Testes: `src/ref/kactl/latex.test.ts` (todos).
- **AC-6 — Tópicos, seções e ids.** `parseBook` e `parseChapter` leem a
  ordem de `kactl.tex` e de cada `chapter.tex` (linhas `%` ignoradas);
  `importKactl` monta tópicos e seções com "Outros" no fim, ids únicos e
  saída idêntica ao rodar duas vezes, e falha com blurb faltando, blurb
  sobrando ou id repetido.
  Testes: `src/ref/kactl/chapter.test.ts` (todos),
  `src/ref/kactl/import.test.ts` (todos), e em `data.test.ts`
  `kactl data keeps the topic order of kactl.tex`,
  `kactl data places sections in chapter order with Outros last`.
- **AC-7 — Hash, busca e resumo.** `parseKactlHash`, `kactlHref`,
  `resolveView`, `allRows`, `summary` e `searchKactl` seguem as regras
  abaixo.
  Testes: `src/ref/kactl/link.test.ts` (todos),
  `src/ref/kactl/query.test.ts` (todos).
- **AC-8 — Importador.** `npm run kactl:import -- <clone>` lê o clone,
  confere o commit, grava `src/ref/kactl/data.json` formatado pelo
  Prettier e imprime o resumo; rodar duas vezes não muda o arquivo.
  Os testes não dependem do clone, então o script em si é provado assim:
  `import.test.ts` `importKactl returns the same data for the same
  files` (a parte pura), `data.test.ts` (o resultado gravado) e, no
  *Log* da fase 2, a saída do script e um `git status` limpo depois de
  rodá-lo de novo sobre o `data.json` commitado. Lint e formato do
  script entram no `npm run check`.
- **AC-9 — Área KACTL na Referência.** Item "KACTL" depois de Python, na
  tela de toque também; `#kactl…` abre o item. A tela tem tópicos com
  contagem, tópico com seções e linhas compactas, página do algoritmo
  com descrição, código, copiar e créditos, página só link com o motivo,
  texto da licença quando exigido, busca com `/` em todos os tópicos,
  caminho de volta e `h1` "KACTL" em todas as vistas. Uma entrada `full`
  com `code === ""` (só `various/KnuthDP.h`) mostra descrição,
  complexidade e créditos, mas **não** renderiza
  `pre data-testid="kactl-code"` nem o botão `copiar`.
  Testes: `src/ui/KactlScreen.test.tsx` (todos, incluindo
  `entry page without code shows description and credits but no code or copy`),
  `src/ui/shell/sections.test.ts` (as três asserções com KACTL),
  `src/ui/coherence.test.tsx` `every tree item renders a unique h1
  matching its label` (sem mudança; passa a cobrir o item novo).
- **AC-10 — App de verdade.** No navegador, desktop e celular: árvore →
  tópico → algoritmo, link só link por hash, busca com `/`, texto da
  GFDL, sem rolagem horizontal.
  Testes: `tests/e2e/kactl.spec.ts` (todos),
  `tests/e2e/coherence.spec.ts` `every screen keeps panel order and
  unique h1` (sem mudança).

### Arquivos e assinaturas

Tudo em `src/ref/kactl/` é TypeScript puro (sem DOM). Nomes exatos:

`model.ts`

```ts
export type FreeLicense = "CC0" | "Unlicense" | "MIT" | "BSL-1.0" | "GFDL-1.2";
export type NoticeId = "BSL-1.0" | "GFDL-1.2" | "MIT-delaunay-triangulation";
export type LinkOnlyReason = "missing" | "unknown" | "unrecognised" | "unconfirmed";
export type LicenseClass =
  | { readonly kind: "full"; readonly license: FreeLicense; readonly notice: NoticeId | null }
  | { readonly kind: "link"; readonly reason: LinkOnlyReason };
/** A file of the clone, path relative to `content/` with "/" separators. */
export type SourceFile = { readonly path: string; readonly content: string };
type EntryBase = {
  readonly id: string; // entryId(name), unique within the topic
  readonly name: string; // entryName(file name)
  readonly path: string; // "graph/Dinic.h"
  readonly topic: string; // folder, "graph"
  readonly url: string; // fileUrl(commit, path)
};
export type KactlFull = EntryBase & {
  readonly kind: "full";
  readonly license: FreeLicense;
  readonly licenseField: string; // the License value, trimmed
  readonly notice: NoticeId | null;
  readonly author?: string;
  readonly date?: string;
  readonly source?: string;
  readonly description?: string; // latexToText(Description)
  readonly usage?: string; // raw, trimmed
  readonly time?: string; // latexToText(Time)
  readonly memory?: string; // latexToText(Memory)
  readonly status?: string;
  readonly includes: readonly string[];
  readonly code: string;
};
export type KactlLink = EntryBase & {
  readonly kind: "link";
  readonly reason: LinkOnlyReason;
  readonly blurb: string;
};
export type KactlEntry = KactlFull | KactlLink;
export type KactlSection = { readonly title: string; readonly entries: readonly KactlEntry[] };
export type KactlTopic = {
  readonly id: string;
  readonly title: string;
  readonly sections: readonly KactlSection[];
};
export type KactlData = { readonly commit: string; readonly topics: readonly KactlTopic[] };
export type KactlView =
  | { readonly kind: "home" }
  | { readonly kind: "topic"; readonly topic: string }
  | { readonly kind: "entry"; readonly topic: string; readonly id: string };
/** An entry with the titles it is listed under. */
export type KactlRow = {
  readonly entry: KactlEntry;
  readonly topicTitle: string;
  readonly sectionTitle: string;
};
```

`source.ts`

```ts
export const KACTL_COMMIT = "a699a7a26a2e61d0fdac07fc3f062c7661420009";
export const KACTL_REPO = "https://github.com/kth-competitive-programming/kactl";
/** `${KACTL_REPO}/blob/${commit}/content/${path}` */
export function fileUrl(commit: string, path: string): string;
/** `${KACTL_REPO}/tree/${commit}` */
export function treeUrl(commit: string): string;
```

`license.ts`

```ts
/** Exact field value → licence (ADR-T63-1). */
export const LICENSE_FIELDS: Readonly<Record<string, FreeLicense>>;
// { CC0: "CC0", Unlicense: "Unlicense", MIT: "MIT",
//   "Boost Software License": "BSL-1.0",
//   "GNU Free Documentation License 1.2": "GFDL-1.2" }
/** MIT files whose original notice was verified. */
export const MIT_NOTICES: Readonly<Record<string, NoticeId>>;
// { "geometry/FastDelaunay.h": "MIT-delaunay-triangulation" }
export function classifyLicense(field: string | undefined, path: string): LicenseClass;
export const LICENSE_INFO: Readonly<Record<FreeLicense, { readonly label: string; readonly url: string }>>;
export const LINK_ONLY_REASON: Readonly<Record<LinkOnlyReason, string>>;
```

- `classifyLicense`: `undefined` → `link/missing`; `f = field.trim()`;
  `f === "Unknown"` → `link/unknown`; `f` é chave **própria** de
  `LICENSE_FIELDS` (`Object.hasOwn`, nunca `in` nem `obj[f]` sozinho) →
  licença `L`; `L === "MIT"`: `Object.hasOwn(MIT_NOTICES, path)` →
  `full/MIT/MIT_NOTICES[path]`, senão `link/unconfirmed`; `BSL-1.0` →
  notice `"BSL-1.0"`; `GFDL-1.2` → notice `"GFDL-1.2"`; `CC0` e
  `Unlicense` → notice `null`; qualquer outro → `link/unrecognised`.
- `LICENSE_INFO`:
  `CC0` → `{ label: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" }`;
  `Unlicense` → `{ label: "Unlicense", url: "https://unlicense.org/" }`;
  `MIT` → `{ label: "MIT", url: "https://opensource.org/license/mit" }`;
  `BSL-1.0` → `{ label: "Boost Software License 1.0", url: "https://www.boost.org/LICENSE_1_0.txt" }`;
  `GFDL-1.2` → `{ label: "GNU Free Documentation License 1.2", url: "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html" }`.
- `LINK_ONLY_REASON`: `missing` → `"o arquivo não declara licença"`;
  `unknown` → `"a licença do arquivo é desconhecida"`; `unrecognised` →
  `"a licença declarada não foi reconhecida"`; `unconfirmed` → `"o aviso
  que a licença exige não pôde ser conferido"`.

`notices.ts`

```ts
import bsl from "./licenses/BSL-1.0.txt?raw";
import gfdl from "./licenses/GFDL-1.2.txt?raw";
import mitDelaunay from "./licenses/MIT-delaunay-triangulation.txt?raw";
export const NOTICE_TEXTS: Readonly<Record<NoticeId, string>>;
```

Os `.txt` foram gravados no passo de spec e **não mudam** (hashes no
ADR e em `notices.test.ts`).

`latex.ts` — `export function latexToText(source: string): string`.
Regras, nesta ordem (os testes fixam cada uma):

- **R0** Toda quebra de linha (`\r?\n`) vira um espaço.
- **R1** `\\` vira `\n` (antes de R2, para `\\ ` não virar `\ `).
- **R2** Somem: `\begin{minipage}` com um `{…}` opcional logo depois,
  `\end{minipage}`, `\includegraphics` com `[…]` opcional e `{…}`,
  `\vspace{…}`, `\hspace{…}`, `\displaystyle`, `\nolimits`, `\left`,
  `\right`, `\!`. Os nomes casam inteiros (`\left` não casa
  `\leftarrow`). Viram um espaço: `\,`, `\;`, `\ ` (barra e espaço).
- **R3** Desembrulham (fica só o conteúdo, sem chaves aninhadas):
  `\texttt`, `\textbf`, `\textit`, `\emph`, `\text`, `\mathrm`,
  `\mathbf`, `\mathit`, `\operatorname`.
- **R4** `\frac{a}{b}` → `a/b`, com `(a)` ou `(b)` quando tem mais de um
  caractere; `\sqrt{x}` → `√x` ou `√(x)`; `\binom{a}{b}` → `C(a, b)`.
- **R5** `\nome` (só letras, o nome inteiro) pela tabela: `le leq` ≤,
  `ge geq` ≥, `ne neq` ≠, `cdot` ·, `times` ×, `oplus` ⊕, `sum` Σ,
  `prod` Π, `dots ldots cdots` …, `infty` ∞, `in` ∈, `pm` ±,
  `to rightarrow` →, `leftarrow` ←, `Rightarrow` ⇒, `approx` ≈,
  `equiv` ≡, `lfloor` ⌊, `rfloor` ⌋, `lceil` ⌈, `rceil` ⌉, `alpha` α,
  `beta` β, `gamma` γ, `delta` δ, `epsilon varepsilon` ε, `lambda` λ,
  `mu` μ, `pi` π, `phi varphi` φ, `sigma` σ, `theta` θ, `omega` ω,
  `Delta` Δ, `Theta` Θ, `Omega` Ω, e viram o próprio nome: `log ln sin
  cos tan min max gcd`; `bmod mod` → `mod`. Nome fora da tabela fica
  como escrito.
- **R6** Somem os delimitadores de matemática: `$` sem barra antes,
  `\(`, `\)`, `\[`, `\]`.
- **R7** Escapes: `\{` `{`, `\}` `}`, `\#` `#`, `\%` `%`, `\_` `_`,
  `\&` `&`, `\$` `$`.
- **R8** `^{x}` e `_{x}` (sem chaves dentro): `^x`/`_x` quando `x` tem
  um caractere, senão `^(x)`/`_(x)`.
- **R9** Cada linha: espaços e tabs seguidos viram um espaço, pontas
  aparadas; linhas vazias saem; linhas unidas com `\n`.

`header.ts`

```ts
/** The header fields, by name ("License", "Description", …), values trimmed. */
export function parseHeader(content: string, ext: string): Readonly<Record<string, string>>;
export function cleanCode(
  content: string,
  ext: string,
): { readonly code: string; readonly includes: readonly string[] };
```

- `parseHeader` com `ext` `h`, `cpp`, `java`: o primeiro bloco `/**` …
  `*/`; sem bloco → `{}`. Cada linha do bloco, aparada: começando com
  `*`, tira o `*` e apara de novo, e só então pode abrir campo. Abre
  campo quando há `:` em `ind`, o trecho antes não tem espaço e começa
  com letra maiúscula A–Z: o campo anterior é guardado e o valor novo é
  o resto depois do `:`, aparado. Qualquer outra linha (inclusive sem
  `*`) é somada ao valor atual com `\n` antes; antes do primeiro campo,
  é ignorada. Valores finais aparados. Campo repetido: vale o último
  (como no KACTL); `License` lida pelo importador é a deste mapa.
- `parseHeader` com `ext` `py` ou `sh`: as linhas antes da primeira
  linha que não é vazia nem começa com `#`. Cada linha com `#` perde o
  `#` e é aparada; vale a mesma regra de campo (sem exigir `*`).
  Outra extensão → `{}`.
- `cleanCode` com `h`, `cpp`, `java`, linha a linha: com `exclude-line`
  sai; com `include-line` perde a primeira ocorrência de `"// "`; marca
  `had = linha contém "///"`; corta do primeiro `///` em diante e apara
  à direita; `#pragma once` sai; `had` e vazia sai; linha que, aparada,
  começa com `#include` e cuja linha **original** (antes do corte do
  `///`) não contém `keep-include` sai e entra em
  `includes` (o resto depois de `#include`, aparado, sem `"…"` ou `<…>`
  em volta). Depois, cada bloco `/**` … `*/` sai junto com os espaços,
  tabs e quebras de linha logo antes dele (como o `rstrip` do KACTL;
  regex `/\s*\/\*\*[\s\S]*?\*\//g`), e o resultado é aparado nas pontas.
  É assim que `#include <bits/extc++.h> /** keep-include */` fica
  `#include <bits/extc++.h>`.
- `cleanCode` com `py` ou `sh`: `code` é o conteúdo aparado, `includes`
  vazio.

`chapter.ts`

```ts
/** Folders of `\kactlchapter{…}` lines of kactl.tex, in order. */
export function parseBook(tex: string): readonly string[];
export function parseChapter(tex: string): {
  readonly title: string | null;
  readonly sections: readonly { readonly title: string; readonly files: readonly string[] }[];
};
```

- Linhas aparadas que começam com `%` são ignoradas nos dois.
- `parseChapter`: `title` é o primeiro `\chapter{X}`; cada `\section{X}`
  abre seção; `\kactlimport{F}` ou `\kactlimport[…]{F}` põe `F` na seção
  atual; antes da primeira `\section` a seção tem título `""`. Seções
  sem arquivo saem. Subseções e o resto são ignorados.

`import.ts`

```ts
export const CODE_EXTENSIONS: readonly string[]; // ["h", "cpp", "py", "sh", "java"]
export const OTHER_SECTION = "Outros";
export const TOPIC_TITLES: Readonly<Record<string, string>>;
export function isCodeFile(path: string): boolean;
export function entryName(fileName: string): string;
export function entryId(name: string): string;
export function importKactl(
  files: readonly SourceFile[],
  commit: string,
  blurbs: Readonly<Record<string, string>>,
): KactlData;
```

- `isCodeFile`: o nome (último segmento) não começa com `.` e a extensão
  (depois do último `.`) está em `CODE_EXTENSIONS`.
- `entryName`: `X.h` → `X`; outras extensões ficam (`template.cpp`).
- `entryId`: minúsculas, `.` → `-`; precisa casar `^[a-z0-9-]+$`, senão
  lança erro.
- `TOPIC_TITLES`: `contest` "Prova", `math` "Matemática",
  `data-structures` "Estruturas de dados", `numerical` "Numérico",
  `number-theory` "Teoria dos números", `combinatorial` "Combinatória",
  `graph` "Grafos", `geometry` "Geometria", `strings` "Strings",
  `various` "Diversos", `appendix` "Apêndice", `tex` "Ferramentas".
  Pasta fora da tabela: o título é o nome da pasta.
- `importKactl`:
  1. Sem `kactl.tex` → erro `missing kactl.tex`.
  2. Pastas: o primeiro segmento de cada arquivo de código. Ordem: as de
     `parseBook` que têm código, depois as outras em ordem crescente
     (comparação simples de strings). Pasta sem código não vira tópico.
  3. Seções de `<pasta>/chapter.tex` (se existir), na ordem, só com os
     arquivos de código que existem e ainda não foram colocados (vale a
     primeira importação); seções vazias saem. Os que sobram, por
     caminho crescente, formam a seção `OTHER_SECTION` no fim.
  4. Entrada: `header = parseHeader(conteúdo, ext)`;
     `classifyLicense(header.License, path)` (só chave própria). `full`:
     chaves nesta ordem — `kind, id, name, path, topic, url, license,
     licenseField, notice, author, date, source, description, usage,
     time, memory, status, includes, code` — com `author` … `status`
     omitidas quando o campo falta ou fica vazio depois de convertido.
     `link`: `kind, id, name, path, topic, url, reason, blurb`, com
     `blurb = blurbs[path]`; sem blurb → erro `missing blurb for <path>`.
  5. Id repetido no tópico → erro `duplicate id <topic>/<id>`. Blurb
     que não foi usado por uma entrada `link` → erro
     `unused blurb for <path>`.
  6. Devolve `{ commit, topics }`. Mesma entrada → mesma saída, e a
     ordem de `files` não importa.

`blurbs.ts` — `export const LINK_ONLY_BLURBS: Readonly<Record<string, string>>`,
caminho → uma frase em português escrita por nós (termina em `.`, até
160 caracteres), para cada um dos 23 arquivos só link. Diz o que o
algoritmo faz, sem copiar a descrição do KACTL.

`link.ts`

```ts
/** "#kactl", "#kactl/graph", "#kactl/graph/dinic" (with or without "#"); null otherwise. */
export function parseKactlHash(hash: string): KactlView | null;
/** "#kactl", "#kactl/<topic>", "#kactl/<topic>/<id>". */
export function kactlHref(view: KactlView): string;
```

- `parseKactlHash` casa `^#?kactl(?:/([a-z0-9-]+)(?:/([a-z0-9-]+))?)?$`
  e só olha a sintaxe.

`query.ts`

```ts
export function allRows(data: KactlData): readonly KactlRow[]; // topic, section, entry order
export function countOf(topic: KactlTopic): number;
export function summary(entry: KactlEntry): string;
/** Unknown topic → home; known topic with an unknown id → that topic. */
export function resolveView(data: KactlData, view: KactlView | null): KactlView;
export function findEntry(data: KactlData, topic: string, id: string): KactlEntry | null;
export function searchKactl(rows: readonly KactlRow[], query: string): readonly KactlRow[];
```

- `summary`: `link` → o `blurb`. `full` → a descrição (ou `""`) até o
  primeiro `". "`, com o ponto; mais de 120 caracteres → os 119
  primeiros e `…`.
- `searchKactl`: `normalize` de `src/ref/search.ts`; consulta vazia →
  todas as linhas. Nota (menor é melhor): 0 o nome começa com a
  consulta; 1 o nome contém; 2 a descrição (`full`) ou o blurb (`link`)
  contém; 3 o título do tópico ou da seção contém; 4 todos os termos
  aparecem em algum desses textos; senão fica fora. Empate mantém a
  ordem de entrada.

`index.ts`

```ts
import data from "./data.json";
export const KACTL_DATA = data as unknown as KactlData;
```

`data.json` — gerado pelo script, nunca editado à mão.

`scripts/kactl-import.mjs` e `package.json`
(`"kactl:import": "node scripts/kactl-import.mjs"`):

1. `dir` = primeiro argumento; sem ele, ou sem `<dir>/content`, sai com
   código 1 e uma mensagem.
2. Lê `<dir>/.git/HEAD` (aparado); diferente de `KACTL_COMMIT` → sai
   com código 1 dizendo os dois valores.
3. Percorre `<dir>/content` e lê como texto (utf8) `kactl.tex`, todo
   `chapter.tex` e todo arquivo em que `isCodeFile` é verdadeiro;
   caminhos relativos a `content/` com `/`, em ordem crescente.
4. Carrega `src/ref/kactl/*.ts` com `runnerImport` do Vite (como
   `scripts/library-mine.mjs`), chama
   `importKactl(files, KACTL_COMMIT, LINK_ONLY_BLURBS)`.
5. Grava `src/ref/kactl/data.json` com
   `prettier.format(JSON.stringify(data), { ...(await prettier.resolveConfig(out)), parser: "json" })`.
6. Imprime: total, contagem por licença, por motivo, e a lista dos só
   link. Nunca executa nada do clone.

`src/ui/KactlScreen.tsx` — `export function KactlScreen(): ReactNode`,
sem props, usando `KACTL_DATA`. Estrutura (os testes usam papéis e
nomes acessíveis):

- Raiz `<div className="screen ref kactl" data-testid="kactl-screen">`.
- `PanelTitle` com `title="KACTL"` e o texto
  ``KTH Algorithm Competition Template Library, versão ${commit.slice(0, 7)}.``
- Barra `data-panel="options"`: `input type="search"` com
  `aria-label="Buscar no KACTL"` e `placeholder="/ para buscar"`;
  `<span data-testid="kactl-count">` com `N algoritmos` (`1 algoritmo`
  no singular) — total sem busca, número de resultados com busca; link
  `repositório` para `treeUrl(commit)` (`target="_blank"`,
  `rel="noreferrer"`).
- Área `data-panel="area"`:
  - `nav aria-label="Caminho"` fora da home: link `KACTL` (`#kactl`), o
    link do tópico (`#kactl/<topic>`) e, na página do algoritmo, o nome
    sem link.
  - Home: `ul aria-label="Tópicos"`, um `li` por tópico com link de nome
    igual ao título (`href` `#kactl/<topic>`) e `N algoritmos`.
  - Tópico: `h2` com o título; uma `section` por seção com `h3` quando o
    título não é vazio; `ul` de linhas.
  - Linha (tópico e busca): `li` com link do nome (`href`
    `#kactl/<topic>/<id>`), `summary(entry)`, a complexidade `time`
    quando existe e o selo `só link` nas entradas `link`. Na busca, a
    linha mostra também o título do tópico.
  - Algoritmo `full`: `article` com nome acessível igual ao `name`
    (`h2`), `p data-testid="kactl-description"` (se houver),
    `pre data-testid="kactl-usage"` (se houver),
    `p data-testid="kactl-time"` com `complexidade: …` (se houver),
    `depende de: A, B` quando `includes` não é vazio, botão `copiar`
    (vira `copiado`; sem `navigator.clipboard` não faz nada),
    `pre data-testid="kactl-code"` com o código (o botão e o `pre` só
    existem quando `entry.code !== ""`; com código vazio nenhum dos dois
    é renderizado, nem vazio), e
    `footer aria-label="Créditos"` com `Autor: …`, `Data: …`,
    `Fonte: …` (link quando começa com `http`), `Status: …` (cada um só
    se existir), `Licença:` e um link com `LICENSE_INFO[license].label`
    para a `url`, e o link `ver no GitHub` para `entry.url`. Com
    `notice`, um `details` com `summary` `texto da licença` e
    `pre data-testid="kactl-notice"` com `NOTICE_TEXTS[notice]`.
  - Algoritmo `link`: `article` com o nome (`h2`),
    `p data-testid="kactl-blurb"`,
    `p data-testid="kactl-link-only"` com
    ``Código não publicado aqui: ${LINK_ONLY_REASON[reason]}.`` e o link
    `ver no GitHub`. Sem código e sem `copiar`.
  - Busca com texto: `ul aria-label="Resultados"` com as linhas, ou
    `Nenhum algoritmo encontrado.`
- Navegação: clicar num link interno faz `preventDefault`,
  `history.pushState(null, "", href)`, troca a vista e limpa a busca. Um
  `hashchange` relê `location.hash` com
  `resolveView(KACTL_DATA, parseKactlHash(hash))`. Montar lê o hash
  atual do mesmo jeito.
- `/` foca a busca (sem Ctrl/Meta/Alt e fora de campos, como na
  `RefScreen`); `Escape` na busca limpa.
- CSS novo em `src/ui/app.css`, só com `var(--token)`.

`src/ui/shell/sections.ts`: `ItemId` ganha `"ref-kactl"`; a pasta
Referência fica `["ref-cpp", "C++"], ["ref-py", "Python"],
["ref-kactl", "KACTL"]`.

`src/ui/App.tsx`: `hashItem()` devolve `"ref-kactl"` quando
`parseKactlHash(window.location.hash) !== null` (antes de olhar o hash
de C++/Python), e o `switch` da tela ganha
`case "ref-kactl": return <KactlScreen />;`.

### Arquivos

Criados:

- `src/ref/kactl/model.ts`, `source.ts`, `license.ts`, `notices.ts`,
  `latex.ts`, `header.ts`, `chapter.ts`, `import.ts`, `blurbs.ts`,
  `link.ts`, `query.ts`, `index.ts`, `data.json`.
- `src/ref/kactl/licenses/BSL-1.0.txt`, `GFDL-1.2.txt`,
  `MIT-delaunay-triangulation.txt` (passo de spec).
- Testes: `src/ref/kactl/license.test.ts`, `license.prop.test.ts`,
  `notices.test.ts`, `latex.test.ts`, `header.test.ts`,
  `chapter.test.ts`, `import.test.ts`, `blurbs.test.ts`, `link.test.ts`,
  `query.test.ts`, `data.test.ts`, `src/ui/KactlScreen.test.tsx`,
  `tests/e2e/kactl.spec.ts`.
- `src/ui/KactlScreen.tsx`, `scripts/kactl-import.mjs`.
- `docs/decisions/ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo.md`.

Alterados: `src/ui/App.tsx`, `src/ui/app.css`,
`src/ui/shell/sections.ts`, `src/ui/shell/sections.test.ts` (a árvore
nova), `package.json` (só o script `kactl:import`), `vite.config.ts`
(só um limiar de cobertura para `src/ref/kactl/` se a pasta tiver
limiares próprios; nunca baixar).

### Escolhas sem o dono

- UNATTENDED CHOICE: os títulos dos tópicos são traduzidos
  (`TOPIC_TITLES`), por serem navegação; os títulos das seções e as
  descrições ficam em inglês, como conteúdo do KACTL.
- UNATTENDED CHOICE: `tex/preprocessor.py` entra (está entre os 145)
  no tópico "Ferramentas", seção "Outros".
- UNATTENDED CHOICE: arquivos não importados (ou comentados) no
  `chapter.tex` entram na seção "Outros" do tópico, em vez de sumir.
- UNATTENDED CHOICE: `numerical/Simplex.h` vira só link (aviso MIT não
  conferido para o arquivo), como manda a política do plano.
- UNATTENDED CHOICE: o ADR fica `proposed`; o dono o aceita ao revisar a
  tabela de licenças.

## Out of scope

- Verbetes próprios de C++ e Python
  ([[T62 Referência - ampliação de C++ e Python]]).

## Subtasks

- [x] Spec, ADR-T63-1 e textos de licença conferidos (fase 1).
- [x] Testes vermelhos de AC-1 a AC-10 (fase 1).
- [x] Modelos: tipos e assinaturas de `src/ref/kactl/`, item
      `ref-kactl`, `KactlScreen` vazio (fase 2).
- [x] Comportamento: lógica pura, `blurbs.ts`, script, `data.json`
      gerado pelo script, tela e CSS (fase 2).
- [x] Qualidade: `npm run check`, `npm run coverage`,
      `npm run test:fuzz`, `npm run test:e2e` (fase 2; a única falha do
      fuzz é de outro módulo, ver *Log*).
- [x] Docs: *Log* e status `review` (fase 2).

## Log

- 2026-11-28: criada no grill da T59.
- 2026-11-30: spec (fase 1, execução sem dono). Clone conferido em
  `a699a7a`. Licenças conferidas na rede: Boost (boost.org), GFDL 1.2
  (gnu.org), MIT de `FastDelaunay.h` (`Bathlamos/delaunay-triangulation`,
  `MIT-LICENSE`). Rebaixado a só link: `numerical/Simplex.h` — o
  `LICENSE` MIT de `jaehyunp/stanfordacm` só foi lido renderizado, o
  arquivo do Simplex não abriu (HTTP 503) e o caderno junta vários
  autores. Os outros 22 só link são os sem o campo (20) e `Unknown` (2).
- 2026-11-30: testes vermelhos (fase 1). Os 13 arquivos novos falham por
  módulo ausente (`./license`, `./import`, `../ref/kactl`…) e
  `sections.test.ts` falha nas três asserções da árvore sem o item
  KACTL. `sections.test.ts` mudou de propósito: a árvore esperada ganha
  `ref-kactl` e o título do teste da pasta Referência cita o KACTL; nada
  foi afrouxado. Os testes de dados (`data.test.ts`) dependem do
  `data.json` gerado pelo script no passo de comportamento; os valores
  esperados foram conferidos lendo o clone (seções de cada
  `chapter.tex`, campos `License:`, includes com `keep-include`).
- 2026-11-30 — BLOCKED (batch): o teste `data.test.ts`
  `kactl data publishes code only under a redistributable licence`
  contradiz o spec. A linha 198 exige `code.length > 0` em toda entrada
  `full`, mas `various/KnuthDP.h` (CC0) no commit fixo é só o comentário
  de cabeçalho, e pelas regras de `cleanCode` (AC-4) o código dele é `""`.
  É a única entrada com código vazio no `data.json`. Manter o cabeçalho
  como código quebraria `published code keeps no KACTL header, pragma or
  include`; torná-lo só link quebraria as contagens da AC-3; inventar um
  texto de código não é opção. Nenhum teste e nenhum trecho do spec foi
  alterado.
  **Correção recomendada (dono):** manter `KnuthDP.h` como `full` (CC0),
  com código vazio. No spec, dizer na AC-3 que uma entrada `full` pode ter
  código vazio quando o arquivo é só o cabeçalho (hoje só esse), e na
  AC-9 que a página então omite o bloco de código e o botão `copiar`. Num
  commit `test(T63)` próprio, trocar a linha 198 por
  `expect(e.code === "", e.path).toBe(e.path === "various/KnuthDP.h");`,
  de preferência com um teste de componente para a página sem código.
- 2026-11-30: estado da fase 2. O passo 4 (modelos) está commitado. O
  comportamento está pronto, mas fora do histórico, em
  `git stash` com a mensagem `batch-T63-2026-11-30` (inclui o novo
  `scripts/kactl-import.mjs`): lógica pura, blurbs, `data.json` gerado,
  tela, CSS e `App.tsx`. Para retomar: `git stash pop` nesta branch (a
  tela ainda mostra bloco vazio e `copiar` no `KnuthDP`; ajustar conforme
  a decisão acima). Com o stash aplicado: `vitest run` 5006 de 5007
  (só falha o teste acima), `npm run test:e2e` 75 de 75, `tsc`, ESLint e
  Prettier limpos. `npm run kactl:import` publicou 122 arquivos e deixou
  23 só link (os da AC-3); rodado de novo, não mudou o `data.json`.
  Não rodados: `build`, `coverage` e `test:fuzz`.
  UNATTENDED CHOICE: fora do spec, ao navegar por um link interno com o
  topo da tela já rolado para fora, a tela volta ao topo
  (`scrollIntoView`), para a página seguinte não abrir pela metade; esse
  ramo não tem teste e deve ser conferido na `coverage`.
- 2026-12-01: bloqueio resolvido pelo dono: `various/KnuthDP.h` fica
  `full` (CC0) com código vazio; a página mostra descrição e créditos,
  sem bloco de código e sem `copiar`; as contagens de licença não mudam.
  Spec emendado (AC-3, AC-9 e a descrição da página `full`), sem refazer
  os commits anteriores.
  **Fase 2 (roteiro):** `git stash list` e `git stash pop stash@{n}` só
  da entrada `batch-T63-2026-11-30` (nunca a da T55); conflito provável
  em `package.json` — manter os dois scripts, resolver com Edit. Em
  `src/ui/KactlScreen.tsx`, envolver o botão `copiar` e o
  `pre data-testid="kactl-code"` da página `full` em
  `entry.code !== ""`. Nenhum tipo, assinatura ou arquivo novo; nada em
  `src/ref/kactl/` muda por causa disso (o importador já gera `""`).
  Depois, passos 4–7 como no fluxo (o passo 4 já está commitado; o
  passo 5 é o stash mais esse ajuste).
- 2026-12-01: teste corrigido em commit `test(T63)` próprio, autorizado
  pelo dono: em `data.test.ts`
  `kactl data publishes code only under a redistributable licence`, a
  asserção `code.length > 0` contradizia o arquivo do commit fixo e virou
  `expect(e.code === "", e.path).toBe(e.path === "various/KnuthDP.h")`
  (continua exigindo código em todas as outras 121 entradas `full` e
  prende a exceção a um único arquivo). Novo teste em
  `KactlScreen.test.tsx`:
  `entry page without code shows description and credits but no code or copy`.
  Nesta branch os dois arquivos falham ao carregar (`Error: todo` dos
  modelos do passo 4); com o stash aplicado, o teste novo falha porque a
  tela ainda renderiza `kactl-code` e `copiar` (conferido no diff do
  stash). `tsc`, ESLint e Prettier limpos.
- 2026-12-01: fase 2 concluída. O stash `batch-T63-2026-11-30` foi
  restaurado sem conflitos (o da T55 não foi tocado). Único ajuste no
  passo 5: o botão `copiar` e o `pre` do código só existem com
  `entry.code !== ""`. Nenhum teste já commitado foi alterado.
  Saída de `npm run kactl:import -- /home/bender/repos/kactl`: `KACTL
  a699a7a: 145 code files`; 122 publicados (CC0 116, Unlicense 2,
  BSL-1.0 2, GFDL-1.2 1, MIT 1); 23 só link (`missing` 20, `unknown` 2,
  `unconfirmed` 1), os da AC-3. Rodado sobre o `data.json` commitado, não
  mudou nada, antes e depois da limpeza do passo 6.
  Passo 6: a `coverage` reprovou os ramos de `src/ref/**` e as instruções
  de `src/ui/**`. Sem baixar limiar: saíram os `??` de tipo que nunca
  rodavam (`chapter.ts`, `header.ts`, `import.ts`, `latex.ts`) e entraram
  testes em dois arquivos novos, acrescentados aos *Arquivos* da task:
  `src/ref/kactl/edges.test.ts` (script só de comentários; seção sem
  nenhum arquivo existente) e `src/ui/KactlScreen.edges.test.tsx` (a volta
  ao topo, antes sem teste). Esses testes vieram depois do código.
  UNATTENDED CHOICE: a linha `memória:` da página foi removida. O spec não
  a lista e nenhuma entrada do `data.json` tem `memory`; o campo continua
  no modelo e no importador. Se uma versão nova do KACTL trouxer `Memory`,
  a tela não o mostra até alguém acrescentar a linha.
  Nenhum limiar de cobertura mudou: `src/ref/**` já exige 100%.
  Gates: `npm run check` verde (252 arquivos, 5027 testes; o `vite build`
  avisa de um chunk maior que 500 kB, com 1508,90 kB no total);
  `npm run coverage` sem `ERROR`; `npm run test:e2e` 75 de 75.
  `npm run test:fuzz`: 304 de 305. Falha fora desta task, em
  `src/shell/parse.prop.test.ts`
  (`parseShell(formatShell(t)) equals t for any generated AST`),
  contraexemplo
  `$a | a() { .; } && $($a) | if() { ,; } && for a in $(.); do A; done`
  (função chamada `if`, assunto da
  [[T67 Shell - ida e volta do parser em scripts]]). A seed não foi
  anotada: ficou fora da saída filtrada.
  **Conferir à mão:** tabela de licenças e ADR-T63-1 (segue `proposed`),
  arquivos só link, textos em português dos `blurbs`, área KACTL em tela
  larga e estreita.
