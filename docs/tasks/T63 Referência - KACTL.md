---
id: T63
title: Referência - KACTL
status: ready
depends_on: []
branch: task/T63-reference-kactl
adrs: []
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

A escrever no passo de spec, a partir das decisões acima: os critérios
`AC-n` e seus testes. Nenhuma decisão do dono está em aberto.

## Out of scope

- Verbetes próprios de C++ e Python
  ([[T62 Referência - ampliação de C++ e Python]]).

## Log

- 2026-11-28: criada no grill da T59.
