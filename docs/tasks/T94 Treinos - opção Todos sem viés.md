---
id: T94
title: Treinos - opção Todos sem viés
status: todo
wave: 0
branch: task/T94-unbiased-all
depends_on: [T92, T90]
adrs: []
tags: [task]
---

# T94 Treinos - opção Todos sem viés

## Goal

Todo treino com progressão educacional tem uma opção sem viés, igual para
quem quer que jogue.

## Pedido do dono (2026-12-04)

- Todo treino que tenha progressão educacional deve ter uma opção sem viés
  de nível nem de pontos fracos, para competir.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Vim Movimento, GDB Saída, STL, Fatoração, Aritmética,
  Estimativa e Somatórios têm a escolha **Todos**, livre para qualquer um e
  desligada por padrão. Com a mesma seed e duração, dois perfis quaisquer
  recebem as mesmas questões.
- **AC-2**: no Vim Movimento, cada alvo sorteia um nível de 2 a 7 com a
  mesma chance e exige um comando dele; as teclas de todos os níveis valem.
- **AC-3**: no STL, os 19 modelos têm a mesma chance. No GDB Saída, os
  níveis 1–3 e os 9 tipos têm a mesma chance, quaisquer que sejam os tipos
  marcados.
- **AC-4**: Fatoração usa os 6 níveis; Estimativa e Somatórios, todos os
  tipos; cada um com a mesma chance. Aritmética usa o padrão do app
  (`DEFAULT_ARITHMETIC`: quatro operações, soma 2–100 + 2–100,
  multiplicação 2–12 × 2–100).
- **AC-5**: com Todos ligado, os controles de nível, tipos e faixas ficam
  desabilitados; ao desligar, a configuração da pessoa volta como estava.
- **AC-6**: o nível automático fica desligado em Todos.
- **AC-7**: Todos tem melhor, média e tendência próprios. Nos quatro treinos
  configuráveis, uma configuração manual idêntica divide o mesmo histórico.
- **AC-8**: rodadas em Todos contam para pontos fracos, Diário, revisão e
  rating, como as outras.
- **AC-9**: abrir pelo Diário um bloco de nível específico usa o nível do
  bloco e desliga Todos naquele treino.

## Decisões do dono (2026-12-04)

- A opção é o botão **Todos**, como o da Edição do Vim (T92, AC-9). Onde o
  nível é uma lista (`select`), entra como a última opção dela.
- Entram sete treinos: Vim Movimento, GDB Saída, STL, Fatoração,
  Aritmética, Estimativa e Somatórios (a Edição do Vim já ganha na T92).
  Nos que já têm uma configuração equivalente, **Todos** só a fixa.
- Sorteio por item mais fino: no STL, os 19 modelos com a mesma chance; no
  GDB Saída, níveis 1–3 e os 9 tipos por igual, ignorando as caixas
  marcadas.
- Vim Movimento: cada alvo sorteia um nível de 2 a 7 com a mesma chance e
  exige um comando dele; as teclas de todos os níveis valem. O nível 1 fica
  fora do sorteio.
- Aritmética: o padrão do app (estilo Zetamac, faixas do nível 4).
- A configuração da pessoa fica guardada enquanto Todos está ligado.
- Rodadas em Todos alimentam o aprendizado normalmente; Todos tira o viés
  do sorteio, não do registro.
- Feita depois da T90, que cria o seletor de nível.
- Um bloco do Diário com nível específico vale e desliga Todos.

## A resolver no spec

- Vira ADR no passo de spec: o sorteio de Todos em cada treino e o formato
  salvo (escolha e resultado), alinhado ao da T92.
- Se o ótimo de um alvo do Vim em Todos muda ao liberar todas as teclas, o
  alvo continua exigindo um comando do nível sorteado.
- Todo gerador mexido mantém o teste de propriedade.
- Migrar o backup/importação se o formato mudar.

## Out of scope

- A Edição do Vim (T92).
- Link ou código com a seed para desafiar amigos (T93).
- Treinos sem progressão de nível.

## Files owned

- `src/vim/`, `src/gdb/`, `src/stl/`, `src/gen/`, `src/stats/`,
  `src/storage/`, `src/ui/VimScreen.tsx`, `src/ui/vim/`,
  `src/ui/GdbScreen.tsx`, `src/ui/gdb/OutputDrill.tsx`,
  `src/ui/StlScreen.tsx`, `src/ui/ConfigScreen.tsx`, `src/ui/App.tsx`,
  `src/ui/DailyScreen.tsx`, `src/ui/progress/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T94): …`
- [ ] tests — `test(T94): …`
- [ ] models — `feat(T94): …`
- [ ] behaviour — `feat(T94): …`
- [ ] quality — `chore(T94): …`
- [ ] docs — `docs(T94): …`

## Log

- 2026-12-04: nota criada no refinamento da T90; falta refinar.
- 2026-12-04: refinada com o dono; decisões e spec registrados.
