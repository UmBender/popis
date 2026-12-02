---
id: T71
title: KACTL - todo o código com créditos
status: todo
wave: 0
branch: task/T71-kactl-all-code
depends_on: [T63]
adrs: ["ADR-T63-1"]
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

A escrever no passo de spec, com cada `AC-n` apontando para seu teste.
Mudam, no mínimo, os critérios abaixo da T63, e esses testes não são
afrouxados em silêncio: o ADR explica e a mudança vai em commit próprio.

- AC-1 da T63 (`classifyLicense` e tabela): entra `maintainer-permission`
  para os 23 caminhos; qualquer outro caminho sem licença continua só link.
- AC-3 da T63 (nenhum código sem licença liberada): `full` passa a incluir
  a nova classe, os 23 só link somem e as contagens mudam (145 completos).
- `blurbs.test.ts`: `LINK_ONLY_BLURBS` vazio para o commit fixo.
- Teste novo: arquivo fora de `MAINTAINER_PERMITTED` sem licença liberada
  continua só link.
- Teste novo: a página mostra o aviso de permissão, o campo `License:`
  original, o autor e a fonte.

## Out of scope

- Importar um commit mais novo do KACTL.
- Liberar arquivos futuros sem licença.
- Confirmação por escrito do mantenedor.

## Files owned

- `src/ref/kactl/` (`license.ts`, `model.ts`, `blurbs.ts`, `data.json` e os
  testes ligados)
- `src/ui/KactlScreen.tsx` (aviso da nova classe)
- `docs/decisions/ADR-T71-1 …`

## Subtasks (one commit each)

- [ ] spec — `docs(T71): specify full KACTL code under maintainer permission`
- [ ] tests — `test(T71): update KACTL licence tests for maintainer permission`
- [ ] models — `feat(T71): add the maintainer-permission licence class`
- [ ] behaviour — `feat(T71): publish all KACTL code`
- [ ] quality — `chore(T71): pass lint, format and coverage ratchet`
- [ ] docs — `docs(T71): record full KACTL code log`

## Log
