---
title: Questões com intervalos
task: "[[T156 Cálculo - intervalos]]"
date: 2026-12-22
status: awaiting-verdicts
tags: [proposal]
---

# Questões com intervalos

Um modo novo no grupo Cálculo, **Intervalos**, para treinar as contas de
borda que aparecem em quase todo problema: quantos inteiros há em `[l, r)`, o
que sobra de uma interseção, quantos múltiplos caem numa faixa. O erro que ele
ataca é o de "mais ou menos um".

O dono decide quais ideias entram e responde às perguntas de *Decisões para o
dono*. A [[T156 Cálculo - intervalos]] já está escrita com a lista recomendada
e muda conforme os vereditos.

**Atenção:** a T136, a T137 e a T138, também modos novos de Cálculo, foram
descartadas em 2026-12-16 porque o dono não pretendia usar muito esse treino.
Este pedido é posterior e veio do dono.

## Limites de toda ideia

- Questão gerada por código a partir da seed e conferida automaticamente.
- Resposta única: um inteiro não negativo, digitado no teclado numérico.
- Conta de cabeça: o enunciado cabe em uma linha e não pede papel.
- Sem dependência nova.

## Como os níveis funcionam hoje

| Onde | Níveis | Como se escolhe |
|------|--------|-----------------|
| Aritmética | 5 (faixas de números) | nível automático ou intervalos à mão |
| Estimativa, Somatórios | 3 e 2 (tipos de questão) | nível automático ou tipos à mão |
| Regex Prática, Shell Comandos | 5 cumulativos + Todos | `LevelPicker` ou nível automático |
| Vim, GDB | 6 ou 7 cumulativos + Todos | `LevelPicker` ou nível automático |

Intervalos segue o segundo grupo: 5 níveis cumulativos + **Todos**. No nível N,
metade das questões é do próprio nível e metade dos anteriores.

## Níveis propostos

| Nível | Nome | Tipos | Exemplo | Resposta | Erro típico |
|-------|------|-------|---------|----------|-------------|
| 1 | Contar | `closed`, `half-open` | inteiros em `[3, 9]` | 7 | 6 |
| | | | inteiros em `[3, 9)` | 6 | 7 |
| 2 | Bordas | `open`, `left-open`, `end`, com negativos | inteiros em `(−3, 9)` | 11 | 12 |
| | | | `[12, r)` tem 7 inteiros: r | 19 | 18 |
| 3 | Dois intervalos | `intersection`, `union` | inteiros em `[2, 10) ∩ [6, 15)` | 4 | 5 |
| | | | inteiros em `[2, 5) ∪ [8, 12)` | 7 | 10 |
| 4 | Múltiplos e janelas | `multiples`, `window` | múltiplos de 7 em `[20, 100]` | 12 | 11 |
| | | | x em `[0, 20)` com `\|x − 3\| ≤ 5` | 9 | 11 |
| 5 | Vários intervalos | `coverage`, `subarrays`, `containing` | máximo de sobrepostos: `[1, 5) [5, 9) [4, 7)` | 2 | 3 |
| | | | subvetores não vazios dentro de `[3, 9)` | 21 | 15 |
| | | | n = 10: subvetores que contêm o índice 3 | 28 | 21 |

## Como as ideias são pontuadas

- **Valor** de 1 a 5 para quem treina.
- **Custo** = tamanho (S 1, M 2, L 4) + risco (baixo 0, médio 1, alto 2).
- **Nota** = valor ÷ custo.

## Ranking

O dono preenche *Veredito* com `accepted`, `later` ou `rejected`.

| # | Ideia | Valor | Tamanho | Risco | Custo | Nota | Veredito |
|---|-------|-------|---------|-------|-------|------|----------|
| 1 | I1 Contar e bordas (níveis 1 e 2) | 5 | S | baixo | 1 | 5,00 | pending |
| 2 | I2 Dois intervalos (nível 3) | 4 | S | baixo | 1 | 4,00 | pending |
| 3 | I3 Múltiplos e janelas (nível 4) | 4 | S | baixo | 1 | 4,00 | pending |
| 4 | I4 Vários intervalos (nível 5) | 4 | S | médio | 2 | 2,00 | pending |
| 5 | N1 Níveis cumulativos e automático | 4 | M | médio | 3 | 1,33 | pending |
| 6 | R1 Responder com o intervalo | 3 | M | médio | 3 | 1,00 | pending |
| 7 | V1 Desenho na reta numérica | 2 | M | médio | 3 | 0,67 | pending |

## Lista recomendada

I1, I2, I3, I4 e N1, juntas na T156. I1 a I4 são o conteúdo dos cinco níveis, e
N1 é o que dá a mesma progressão das outras partes. R1 e V1 ficam para depois:
nenhuma é necessária para o treino funcionar.

## Decisões para o dono

1. **Forma dos níveis.** Recomendado: 5 cumulativos + Todos com `LevelPicker`,
   como Regex e Shell. A alternativa é escolher tipos em caixas, como
   Somatórios, mais barata e menos parecida com o que foi pedido.
2. **Nível 5.** `subarrays` e `containing` são contagem combinatória, não só
   borda. Recomendado: manter, porque são as contas de intervalo mais comuns em
   prova. A alternativa é deixar só `coverage`.
3. **Desafio entre amigos.** Recomendado: fora desta task, como era na T136. A
   lista de treinos do link é fixa (ADR-T93-1).

## Ideias

### I1 Contar e bordas

- **Valor** — 5. É o erro de borda mais comum, e a base dos outros níveis.
- **Problema** — Trocar `r − l` por `r − l + 1`, sobretudo com negativos.
- **Em uso** — `inteiros em [3, 9)`, digita `6`, passa sozinho.
- **Tamanho** — S. Cinco tipos com fórmula fechada.
- **Risco** — baixo.
- **Dependência** — nenhuma.

### I2 Dois intervalos

- **Valor** — 4. Interseção e união aparecem em varredura e em geometria.
- **Problema** — Esquecer o caso disjunto, ou contar a parte comum duas vezes.
- **Em uso** — `inteiros em [2, 10) ∩ [6, 15)`, digita `4`.
- **Tamanho** — S. O sorteio equilibra disjuntos, encostados, parciais e
  contidos.
- **Risco** — baixo.
- **Dependência** — nenhuma.

### I3 Múltiplos e janelas

- **Valor** — 4. Contar múltiplos por diferença de prefixos e cortar uma janela
  na borda do vetor.
- **Problema** — Dividir o comprimento por k, ou esquecer que a janela sai do
  vetor.
- **Em uso** — `múltiplos de 7 em [20, 100]`, digita `12`.
- **Tamanho** — S.
- **Risco** — baixo.
- **Dependência** — nenhuma.

### I4 Vários intervalos

- **Valor** — 4. Sobreposição máxima e contagem de subvetores.
- **Problema** — Contar como sobrepostos dois semiabertos que só se encostam;
  errar o fator em `(i + 1)(n − i)`.
- **Em uso** — `máximo de sobrepostos: [1, 5) [5, 9) [4, 7)`, digita `2`.
- **Tamanho** — S.
- **Risco** — médio. O enunciado é o mais longo e precisa caber no celular.
- **Dependência** — nenhuma.

### N1 Níveis cumulativos e automático

- **Valor** — 4. Dá a mesma progressão das outras partes.
- **Problema** — Sem níveis, quem começa recebe contagem de subvetores.
- **Em uso** — `LevelPicker` na configuração; "Nível automático" muda o nível
  depois da rodada.
- **Tamanho** — M. Seria o primeiro modo de Cálculo com `LevelPicker`, e o nível
  automático passa por `elo.ts`, `recommend.ts`, `App.tsx` e `DailyScreen.tsx`.
- **Risco** — médio. Esses arquivos têm um caso escrito por modo.
- **Dependência** — nenhuma. Um ADR registra o uso de níveis cumulativos em
  Cálculo.

### R1 Responder com o intervalo

- **Valor** — 3. Digitar `[6, 10)` treina a borda sem passar pela contagem.
- **Tamanho** — M. Precisa de um parser que aceite formas equivalentes, como
  `[6, 9]`, e do teclado de texto no celular.
- **Risco** — médio.
- **Dependência** — I2.

### V1 Desenho na reta numérica

- **Valor** — 2. Ajuda a entender, mas tira a visualização da cabeça, que é
  parte do treino.
- **Tamanho** — M. O enunciado de Cálculo hoje é só texto.
- **Risco** — médio.
- **Dependência** — I2.
