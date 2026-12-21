---
id: ADR-T71-1
title: Arquivos do KACTL publicados com permissão do mantenedor
status: superseded
kind: decision
date: 2026-12-02
task: T71
builds_on: ["ADR-T63-1"]
amends: ["ADR-T63-1"]
supersedes: []
reverts: []
superseded_by: ADR-T153-1
reverted_by:
tags: [adr]
---

# ADR-T71-1 Arquivos do KACTL publicados com permissão do mantenedor

## Context

O ADR-T63-1 publica o código de um arquivo do KACTL só quando o campo
`License:` do cabeçalho é uma das cinco licenças liberadas (e, no MIT,
quando o aviso foi conferido). No commit fixo `a699a7a`, 23 arquivos
ficaram só como link: 20 sem o campo (`missing`), 2 `Unknown`
(`geometry/PolygonUnion.h`, `strings/SuffixArray.h`) e 1 MIT sem aviso
conferido (`numerical/Simplex.h`, do Stanford Notebook).

Em 2026-12-02 o dono conversou com um mantenedor do KACTL, que disse
(verbalmente) que não há problema em publicar todo o código, desde que as
referências sejam mantidas. Não há confirmação por escrito e a task não
espera por ela. O mantenedor pode liberar o que é do KACTL, mas não pode
relicenciar código de outros autores: o `Source:` de cada arquivo precisa
continuar visível.

Este ADR registra uma decisão de produto do dono; não é parecer jurídico.

## Decision

1. **Lista explícita.** `MAINTAINER_PERMITTED` (em
   `src/ref/kactl/license.ts`) guarda exatamente os 23 caminhos que eram só
   link no commit `a699a7a`. A permissão vale só para esse commit e só para
   esses caminhos, não por motivo: um arquivo novo sem licença numa
   importação futura continua só link.
2. **Classe nova.** Ao lado das cinco licenças entra a classe
   `maintainer-permission`. `classifyLicense(field, path, permitted)` aplica
   primeiro a tabela do ADR-T63-1; só quando ela dá `link` e o caminho está
   em `permitted` o resultado é
   `{ kind: "full", license: "maintainer-permission", notice: null }`. Uma
   licença liberada no próprio arquivo sempre vence a permissão.
3. **Permissão passada de forma explícita.** O terceiro parâmetro de
   `classifyLicense` e o quarto de `importKactl` têm o padrão `[]`
   (nenhuma permissão). Só o script `kactl:import` passa
   `MAINTAINER_PERMITTED`, do mesmo jeito que já passa `LINK_ONLY_BLURBS`.
   Assim o padrão é o seguro e as fixtures da T63, que usam caminhos reais
   como `graph/MinCut.h`, continuam provando o mecanismo só link.
4. **Campo de licença como está.** `licenseField` guarda o campo `License:`
   aparado, e `""` quando o arquivo não tem o campo. A página mostra o aviso
   fixo `publicado com permissão do mantenedor do KACTL; licença do arquivo:
   <campo>`, com `ausente` no lugar do campo vazio, em vez do link de
   licença.
5. **Referências.** Autor, data, fonte, status e o link para o original no
   GitHub continuam em toda entrada. Toda entrada `maintainer-permission`
   com `Source:` mostra também o aviso fixo `a fonte indicada pode ser de
   terceiros: a permissão do mantenedor do KACTL não muda os direitos de
   quem escreveu a fonte`.
6. **Resultado.** No commit fixo: 145 completos (CC0 116, Unlicense 2,
   MIT 1, BSL-1.0 2, GFDL-1.2 1, `maintainer-permission` 23) e 0 só link.
   `LINK_ONLY_BLURBS` fica vazio. O mecanismo só link, seus motivos, a
   página só link e seus testes continuam, para importações futuras.
7. Os 23 arquivos passam pelo mesmo `cleanCode` e pelo mesmo destaque de
   sintaxe (T70) dos outros.

## Alternatives considered

- **Liberar por motivo** (todo `missing`, `unknown`, `unconfirmed`) — não:
  liberaria arquivos futuros que o mantenedor nunca viu.
- **Usar `MAINTAINER_PERMITTED` como padrão dentro de `classifyLicense`** —
  não: mudaria o resultado das fixtures da T63 que usam caminhos reais e
  tiraria a cobertura do mecanismo só link.
- **Esperar a confirmação por escrito** — o dono decidiu que a verbal basta.
- **Deixar `Simplex.h` de fora** (MIT de terceiros) — o dono decidiu que
  entra, com a fonte e o campo MIT visíveis e o aviso de terceiros.

## Consequences

- Mudam, em commit próprio antes do código, as expectativas da T63 que
  dependiam dos 23 só link: as contagens e a lista em `data.test.ts`, o
  caso de `numerical/Simplex.h` com a permissão em `license.test.ts`,
  `blurbs.test.ts`, as linhas e páginas só link de `KactlScreen.test.tsx`
  e o caso e2e só link de `tests/e2e/kactl.spec.ts`. Nenhum caso é
  apagado: a página só link passa a ser provada com dados de fixture.
- Três entradas completas não têm código (`various/KnuthDP.h`,
  `graph/MinCut.h`, `graph/MaximumIndependentSet.h`: só o cabeçalho) e duas
  não têm autor (`contest/template.cpp`, `contest/hash.sh`).
- `contest/template.cpp` perde a linha `#include <bits/stdc++.h>` pelo
  mesmo `cleanCode`, que a mostra em "depende de".
- Se o mantenedor retirar a permissão, basta esvaziar
  `MAINTAINER_PERMITTED`, voltar os blurbs e reimportar.

## Rollback plan

Um ADR `kind: rollback` com `reverts: ["ADR-T71-1"]` e um commit
`revert(T71)`: `MAINTAINER_PERMITTED` vazio (ou o parâmetro fora do
script), os 23 blurbs de volta em `blurbs.ts`, `npm run kactl:import`, e as
expectativas da T63 voltam ao que eram.
