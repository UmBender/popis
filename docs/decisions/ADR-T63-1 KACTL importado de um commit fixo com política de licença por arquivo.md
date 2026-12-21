---
id: ADR-T63-1
title: KACTL importado de um commit fixo com política de licença por arquivo
status: superseded
kind: decision        # decision | rollback
date: 2026-11-30
task: T63
builds_on: ["ADR-T46-1", "ADR-T47-1", "ADR-T34-1"]
amends: []
supersedes: []
reverts: []
superseded_by: ADR-T153-1
reverted_by:
tags: [adr]
---

# ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo

## Context

A Referência ganha o KACTL
(`github.com/kth-competitive-programming/kactl`). O repositório não tem
licença geral: cada arquivo declara a sua no campo `License:` do
cabeçalho, e muitos não declaram nenhuma. O popis é publicado no GitHub
Pages, então copiar o código é distribuir, e crédito não substitui
licença. O dono decidiu (T63, 2026-11-28): o código com licença que
permite redistribuir entra completo, com os créditos e os textos que a
licença exige; o resto aparece só com nome, descrição nossa e link. Isto
é um critério de cautela, não um parecer jurídico.

Levantamento no commit `a699a7a26a2e61d0fdac07fc3f062c7661420009`, 145
arquivos de código em `content/` (141 `.h`, `contest/template.cpp`,
`contest/hash.sh`, `number-theory/Euclid.java`, `tex/preprocessor.py`):
CC0 116, Unlicense 2, MIT 2, Boost Software License 2, GNU Free
Documentation License 1.2 1, `Unknown` 2, sem o campo 20.

## Decision

### Versão fixa e importador

- O importador é `scripts/kactl-import.mjs`, rodado como
  `npm run kactl:import -- <clone>`. A lógica é pura, em
  `src/ref/kactl/`, e o script só lê arquivos, chama essa lógica e grava
  `src/ref/kactl/data.json` formatado pelo Prettier. Rodar duas vezes
  gera o mesmo arquivo.
- O commit fica na constante `KACTL_COMMIT`. O script lê
  `<clone>/.git/HEAD` e para com erro se não for exatamente esse commit.
  Atualizar é trocar a constante, rodar o script e revisar o diff,
  inclusive as mudanças de licença.
- O build não depende do GitHub nem do clone: `data.json` é commitado.
- O código do clone nunca é executado; ele é lido como texto.

### Política de licença

`classifyLicense(campo, caminho)` lê o primeiro campo `License:` do
cabeçalho, sem espaços nas pontas, e compara **exatamente** (maiúsculas
contam) com esta tabela:

| Campo | Resultado | Texto exigido, mostrado na página |
|-------|-----------|-----------------------------------|
| `CC0` | completo, `CC0` | nenhum (dedicação ao domínio público) |
| `Unlicense` | completo, `Unlicense` | nenhum (domínio público) |
| `MIT` | completo, `MIT`, **só** se o caminho tiver aviso conferido em `MIT_NOTICES`; senão só link (`unconfirmed`) | o aviso de copyright e de permissão do projeto original |
| `Boost Software License` | completo, `BSL-1.0` | o texto inteiro da Boost Software License 1.0 |
| `GNU Free Documentation License 1.2` | completo, `GFDL-1.2` | o texto inteiro da GFDL 1.2 |
| `Unknown` | só link (`unknown`) | — |
| campo ausente | só link (`missing`) | — |
| qualquer outro valor, inclusive vazio | só link (`unrecognised`) | — |

- MIT exige o aviso de copyright do autor original, que o cabeçalho do
  KACTL não traz. `geometry/FastDelaunay.h` aponta para
  `github.com/Bathlamos/delaunay-triangulation`, cujo arquivo
  `MIT-LICENSE` (raw, HTTP 200, 2026-11-30) diz
  `Copyright (c) 2016 Philippe Legault`: entra completo com esse aviso.
- `numerical/Simplex.h` cita "Stanford Notebook". O repositório
  `jaehyunp/stanfordacm` tem um `LICENSE` MIT de 2018, mas só foi lido
  pela página renderizada (quebras de linha incertas), o arquivo do
  Simplex devolveu HTTP 503 e o README diz que o caderno junta código de
  vários autores. O aviso não pôde ser conferido para esse arquivo: ele
  vira **só link** (`unconfirmed`).
- Boost exige "the copyright notices in the Software and this entire
  statement" em toda cópia do código-fonte. Os dois arquivos não têm
  aviso de copyright; a página mostra os campos do cabeçalho (autor,
  data, licença, fonte) e o texto inteiro da licença.
- GFDL 1.2, seção 2 (cópia literal): a licença, os avisos de copyright e
  o aviso de que a GFDL se aplica são reproduzidos em toda cópia, sem
  condições extras e sem medidas técnicas que impeçam ler ou copiar. A
  página mostra o código sem alterar, os campos do cabeçalho (entre eles
  `License: GNU Free Documentation License 1.2`) e o texto inteiro da
  GFDL 1.2. A seção 3 (mais de 100 cópias impressas ou opacas) não se
  aplica: o site publica o texto transparente. O código passa pelo mesmo
  tratamento dos outros arquivos (cabeçalho e linhas marcadas `///`
  saem, como no PDF do próprio KACTL), o que fica dentro da cópia literal
  do conteúdo que o KACTL publica.
- Textos conferidos e guardados em `src/ref/kactl/licenses/`, nunca
  escritos de memória:
  - `BSL-1.0.txt`: `https://www.boost.org/LICENSE_1_0.txt` (HTTP 200,
    2026-11-30). SHA-256
    `c9bff75738922193e67fa726fa225535870d2aa1059f91452c411736284ad566`,
    o hash conhecido do arquivo oficial.
  - `GFDL-1.2.txt`: `https://www.gnu.org/licenses/old-licenses/fdl-1.2.txt`
    (HTTP 200, 2026-11-30, 20394 caracteres, o mesmo tamanho do arquivo
    gravado). SHA-256
    `2652c22ba086f92e55ae4a9f9c890ad4766ffd7814a73d318e22a597edf857a4`.
  - `MIT-delaunay-triangulation.txt`: o `MIT-LICENSE` citado acima.
    SHA-256
    `51ba766eecacea9a51b267df0962ed36eae45a8cb8ee1be996610f7cd70caea8`.
- Um teste confere os hashes, e outro impede que qualquer entrada com
  código tenha licença fora da tabela (ver T63 AC-3).

Resultado no commit fixo: 122 completos (CC0 116, Unlicense 2, MIT 1,
Boost 2, GFDL 1) e 23 só link (20 sem o campo, 2 `Unknown`,
`Simplex.h`). Um arquivo só link pode ser liberado depois, com permissão
ou origem verificada: basta um aviso conferido em `MIT_NOTICES` ou uma
nova linha na tabela, por um ADR novo.

### Navegação

Item próprio "KACTL" na pasta Referência, depois de Python, com hash
próprio: `#kactl` (tópicos), `#kactl/<tópico>` e `#kactl/<tópico>/<id>`.
Os tópicos são as pastas de `content/`, na ordem de `kactl.tex`, com
título em português; as seções e as descrições do KACTL ficam em
inglês, com o LaTeX convertido em texto. Não se mistura com os verbetes
de C++ e Python (ADR-T46-1): o modelo e a tela são outros.

## Alternatives considered

- **Publicar tudo com crédito** — crédito não é licença; 22 arquivos não
  dão permissão nenhuma.
- **Buscar do GitHub no build** — o build passaria a depender da rede e
  o conteúdo mudaria sem revisão de licença.
- **Aceitar variações do campo (`cc0`, `MIT License`)** — nenhuma aparece
  no commit fixo; um valor novo deve ser revisto por uma pessoa, então
  vira só link até lá.
- **Converter LaTeX com uma dependência** — proibido sem ADR e
  desnecessário: uma tabela pequena cobre o que aparece, e o resto fica
  legível como escrito.

## Consequences

- O site distribui código de terceiros com os avisos exigidos; o dono
  revisa a tabela e os arquivos rebaixados.
- Atualizar o KACTL exige rodar o script e revisar o diff; um arquivo
  novo sem licença liberada entra só como link sem ninguém precisar
  lembrar.
- `data.json` aumenta o bundle (cerca de 145 arquivos de código).

## Rollback plan

Remover o item `ref-kactl`, `src/ref/kactl/`, `src/ui/KactlScreen.tsx`,
o script e seus testes num commit `revert(T63)`, com um ADR de rollback.
