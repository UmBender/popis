---
id: ADR-T58-1
title: Perfil v1 em link e modo convidado
status: accepted
kind: decision
date: 2026-12-01
task: T58
builds_on: [ADR-T22-1, ADR-T29-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T58-1 Perfil v1 em link e modo convidado

## Context

O dono quer abrir o popis com as suas métricas de prática em qualquer
navegador, a partir de um link gerado no PC dele (T58). Os dados brutos do
`localStorage` passam de 1 MB, e o link precisa caber na descrição de um
evento do Calendar (cerca de 8 mil caracteres). O dado só vai num sentido:
quem abre o link não pode gravar nada no próprio navegador nem mandar nada
de volta.

## Decision

**Formato `v1`.** O perfil é o JSON

```json
{ "app": "popis", "kind": "profile", "version": 1, "takenAt": <ms>, "data": { "<chave>": <valor> } }
```

em que `data` guarda, por chave do `localStorage`, o valor já lido como
JSON (o mesmo formato que a chave tem no navegador). O texto do link é
`v1.` seguido de `base64url` sem `=` de `deflate-raw` dos bytes UTF-8 do
JSON. A URL é `https://umbender.github.io/popis/#perfil=<texto>`. Um
prefixo novo (`v2.`) será um formato novo; `decodeProfile` recusa todo
prefixo que não conhece, e também `version` diferente de 1.

**Compressão injetada.** `profile.ts` recebe um `DeflateCodec`
(`deflate`/`inflate` assíncronos sobre `Uint8Array`). No navegador vale
`streamCodec` (`CompressionStream("deflate-raw")`); na CLI, `node:zlib`.
Assim o módulo continua puro e os testes rodam no Node.

**Classificação das chaves.** `profile.ts` tem a lista fixa das chaves que
entram (`PROFILE_KEYS`) e das que ficam de fora (`EXCLUDED_KEYS`): o
progresso dos modos Aprender, os eventos brutos (`events.v1`), as marcas
internas (`migrated.v1`, `quota-notice.v1`), o `guide` e as preferências
de `contests`. Chave desconhecida nunca entra. Um teste varre `src/` e
falha quando aparece uma constante `*_KEY` com `"popis.…"` que não está em
nenhuma das duas listas. O backup da T22 passa a exportar toda chave de
`PROFILE_KEYS` (T58 AC-6).

**Enxugamento.** O log de cada sessão guarda só
`{ problem: { skill, seed }, outcome, timeMs, corrections }`, que é o que
o placar (acertos), o painel e a replay do Elo (`sessionEvents`) leem.
Depois, enquanto a URL passar do orçamento (padrão 6.000 caracteres), sai,
nesta ordem: os cartões do Revisar; as linhas diárias com mais de 60 dias;
as sessões mais antigas, menos a última de cada configuração
(`mode` + `params` + `durationMs`); as rodadas mais antigas das listas de
rodadas, menos a última de cada lista. Configurações, metas, `typing-pace`
e `adaptive.v1` nunca saem. Se nem o mínimo couber, o resultado é uma
falha com o tamanho alcançado.

**Modo convidado.** Ao abrir com `#perfil=`, o app tira o fragmento da
barra (`history.replaceState`), decodifica o perfil e entrega ao `App` um
`memoryStore` semeado com `data`. Uma faixa avisa que nada será salvo, com
um botão Sair que volta ao `localStorage`. Recarregar a página abre o
estado normal, porque o fragmento já saiu. Um perfil inválido mostra um
aviso e o app abre com o `localStorage`.

## Alternatives considered

- **Backup inteiro no link** — passa de 1 MB; não cabe numa URL.
- **Guardar os valores como texto cru** — o JSON aninhado em texto
  comprime pior e obriga a validar duas vezes.
- **Gravar o perfil no `localStorage` de quem abre** — quebra o sentido
  único e mistura dados de dois computadores.
- **Manter `prompt`/`answer` no log** — são o grosso do tamanho e nenhuma
  tela de histórico os mostra. O custo: no modo convidado, o Revisar não
  remonta itens a partir das sessões do perfil (os cartões saem primeiro
  de qualquer forma).

## Consequences

- Uma chave nova em `src/` obriga a decidir se entra no perfil, e o backup
  acompanha a decisão.
- Os eventos brutos (`events.v1`) não vão no link, então a replay do Elo
  no modo convidado usa só as sessões e as linhas que couberam.
- Mudar o formato exige um prefixo novo e manter o `v1` legível.

## Rollback plan

Remover a leitura de `#perfil=` em `src/main.tsx` e o `ProfileGuest`; o
resto do app não depende do perfil. A lista de chaves do backup continua
válida sem o link.
