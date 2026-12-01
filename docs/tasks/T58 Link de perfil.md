---
id: T58
title: Link de perfil
status: review
depends_on: []
branch: task/T58-profile-link
adrs: [ADR-T58-1]
tags: [task]
---

# T58 Link de perfil

## Goal

Levar as métricas de prática do PC do dono para qualquer navegador, num
link. Um comando local lê o estado do popis direto do perfil do Zen
Browser e imprime uma URL:

```
https://umbender.github.io/popis/#perfil=v1.<base64url(deflate-raw(json))>
```

O organizador de atividades do dono chama o comando e grava o link onde
quiser (Google Calendar, Drive). Quem abre o link usa o popis com essas
métricas em **modo convidado**: tudo fica só em memória, e nada é
gravado no navegador de quem abriu. O dado só vai num sentido: o PC do
dono é a fonte da verdade, e o link nunca volta para lá.

## Decisões do dono (2026-11-27)

- Guardar o máximo possível das **métricas de prática**: ritmo-alvo,
  placares por configuração, notas Elo, histórico recente, metas e
  configurações.
- A progressão dos modos **Aprender** (`*-learn`) é irrelevante e fica de
  fora.
- O comando roda no PC do dono e lê o Zen sem exportação manual.

## O que existe no Zen do dono (2026-11-27)

O Zen é um Firefox, e o `localStorage` fica em
`<perfil>/storage/default/<origem>/ls/data.sqlite`. A tabela `data` tem
as colunas `key`, `utf16_length`, `conversion_type`, `compression_type`,
`last_access_time` e `value`. Com `conversion_type = 1` o valor é UTF-8,
e com `compression_type = 1` ele vem comprimido em Snappy (formato bruto,
sem framing). Tamanhos medidos na origem publicada:

| Chave | JSON | Observação |
|---|---|---|
| `popis.history.v1` | 720 KB | sessões com o log de cada tentativa |
| `popis.events.v1` | 572 KB | eventos por item (T22) |
| `popis.review-cards.v1` | 72 KB | cartões FSRS do Revisar |
| `popis.text-typing` | 33 KB | rodadas de Texto |
| `popis.daily.v1`, `popis.typing` | 5 KB cada | resumo diário, rodadas de Código |
| configurações, `typing-pace`, `adaptive.v1`, `vim` | < 1 KB cada | |

Os dados brutos passam de 1 MB, e a URL precisa caber na descrição de
um evento do Calendar (cerca de 8 mil caracteres). Por isso o perfil é
um **backup enxuto**, nunca o backup inteiro.

## Spec

Formato, enxugamento e modo convidado: ADR-T58-1. O contrato exato de
cada arquivo está em *Contrato para a implementação*, abaixo.

- **AC-1**: **Formato do perfil** em `src/storage/profile.ts`, puro:
  - o perfil é `{ app: "popis", kind: "profile", version: 1, takenAt, data }`,
    em que `data` usa as mesmas chaves do `localStorage`, com o valor já
    lido como JSON. Assim o modo convidado só carrega o perfil num
    `memoryStore`, e as telas funcionam sem mudança;
  - `encodeProfile` gera `v1.<base64url(deflate-raw(json))>`, e
    `decodeProfile` faz o inverso (devolve `null` quando é inválido). A
    entrada é inválida quando o prefixo é desconhecido, o base64 está
    corrompido, o deflate falha, o texto não é JSON ou o objeto não tem a
    forma esperada (`app`, `kind`, `version` 1, `takenAt` número, `data`
    objeto). O `data` decodificado passa pelo mesmo filtro de chaves da
    AC-2;
  - deflate com `CompressionStream` no navegador (`streamCodec`) e
    `node:zlib` na CLI, atrás da interface `DeflateCodec`, para os testes
    rodarem sem navegador.
  - Testes: `src/storage/profile.prop.test.ts` ("decoding an encoded
    profile returns the same profile"); `src/storage/profile.test.ts`
    ("decodeProfile rejects invalid input", tabela: prefixo desconhecido,
    base64 inválido, deflate corrompido, texto que não é JSON, objeto sem
    `data`, outro `app`, outro `kind`, versão futura, `takenAt` não
    numérico; "decodeProfile reads a payload built with node zlib",
    "decodeProfile drops keys outside the profile", "stream codec round
    trips bytes", "profileUrl puts the payload after the perfil fragment",
    "fragmentPayload reads only the perfil fragment", "profileStore seeds
    a memory store with the profile data").
- **AC-2**: **Chaves incluídas e excluídas.** Listas fixas em
  `profile.ts`:
  - entram as configurações de todos os modos, `goals`,
    `typing-pace`, `adaptive.v1`, `daily.v1`, `review-cards.v1`, os
    resultados por modo (`history.v1`, `typing`, `text-typing`, `vim`,
    `*-results`, `regex`, `shell.v1`, `gdb`, `gdb-output` e os demais
    modos de treino);
  - ficam de fora `*-learn`, `events.v1`, `migrated.v1`,
    `quota-notice.v1`, `guide`, `contests` e qualquer chave
    desconhecida.
  - Testes: `src/storage/profile.test.ts` ("profile excludes learn
    progress and raw event keys", "profile ignores unknown keys", "every
    storage key constant is classified as included or excluded",
    "makeProfile stamps the envelope and keeps only profile keys"). O
    teste de classificação procura toda constante `*_KEY = "popis.…"` em
    `src/` (fora dos testes), não só em `src/storage/`, porque
    `popis.shell.v1` e `popis.contests` moram em `src/ui/shell/prefs.ts`
    e `src/contests/prefs.ts`.
- **AC-3**: **Enxugamento com orçamento.** `slimProfile(profile, codec,
  budget)` devolve um perfil cuja URL tem no máximo `budget` caracteres
  (padrão `PROFILE_URL_BUDGET` = 6.000):
  - o `log` de cada sessão guarda só
    `{ problem: { skill, seed }, outcome, timeMs, corrections }`, o que
    o placar, o painel e a replay do Elo (`sessionEvents`) usam; o resto
    (texto, resposta, `params` do problema e qualquer traço) sai. Isso
    vale sempre, mesmo quando o perfil já cabe;
  - os registros mais antigos saem primeiro, mas a última sessão de
    cada configuração (`sessionConfigId`: `mode` + `params` +
    `durationMs`) sempre fica, e a rodada mais nova de cada lista de
    rodadas também;
  - a ordem de corte, do primeiro ao último: `review-cards` (inteiro),
    linhas de `daily` com mais de 60 dias, sessões antigas, rodadas
    antigas (todas as listas de `ROUND_KEYS`). Configurações, metas,
    `typing-pace` e `adaptive` (`KEPT_KEYS`) nunca saem;
  - se nem o mínimo couber, o resultado é `{ ok: false, length, budget }`
    com o tamanho alcançado, e o comando falha com uma mensagem que diz
    esse tamanho.
  - Testes: `src/storage/profile.prop.test.ts` ("slimmed profile URL
    never exceeds the budget", "slimming keeps settings, goals, pace and
    Elo untouched", "slimming keeps the latest session of every
    configuration", "the best score per configuration in the slimmed
    profile equals the best among the records it keeps");
    `src/storage/profile.test.ts` ("slimming a profile that fits only
    slims the session logs", "slimming drops review cards before anything
    else", "slimming drops daily rows older than 60 days before
    sessions", "slimming drops old sessions before old rounds",
    "slimming keeps the newest round of every list", "slimming reports
    the reached size when the minimum does not fit", "slimming drops
    malformed list values", "sessionConfigId joins mode, params and
    duration").
- **AC-4**: **Leitura do Zen** em `scripts/profile-link.mjs` (só a
  leitura e a CLI; as regras ficam em `profile.ts` e o Snappy em
  `src/storage/snappy.ts`):
  - acha o perfil padrão pelo `profiles.ini` de `~/.zen` (aceita
    `--profile <dir>` e `--origin <origem>`, cujo padrão é
    `https://umbender.github.io`);
  - copia `data.sqlite` e `data.sqlite-wal`, se existir, para um diretório
    temporário e abre a cópia com `node:sqlite`. Assim funciona com o
    navegador aberto e nunca escreve no perfil;
  - descomprime Snappy bruto com um decodificador próprio, de cerca de 40
    linhas, sem dependência nova;
  - `npm run profile:link` imprime só a URL no stdout. Erros vão para o
    stderr, com código de saída diferente de zero;
  - aceita também `--backup <arquivo.json>` (exportação da T22), para
    outros navegadores, e `--budget <n>` (padrão 6.000).
  - Testes: `src/storage/snappy.test.ts` ("snappy decoder matches known
    vectors", "snappy decoder rejects malformed input");
    `tests/profile-link.test.ts` ("reader decodes a fixture sqlite with
    compressed and plain values", "cli prints only the url on stdout",
    "cli exits non-zero when the origin has no popis keys", "cli exits
    non-zero when the profile has no storage for the origin", "cli finds
    the default profile through profiles.ini", "cli builds the link from
    a backup file", "cli reports the reached size when the budget is too
    small"). A fixture `.sqlite` é gerada no próprio teste com
    `node:sqlite`, no esquema acima; o teste roda a CLI com
    `process.execPath` e `HOME` num diretório temporário.
- **AC-5**: **Modo convidado** no app:
  - ao abrir com `#perfil=`, o popis decodifica o perfil e mostra uma
    faixa: "Perfil de <DD/MM/AAAA>: usando métricas de outro computador.
    Nada será salvo aqui." [Sair];
  - toda leitura e escrita da sessão vai para um `memoryStore` semeado
    com o perfil; o `localStorage` não é tocado;
  - o fragmento sai da barra com `history.replaceState`, e recarregar
    a página volta ao estado normal do navegador. Sair também volta ao
    `localStorage`;
  - um perfil inválido mostra um aviso, e o app abre normalmente.
  - Testes: `src/ui/ProfileGuest.test.tsx` ("guest mode seeds the session
    from the profile fragment", "guest mode never writes to
    localStorage", "invalid profile fragment shows a notice and opens
    normally", "without a profile fragment the app opens on the browser
    store", "leaving guest mode returns to the browser store");
    `tests/e2e/profile-link.spec.ts` ("opening a profile link shows the
    stored typing target pace").
- **AC-6**: **Backup completo (bug achado em 2026-11-27).** A exportação
  da T22 (`src/storage/backup.ts`) deixa de fora `popis.typing-pace` e os
  resultados dos módulos mais novos (GDB, Shell, Regex, STL, compilador,
  WA, ICPC). Por isso exportar e importar perde essas métricas, e o
  `--backup` da AC-4 também perderia.
  - A correção: o backup passa a usar a mesma classificação de chaves da
    AC-2. Toda chave incluída no perfil também entra no backup, e as
    chaves de preferência continuam só preenchendo o que falta na
    importação.
  - Regressão, escrita e commitada vermelha antes da correção:
    `tests/regressions/T58-backup-missing-keys.test.ts`
    (`describe("regression T58 backup-missing-keys")`): "backup round trip
    keeps the typing target pace" e "backup round trip keeps results of
    every training module".
  - Teste: `src/storage/profile.test.ts` ("every key included in the
    profile is also in the backup").

## Contrato para a implementação

Tudo abaixo é fixo; os testes do passo 3 dependem destes nomes.

### `src/storage/profile.ts` (puro, sem DOM, sem `Date.now`)

```ts
export const PROFILE_PREFIX = "v1.";
export const PROFILE_FRAGMENT = "#perfil=";
export const PROFILE_SITE = "https://umbender.github.io/popis/";
export const PROFILE_URL_BUDGET = 6000;
export const DAILY_KEEP_DAYS = 60;

export type Profile = {
  readonly app: "popis";
  readonly kind: "profile";
  readonly version: 1;
  readonly takenAt: number;
  readonly data: Readonly<Record<string, unknown>>;
};

export interface DeflateCodec {
  deflate(bytes: Uint8Array): Promise<Uint8Array>; // deflate-raw
  inflate(bytes: Uint8Array): Promise<Uint8Array>; // rejeita em entrada corrompida
}
/** CompressionStream/DecompressionStream("deflate-raw"); existe no Node 22. */
export const streamCodec: DeflateCodec;

/** Nunca saem no enxugamento. */
export const KEPT_KEYS: readonly string[];
/** Listas de rodadas (itens com `finishedAt`). */
export const ROUND_KEYS: readonly string[];
/** KEPT_KEYS + HISTORY_KEY + DAILY_KEY + REVIEW_CARDS_KEY + ROUND_KEYS. */
export const PROFILE_KEYS: readonly string[];
/** Chaves conhecidas que ficam de fora. */
export const EXCLUDED_KEYS: readonly string[];

export function pickProfileData(values: Readonly<Record<string, unknown>>): Record<string, unknown>;
export function makeProfile(values: Readonly<Record<string, unknown>>, takenAt: number): Profile;
export function encodeProfile(profile: Profile, codec: DeflateCodec): Promise<string>;
export function decodeProfile(text: string, codec: DeflateCodec): Promise<Profile | null>;
export function profileUrl(encoded: string): string; // PROFILE_SITE + PROFILE_FRAGMENT + encoded
export function fragmentPayload(hash: string): string | null; // texto depois de "#perfil=", ou null
export function profileStore(profile: Profile): KeyValueStore; // memoryStore com JSON.stringify de cada valor
export function sessionConfigId(session: SessionRecord): string; // `${mode}|${JSON.stringify(params)}|${durationMs}`
export function slimSession(session: SessionRecord): SessionRecord;

export type SlimResult =
  | { readonly ok: true; readonly profile: Profile; readonly url: string }
  | { readonly ok: false; readonly length: number; readonly budget: number };
export function slimProfile(profile: Profile, codec: DeflateCodec, budget?: number): Promise<SlimResult>;
```

Listas (por constante importada dos módulos de `src/storage/`):

- `KEPT_KEYS`: `SETTINGS_KEY`, `VIM_SETTINGS_KEY`, `VIM_EDIT_SETTINGS_KEY`,
  `TYPING_SETTINGS_KEY`, `TEXT_TYPING_SETTINGS_KEY`, `STL_KEY`,
  `REGEX_KEY`, `COMPILE_KEY`, `GDB_KEY`, `GDB_OUT_KEY`, `WA_KEY`,
  `ICPC_KEY`, `SHELL_KEY` (de `./shell`), `"popis.shell.v1"` (constante
  local `SHELL_PREFS_KEY`, o mesmo valor de `src/ui/shell/prefs.ts`; o
  `storage` não importa da `ui`), `GOALS_KEY`, `TYPING_PACE_KEY`,
  `ADAPTIVE_KEY`.
- `ROUND_KEYS`: `VIM_KEY`, `TYPING_KEY`, `TEXT_TYPING_KEY`,
  `STL_RESULTS_KEY`, `REGEX_RESULTS_KEY`, `COMPILE_RESULTS_KEY`,
  `GDB_RESULTS_KEY`, `GDB_OUT_RESULTS_KEY`, `WA_RESULTS_KEY`,
  `ICPC_RESULTS_KEY`, `SHELL_RESULTS_KEY`.
- `EXCLUDED_KEYS`: `VIM_LEARN_KEY`, `SHELL_LEARN_KEY`, `GDB_LEARN_KEY`,
  `REGEX_LEARN_KEY`, `EVENTS_KEY`, `MIGRATED_KEY`, `QUOTA_NOTICE_KEY`,
  `GUIDE_KEY`, `"popis.contests"` (constante local
  `CONTESTS_PREFS_KEY`).

Regras:

- `pickProfileData` mantém só as chaves de `PROFILE_KEYS` com valor
  diferente de `undefined`, sem mudar os valores. `makeProfile` monta o
  envelope com o resultado.
- `streamCodec` passa os bytes por
  `new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()`,
  para um deflate corrompido virar uma promessa rejeitada (sem rejeição
  solta do `writer`).
- Todo envelope que o módulo monta tem as chaves na ordem `app`, `kind`,
  `version`, `takenAt`, `data` (o teste de falha compara o tamanho com o
  de um envelope montado nessa ordem).
- `encodeProfile`: `JSON.stringify(profile)` → UTF-8 → `codec.deflate` →
  base64url sem `=` → `"v1." + texto`. O base64url é feito à mão ou com
  `btoa`/`atob` em blocos (sem `Buffer`, sem spread de arrays grandes).
- `decodeProfile`: `null` quando o texto não começa com `v1.`, quando o
  resto tem caractere fora de `[A-Za-z0-9_-]`, comprimento `% 4 === 1` ou
  está vazio, quando `inflate` rejeita, quando o UTF-8 é inválido, quando
  o JSON não lê ou quando o envelope não tem a forma de `Profile`
  (`data` precisa ser objeto que não é array). Válido: devolve o
  envelope com `data = pickProfileData(data)`.
- `slimSession` troca cada tentativa do `log` por
  `{ problem: { skill, seed }, outcome, timeMs, corrections }`; o resto
  da sessão fica igual.
- `slimProfile`, em ordem:
  1. Prepara: `data` passa por `pickProfileData`; `history.v1` vira
     `filter(isSessionRecord).map(slimSession)`; cada lista de
     `ROUND_KEYS` mantém só os itens que são objeto com `finishedAt`
     número finito; `daily.v1` mantém só itens com `day` texto; um valor
     dessas chaves que não é array sai de `data`. Se a URL
     (`profileUrl(await encodeProfile(...))`) cabe, devolve.
  2. Tira `review-cards.v1`. Se cabe, devolve.
  3. Tira as linhas de `daily.v1` com `day < dayOf(takenAt -
     DAILY_KEEP_DAYS * DAY_MS)`. Se cabe, devolve.
  4. Sessões: protegidas são a última (maior `finishedAt`; empate, a que
     vem depois no array) de cada `sessionConfigId`. Tira as não
     protegidas da mais antiga para a mais nova (empate: ordem do array),
     só quantas precisar; o array que fica mantém a ordem original.
  5. Rodadas: protegida é a mais nova de cada lista (mesma regra de
     empate). Tira as não protegidas de todas as listas juntas, da mais
     antiga para a mais nova por `finishedAt`, só quantas precisar.
  6. Se ainda não cabe: `{ ok: false, length, budget }`, com `length` o
     tamanho da URL depois do passo 5.
  "Só quantas precisar" pode ser busca binária pelo número de itens
  cortados (o tamanho comprimido é quase monótono); os testes só exigem
  que caiba e que nada protegido saia, não o mínimo exato. Uma lista que
  fica vazia continua como `[]`.

### `src/storage/snappy.ts` (puro)

```ts
/** Snappy bruto (sem framing): varint do tamanho e elementos literal/cópia. */
export function snappyDecompress(input: Uint8Array): Uint8Array;
```

Lança `Error` quando o varint ou um elemento está truncado, quando uma
cópia tem offset 0 ou maior que o já produzido, e quando o tamanho final
difere do varint. Aceita literais com tamanho nas formas 60–63 (1 a 4
bytes) e cópias com offset de 1, 2 e 4 bytes, inclusive sobrepostas.

### `src/storage/backup.ts` (AC-6)

- `BACKUP_KEYS` passa a ser `PROFILE_KEYS` mais `EVENTS_KEY` e
  `VIM_LEARN_KEY`, sem repetir.
- `PREFERENCE_KEYS` passa a ser `KEPT_KEYS` mais `REVIEW_CARDS_KEY`: na
  importação só preenchem o que falta.
- As listas de `ROUND_KEYS` que não estão em `RESULT_LISTS` (as
  `*-results`) são mescladas de forma genérica: itens objeto com
  `finishedAt` número, sem repetir (identidade `JSON.stringify(item)`,
  contra o que já existe e dentro do arquivo), ordenados por
  `finishedAt`, sem corte; os novos contam em `added`.

### `scripts/profile-link.mjs` (Node, `npm run profile:link`)

- Carrega `/src/storage/profile.ts` e `/src/storage/snappy.ts` com
  `runnerImport` do `vite` (como `scripts/contests-fetch.mjs`).
- Argumentos: `--profile <dir>`, `--origin <origem>` (padrão
  `https://umbender.github.io`), `--backup <arquivo>`, `--budget <n>`
  (padrão `PROFILE_URL_BUDGET`).
- Sem `--profile`: lê `<homedir>/.zen/profiles.ini`
  (`os.homedir()`, que segue `HOME`). Usa o `Default=` da primeira seção
  `[Install…]`; senão a seção `[Profile…]` com `Default=1`; senão a
  primeira `[Profile…]`. `IsRelative=1` (ou ausente) resolve o `Path`
  contra `~/.zen`.
- Pasta da origem: a origem com `:` e `/` trocados por `+`
  (`https://umbender.github.io` → `https+++umbender.github.io`). O
  arquivo é `<perfil>/storage/default/<pasta>/ls/data.sqlite`.
- Copia `data.sqlite` e, se existir, `data.sqlite-wal` para
  `mkdtemp(tmpdir())`, abre a cópia com `DatabaseSync` e lê `key`,
  `conversion_type`, `compression_type`, `value` de `data` onde `key`
  começa com `popis.`. `compression_type = 1` → `snappyDecompress`;
  `conversion_type = 1` → UTF-8; `0` → UTF-16LE (ou o texto, se a coluna
  já vier como texto). Valor que não lê como JSON é ignorado. Apaga o
  diretório temporário no fim.
- `--backup`: lê o JSON da T22 (`app` `popis`, `version` 1, `data`
  objeto); `takenAt` é o `exportedAt` do arquivo.
- Sem nenhuma chave de `PROFILE_KEYS` → stderr
  `nenhuma chave do popis em <origem>` e saída 1. Arquivo ausente ou
  ilegível → mensagem no stderr e saída 1.
- `slimProfile(makeProfile(values, Date.now()), codec, budget)` com um
  `codec` de `node:zlib` (`deflateRawSync`/`inflateRawSync`). `ok` →
  stdout recebe só `url + "\n"`. Falha → stderr
  `perfil mínimo tem <length> caracteres; o limite é <budget>` e saída 1.
- Nada além da URL vai para o stdout (o aviso experimental do
  `node:sqlite` já vai para o stderr).

### `src/ui/ProfileGuest.tsx`

```tsx
export type ProfileGuestProps = {
  readonly hash: string;                 // location.hash ao abrir
  readonly browser: KeyValueStore;       // browserStore()
  readonly codec: DeflateCodec;          // streamCodec
  readonly clearHash: () => void;        // history.replaceState sem o fragmento
  readonly children: (store: KeyValueStore) => ReactNode;
};
export function ProfileGuest(props: ProfileGuestProps): ReactNode;
```

- `fragmentPayload(hash) === null` → `children(browser)` direto, sem
  faixa, sem chamar `clearHash`.
- Com fragmento: chama `clearHash()` num efeito, decodifica
  (`decodeProfile`) e, enquanto isso, não renderiza nada. Válido →
  faixa + `children(profileStore(profile))`. Inválido → aviso +
  `children(browser)`.
- Faixa: `<div role="status" data-testid="profile-guest-banner">` com o
  texto `Perfil de DD/MM/AAAA: usando métricas de outro computador. Nada
  será salvo aqui.` (data UTC de `takenAt`, via `dayOf`) e
  `<button type="button">Sair</button>`. Sair → sem faixa,
  `children(browser)`.
- Aviso: `<p role="alert" data-testid="profile-invalid-notice">Link de
  perfil inválido: o app abriu com os dados deste navegador.</p>`.
- O conteúdo de `children` vai num `<Fragment key="guest"|"browser">`,
  para o `App` remontar ao trocar de store.
- Estilo da faixa e do aviso em `src/ui/app.css`, só com `var(--token)`.

### `src/main.tsx`

```tsx
<ProfileGuest
  hash={window.location.hash}
  browser={browserStore()}
  codec={streamCodec}
  clearHash={() => window.history.replaceState(null, "", window.location.pathname + window.location.search)}
>
  {(store) => <App clock={systemClock} store={store} newSeed={randomSeed} />}
</ProfileGuest>
```

### `package.json`

`"profile:link": "node scripts/profile-link.mjs"`.

## Out of scope

- Sincronizar nos dois sentidos ou juntar dados de outro navegador.
- Criptografia do link: quem tem o link vê as métricas (risco aceito).
- Integração com o Calendar e o Drive: isso é do organizador. A
  interface com ele é só o stdout do comando.
- Chrome e outros navegadores (só pelo `--backup`).

## Files owned

- `src/storage/profile.ts`, `profile.test.ts`, `profile.prop.test.ts`
- `src/storage/snappy.ts`, `snappy.test.ts`
- `src/storage/backup.ts` (lista de chaves, AC-6)
- `tests/regressions/T58-backup-missing-keys.test.ts`
- `scripts/profile-link.mjs`, `tests/profile-link.test.ts`
- `src/ui/ProfileGuest.tsx`, `src/ui/ProfileGuest.test.tsx`, o ponto de
  entrada em `src/main.tsx` e o estilo da faixa em `src/ui/app.css`
- `tests/e2e/profile-link.spec.ts`
- `package.json` (script `profile:link`)

## Subtasks (one commit each)

- [x] spec — `docs(T58): specify profile link`
- [x] tests — `test(T58): add profile link tests`
- [x] regression — `test(T58): add regression test for backup missing keys`
- [x] models — `feat(T58): add profile types and signatures`
- [x] fix — `fix(T58): include every practice key in the backup`
- [x] behaviour — `feat(T58): build profile link from zen storage`
- [x] quality — `chore(T58): pass format and coverage ratchet`
- [x] docs — `docs(T58): record profile link log`

## Log

- 2026-11-27: task criada. O formato do `data.sqlite` e os tamanhos
  foram conferidos no Zen do dono, numa cópia do arquivo. O passo de spec
  deve registrar num ADR novo o formato `v1` e o modo convidado.
- 2026-12-01: spec (batch, fase 1). ADR-T58-1 registra o formato `v1`, a
  classificação das chaves, o enxugamento e o modo convidado.
- 2026-12-01 — UNATTENDED CHOICE: o teste da CLI fica em
  `tests/profile-link.test.ts`, não em `scripts/profile-link.test.ts`: o
  `include` do Vitest e o `tsconfig.json` não cobrem `scripts/`, e o
  `vite.config.ts` não é desta task. O decodificador Snappy fica em
  `src/storage/snappy.ts` (puro, coberto pela cobertura de
  `src/storage/**`), como os ajudantes da T34 em `src/typing/mine/`; a
  CLI só lê arquivos e chama `src/`.
- 2026-12-01 — UNATTENDED CHOICE: o log enxuto de cada sessão guarda
  `{ problem: { skill, seed }, outcome, timeMs, corrections }`. Nenhuma
  tela de histórico mostra o texto do problema; o custo é o Revisar não
  remontar itens das sessões do perfil (ADR-T58-1).
- 2026-12-01 — UNATTENDED CHOICE: nas listas de rodadas, a proteção é a
  rodada mais nova de cada lista (não por configuração dentro da lista);
  o ritmo-alvo por configuração já fica inteiro em `typing-pace`. As
  listas `*-results` entram no corte de "rodadas antigas" junto com as de
  digitação.
- 2026-12-01 — UNATTENDED CHOICE: a CLI aceita `--budget <n>`, para o
  teste da falha por tamanho; a faixa mostra a data como `DD/MM/AAAA`
  (UTC); `src/ui/app.css` entra em *Files owned* para o estilo da faixa.
- 2026-12-01: uma sonda descartável (`tests/sqlite-probe.test.ts`)
  confirmou que `node:sqlite` e `CompressionStream` funcionam no Vitest.
  Como `rm` não é permitido no batch, ela ficou no stash
  `batch-T58-2026-12-01 sqlite probe (scratch, safe to drop)`; o dono
  pode descartá-la.
- 2026-12-01: testes (passo 3). Vermelhos pelo motivo certo: os módulos
  `profile.ts`, `snappy.ts`, `ProfileGuest.tsx` e
  `scripts/profile-link.mjs` não existem; a regressão
  `T58-backup-missing-keys` falha pelo bug (`added: 0` e o ritmo-alvo
  volta ao padrão depois do round trip). Para conferir os próprios
  testes, um rascunho de implementação seguindo este contrato foi rodado
  contra eles: unidade, propriedade, CLI, componente, regressão, os testes
  antigos do backup e o e2e `profile-link.spec.ts` passaram, e as
  propriedades levam cerca de 0,25 s cada com 200 casos. O rascunho não
  foi commitado: está no stash `batch-T58-2026-12-01 validation draft
  (…)`. A fase 2 pode aplicá-lo (`git stash apply`) como ponto de
  partida, mas ele ainda tem imports sem uso em `backup.ts`, nenhum CSS
  da faixa e não passou por lint nem cobertura.
- 2026-12-01: fase 2 (batch, passos 4–7). O rascunho do stash serviu só de
  referência: o código foi escrito a partir do contrato, e nenhum stash
  foi aplicado nem removido. Os dois stashes `batch-T58-…` podem ser
  descartados pelo dono.
- 2026-12-01 — bug (AC-6): exportar e importar o backup perdia
  `popis.typing-pace` e os resultados dos módulos mais novos. Causa:
  `backup.ts` tinha uma lista própria de chaves, que não crescia com os
  módulos. Correção: a lista vem de `PROFILE_KEYS`, e as listas de rodadas
  sem leitor próprio são mescladas por conteúdo. Regressão:
  `tests/regressions/T58-backup-missing-keys.test.ts`.
- 2026-12-01: a cobertura mostrou que nenhum teste importava rodadas de um
  módulo num store que já tinha rodadas. No passo de qualidade entrou o
  caso novo "backup import merges module rounds by time without
  duplicates" em `src/storage/profile.test.ts` (só um import e o caso
  novo; nenhum teste antigo mudou). Nenhum limiar de cobertura mudou.
- 2026-12-01: gates no código final: `npm run check` verde (244 arquivos,
  4875 testes); `npm run coverage` sem `ERROR:`, com `profile.ts`,
  `snappy.ts` e `backup.ts` em 100%; `npm run test:fuzz` verde (44
  arquivos, 308 testes); `npm run test:e2e` verde (72 testes).
- 2026-12-01 — atenção do dono (AC-4): `npm run` escreve o próprio
  cabeçalho (`> popis@0.1.0 profile:link`) no stdout. Para receber só a
  URL, o organizador deve chamar `npm run --silent profile:link` ou
  `node scripts/profile-link.mjs`. Os testes usam a segunda forma; o
  comando via `npm` não foi rodado no batch.
- 2026-12-01 — limitação vista na leitura do código, sem teste:
  `migrated.v1` fica fora do perfil (AC-2), então o `App` roda `migrate` no
  store do convidado. Isso recria eventos a partir das rodadas de Vim e de
  digitação. Rodadas com mais de 90 dias são somadas às linhas diárias e,
  se o perfil coube sem o corte das linhas com mais de 60 dias, podem
  contar duas vezes no painel do convidado. Os dados do dono não são
  afetados. Se incomodar, vale uma task nova.
- 2026-12-01: o modo convidado vale ao carregar a página. Colar o link
  numa aba que já está com o popis aberto muda só o fragmento e não
  recarrega; para testar, abra numa aba nova.
- 2026-12-01: verificações manuais pendentes: `npm run profile:link` no
  perfil real do Zen, o tamanho da URL e a abertura do link em outro
  navegador. Nenhum perfil real foi lido no batch.
