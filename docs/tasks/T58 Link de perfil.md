---
id: T58
title: Link de perfil
status: ready
depends_on: []
branch: task/T58-profile-link
adrs: []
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

- **AC-1**: **Formato do perfil** em `src/storage/profile.ts`, puro:
  - o perfil é `{ app: "popis", kind: "profile", version: 1, takenAt, data }`,
    em que `data` usa as mesmas chaves e formatos do `localStorage`.
    Assim o modo convidado só carrega o perfil num `memoryStore`, e as
    telas funcionam sem mudança;
  - `encodeProfile` gera `v1.<base64url(deflate-raw(json))>`, e
    `decodeProfile` faz o inverso. A entrada é inválida quando o prefixo
    é desconhecido, o base64 está corrompido, o deflate falha ou o
    objeto não tem a forma esperada;
  - deflate com `CompressionStream` no navegador e `node:zlib` na CLI,
    atrás de uma interface injetada, para os testes rodarem sem navegador.
  - Testes: `src/storage/profile.prop.test.ts` ("decoding an encoded
    profile returns the same profile"); `src/storage/profile.test.ts`
    (tabela: prefixo desconhecido, base64 inválido, deflate corrompido,
    objeto sem `data`, versão futura).
- **AC-2**: **Chaves incluídas e excluídas.** Uma lista fixa em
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
    storage key constant is classified as included or excluded"). O
    último procura toda constante `*_KEY` em `src/storage/`, para que uma
    chave nova obrigue a decidir se ela entra.
- **AC-3**: **Enxugamento com orçamento.** `slimProfile(data, budget)`
  devolve um perfil cuja URL tem no máximo `budget` caracteres (padrão
  6.000):
  - o `log` das sessões guarda só o que as telas de resultado e o
    painel usam; o texto digitado por tecla e os traços (`keytrace`)
    saem;
  - os registros mais antigos saem primeiro, mas a última sessão de
    cada configuração (`mode` + `params` + duração) sempre fica;
  - a ordem de corte, do primeiro ao último: `review-cards`, `daily`
    com mais de 60 dias, sessões antigas, rodadas antigas de digitação.
    Configurações, metas, `typing-pace` e `adaptive` nunca saem;
  - se nem o mínimo couber, o comando falha com uma mensagem que diz o
    tamanho alcançado.
  - Testes: `src/storage/profile.prop.test.ts` ("slimmed profile URL
    never exceeds the budget", "slimming keeps settings, goals, pace and
    Elo untouched", "slimming keeps the latest session of every
    configuration", "the best score per configuration in the slimmed
    profile equals the best among the records it keeps").
- **AC-4**: **Leitura do Zen** em `scripts/profile-link.mjs` (só a
  leitura e a CLI; as regras ficam em `profile.ts`):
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
    outros navegadores.
  - Testes: `scripts/profile-link.test.ts` ("snappy decoder matches
    known vectors", "reader decodes a fixture sqlite with compressed and
    plain values", "cli prints only the url on stdout",
    "cli exits non-zero when the origin has no popis keys"). A fixture
    `.sqlite` é gerada no próprio teste com `node:sqlite`, no esquema
    acima.
- **AC-5**: **Modo convidado** no app:
  - ao abrir com `#perfil=`, o popis decodifica o perfil e mostra uma
    faixa: "Perfil de <data>: usando métricas de outro computador. Nada
    será salvo aqui." [Sair];
  - toda leitura e escrita da sessão vai para um `memoryStore` semeado
    com o perfil; o `localStorage` não é tocado;
  - o fragmento sai da barra com `history.replaceState`, e recarregar
    a página volta ao estado normal do navegador;
  - um perfil inválido mostra um aviso, e o app abre normalmente.
  - Testes: `src/ui/ProfileGuest.test.tsx` ("guest mode seeds the session
    from the profile fragment", "guest mode never writes to
    localStorage", "invalid profile fragment shows a notice and opens
    normally"); `tests/e2e/profile-link.spec.ts` ("opening a profile link
    shows the stored typing target pace").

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

## Out of scope

- Sincronizar nos dois sentidos ou juntar dados de outro navegador.
- Criptografia do link: quem tem o link vê as métricas (risco aceito).
- Integração com o Calendar e o Drive: isso é do organizador. A
  interface com ele é só o stdout do comando.
- Chrome e outros navegadores (só pelo `--backup`).

## Files owned

- `src/storage/profile.ts`, testes ao lado
- `src/storage/backup.ts` (lista de chaves, AC-6)
- `tests/regressions/T58-backup-missing-keys.test.ts`
- `scripts/profile-link.mjs`, `scripts/profile-link.test.ts`
- `src/ui/ProfileGuest.tsx` e o ponto de entrada em `src/main.tsx`
- `tests/e2e/profile-link.spec.ts`
- `package.json` (script `profile:link`)

## Subtasks (one commit each)

- [ ] spec — `docs(T58): specify profile link`
- [ ] tests — `test(T58): add profile link tests`
- [ ] regression — `test(T58): add regression test for backup missing keys`
- [ ] models — `feat(T58): add profile types and signatures`
- [ ] fix — `fix(T58): include every practice key in the backup`
- [ ] behaviour — `feat(T58): build profile link from zen storage`
- [ ] quality — `chore(T58): pass check`
- [ ] docs — `docs(T58): record profile link log`

## Log

- 2026-11-27: task criada. O formato do `data.sqlite` e os tamanhos
  foram conferidos no Zen do dono, numa cópia do arquivo. O passo de spec
  deve registrar num ADR novo o formato `v1` e o modo convidado.
