import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ bits topic. */
export const BITS_META: SectionMeta = {
  summary: "Manipulação de bits, builtins do GCC e funções portáveis de <bit> em C++20.",
  intro:
    "Operações bit a bit transformam conjuntos pequenos e contagens de potências de 2 em instruções O(1). Os builtins do GCC (__builtin_*) funcionam em qualquer versão usada em maratona, enquanto <bit> (C++20, disponível na World Finals) oferece equivalentes portáveis e seguros para zero, exigindo tipos sem sinal.",
  comparison: {
    caption: "Builtins do GCC vs. biblioteca padrão <bit> (C++20)",
    head: ["Operação", "GCC builtin", "C++20 (<bit>)", "Comportamento com 0"],
    rows: [
      ["Contar bits ligados", "__builtin_popcount(ll)", "std::popcount(x)", "Devolve 0 em ambos"],
      [
        "Zeros à esquerda",
        "__builtin_clz(ll)",
        "std::countl_zero(x)",
        "Indefinido no builtin; largura em <bit>",
      ],
      [
        "Zeros à direita",
        "__builtin_ctz(ll)",
        "std::countr_zero(x)",
        "Indefinido no builtin; largura em <bit>",
      ],
      [
        "Piso de log2 / bits",
        "__lg(x)",
        "std::bit_width(x) - 1",
        "__lg(0) indefinido; bit_width(0u) == 0",
      ],
      [
        "Potência de 2",
        "(x & (x - 1)) == 0 && x",
        "std::has_single_bit(x)",
        "has_single_bit(0u) == false",
      ],
    ],
  },
};

/** Section 6: bit tricks and the GCC builtins. */
export const BITS: readonly EntryDraft[] = [
  {
    id: "popcount",
    title: "__builtin_popcount",
    signature: "__builtin_popcount(x);  __builtin_popcountll(x);",
    complexity: "O(1)",
    example: c`unsigned x = 0b1011;
long long y = (1LL << 40) - 1;
cout << __builtin_popcount(x) << ' ' << __builtin_popcountll(y) << '\n';`,
    pitfalls: [
      "Com long long use a versão ll, senão os 32 bits de cima somem.",
      "Em C++20 também existe std::popcount, só para tipos sem sinal.",
    ],
    tags: ["contar bits", "bits ligados", "máscara"],
    pair: "py/int_bit_count",
    link: `${REF}numeric/popcount`,
    when: "Use para contar os bits ligados de uma máscara, como o tamanho de um subconjunto.",
    examples: [
      {
        title: "Subconjuntos de tamanho k",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n = 4, k = 2;
  for (int m = 0; m < 1 << n; m++)
    if (__builtin_popcount(m) == k) cout << bitset<4>(m) << ' ';
  cout << '\n';
  cout << __builtin_popcountll(~0ULL) << ' ' << __builtin_popcount(-1) << '\n';
}`,
      },
    ],
    explain:
      "O filtro mantém as máscaras com exatamente 2 bits, as 6 combinações de 4. A versão ll conta os 64 bits, e -1 convertido para unsigned tem todos os 32 ligados.",
  },
  {
    id: "clz",
    title: "__builtin_clz",
    signature: "__builtin_clz(x);  __builtin_clzll(x);  // zeros à esquerda",
    complexity: "O(1)",
    example: c`cout << __builtin_clz(1) << ' ' << __builtin_clz(8) << ' ';
cout << 63 - __builtin_clzll(1LL << 40) << '\n';`,
    pitfalls: [
      "Resultado errado ou diferente entre máquinas com x = 0 → __builtin_clz(0) é indefinido → teste x == 0 antes ou use std::countl_zero, que devolve 32.",
      "Bit mais alto errado para valores acima de 2^32 → __builtin_clz recebe unsigned int e corta os bits altos de um long long → use 63 - __builtin_clzll(x) em 64 bits.",
      "Contagem de bits com um a menos → 31 - __builtin_clz(x) é o índice do bit mais alto, não quantos bits x ocupa → use 32 - __builtin_clz(x) ou std::bit_width(x).",
    ],
    tags: ["zeros à esquerda", "bit mais alto", "log2", "leading zeros"],
    link: `${REF}numeric/countl_zero`,
    when: "Use para achar o bit mais alto de um número.",
    whenNot:
      "Não use com um x que pode ser 0 sem tratar esse caso antes. Prefira std::countl_zero ou std::bit_width (C++20, <bit>) fora do GCC e do Clang ou quando quer o 0 definido. Para long long, use __builtin_clzll.",
    io: [
      "Entrada: x unsigned int (32 bits); __builtin_clzll recebe unsigned long long (64 bits); um int negativo é convertido para unsigned.",
      "Saída: int de 0 a 31 (0 a 63 no ll), a quantidade de zeros antes do bit ligado mais alto; 31 - __builtin_clz(x) é o índice desse bit, igual a __lg(x).",
      "Bordas: x = 0 é indefinido (varia com a CPU e o otimizador); x negativo dá 0, porque o bit de sinal está ligado; x = 1 dá 31.",
      "Efeitos: nenhum; é uma função pura, O(1), em geral uma instrução.",
    ].join("\n"),
    examples: [
      {
        title: "Maior potência de 2 que não passa de x",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  for (unsigned x : {1u, 5u, 1000u}) {
    int alto = 31 - __builtin_clz(x);
    cout << x << ':' << alto << ',' << (1u << alto) << ' ';
  }
  cout << '\n';
  long long y = 1000000000000LL;
  cout << 64 - __builtin_clzll(y) << '\n';
}`,
      },
    ],
    explain:
      "31 menos os zeros à esquerda é o índice do bit mais alto: 0, 2 e 9, ou seja, 1, 4 e 512. Para 10^12, 64 menos os zeros dá os 40 bits necessários. Com x igual a 0 o resultado é indefinido.",
    visuals: [
      {
        kind: "diagram",
        title: "Zeros à esquerda em uint8_t (MSB → LSB)",
        caption: "Para x = 5 (00000101), há 5 zeros à esquerda; o bit mais alto está no índice 2.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "x = 5", bits: "00000101", highlight: [2], tone: "accent" },
            { label: "x = 8", bits: "00001000", highlight: [3], tone: "correct" },
            { label: "x = 1", bits: "00000001", highlight: [0], tone: "warning" },
          ],
        },
      },
    ],
  },
  {
    id: "ctz",
    title: "__builtin_ctz",
    signature: "__builtin_ctz(x);  __builtin_ctzll(x);  // zeros à direita",
    complexity: "O(1)",
    example: c`cout << __builtin_ctz(8) << ' ' << __builtin_ctz(12) << ' ';
int x = 12;
cout << (x & -x) << '\n';`,
    pitfalls: [
      "Com x = 0 o resultado é indefinido.",
      "x & -x isola o bit mais baixo, como na árvore de Fenwick.",
    ],
    tags: ["zeros à direita", "bit mais baixo", "trailing zeros", "lowbit"],
    link: `${REF}numeric/countr_zero`,
    when: "Use para achar o bit ligado mais baixo e percorrer só os bits ligados.",
    examples: [
      {
        title: "Visitar os elementos de uma máscara",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  unsigned m = 0b10110100;
  for (unsigned r = m; r; r &= r - 1) cout << __builtin_ctz(r) << ' ';
  cout << '\n';
  for (int x : {8, 12, 7}) cout << (x & -x) << ' ';
  cout << __builtin_ctzll(1LL << 45) << '\n';
}`,
      },
    ],
    explain:
      "ctz dá o índice do bit mais baixo, e r &= r - 1 o apaga, então o laço roda uma vez por bit: 2, 4, 5 e 7. Já x & -x devolve o valor desse bit: 8, 4 e 1.",
    visuals: [
      {
        kind: "diagram",
        title: "Bit mais baixo e remoção com r &= r - 1",
        caption: "Em m = 10110100, ctz(m) = 2; apagar o bit mais baixo avança para o índice 4.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "m", bits: "10110100", highlight: [2], tone: "accent" },
            { label: "m & -m", bits: "00000100", highlight: [2], tone: "correct" },
            { label: "m & (m-1)", bits: "10110000", highlight: [4], tone: "warning" },
          ],
        },
      },
    ],
  },
  {
    id: "lg",
    title: "__lg",
    signature: "__lg(x)  // piso de log2(x)",
    complexity: "O(1)",
    example: c`cout << __lg(1) << ' ' << __lg(8) << ' ' << __lg(1000) << '\n';
cout << __lg(1LL << 50) << '\n';`,
    pitfalls: [
      "__lg(0) é indefinido, então nunca chame com zero.",
      "É o que se usa para o tamanho dos níveis da sparse table.",
    ],
    tags: ["log2", "logaritmo", "sparse table", "bit mais alto"],
    link: `${REF}numeric/bit_width`,
    when: "Use para o piso do logaritmo em base 2, como no nível de uma sparse table.",
    examples: [
      {
        title: "Mínimo de intervalo com sparse table",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {9, 4, 7, 1, 8, 3, 6};
  vector<vector<int>> t = {v};
  for (int k = 1; (1 << k) <= (int)v.size(); k++) {
    t.emplace_back(v.size() - (1 << k) + 1);
    for (int i = 0; i + (1 << k) <= (int)v.size(); i++)
      t[k][i] = min(t[k - 1][i], t[k - 1][i + (1 << (k - 1))]);
  }
  vector<pair<int, int>> consultas = {{0, 2}, {1, 6}, {4, 4}, {4, 6}};
  for (auto [l, r] : consultas) {
    int k = __lg(r - l + 1);
    cout << min(t[k][l], t[k][r - (1 << k) + 1]) << ' ';
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "Cada nível guarda o mínimo de blocos de tamanho 2^k. __lg do comprimento escolhe dois blocos que cobrem o intervalo, com sobreposição, e a resposta sai em O(1): 4, 1, 8 e 3.",
  },
  {
    id: "bit_width",
    title: "bit_width",
    signature: "bit_width(x)  // bits para escrever x",
    complexity: "O(1)",
    example: c`cout << bit_width(1u) << ' ' << bit_width(8u) << ' ' << bit_width(0u) << '\n';
cout << bit_ceil(5u) << ' ' << has_single_bit(64u) << '\n';`,
    pitfalls: [
      "Só aceita tipos sem sinal, então bit_width(5) com int não compila.",
      "bit_width(x) - 1 é o __lg(x) para x > 0.",
    ],
    tags: ["bits", "log2", "potência de 2", "bit_ceil"],
    since: "C++20",
    pair: "py/bit_length",
    link: `${REF}numeric/bit_width`,
    when: "Use em C++20 para saber quantos bits um número ocupa e arredondar para potências de 2.",
    examples: [
      {
        title: "Tamanho de uma segment tree",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  for (unsigned n : {1u, 5u, 8u, 1000u}) {
    unsigned folhas = bit_ceil(n);
    cout << n << ':' << folhas << ',' << bit_width(folhas) << ' ';
  }
  cout << '\n';
  cout << bit_width(255u) << ' ' << bit_width(256u) << '\n';
}`,
      },
    ],
    explain:
      "bit_ceil dá a primeira potência de 2 que comporta n folhas, e bit_width dessa potência é o número de níveis da árvore. 255 cabe em 8 bits, e 256 já precisa de 9.",
  },
  {
    id: "submasks",
    title: "Laço sobre submáscaras",
    signature: "for (int s = m; s; s = (s - 1) & m)",
    complexity: "O(2^popcount(m)), e O(3^n) sobre todas as máscaras",
    example: c`int m = 0b101;
for (int s = m; s; s = (s - 1) & m) cout << s << ' ';
cout << '\n';`,
    pitfalls: [
      "O laço não visita a submáscara vazia, então trate s = 0 à parte.",
      "Percorrer as submáscaras de todas as máscaras custa 3^n, não 4^n.",
    ],
    tags: ["submáscara", "subconjuntos", "dp de bitmask", "máscara"],
    link: `${REF}language/operator_arithmetic`,
    when: "Use em DP sobre subconjuntos, quando cada máscara depende de todas as suas partes.",
    examples: [
      {
        title: "Dividir itens em grupos com peso limitado",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> w = {4, 8, 1, 4, 2, 1};
  int n = w.size(), cap = 10;
  vector<int> peso(1 << n, 0), g(1 << n, 99);
  for (int m = 1; m < 1 << n; m++) peso[m] = peso[m & (m - 1)] + w[__builtin_ctz(m)];
  g[0] = 0;
  for (int m = 1; m < 1 << n; m++)
    for (int s = m; s; s = (s - 1) & m)
      if (peso[s] <= cap) g[m] = min(g[m], g[m ^ s] + 1);
  cout << g[(1 << n) - 1] << '\n';
}`,
      },
    ],
    explain:
      "Para cada máscara, o laço testa cada submáscara como o último grupo. Somando todas as máscaras são 3^n passos. Os pesos totalizam 20, e dois grupos de 10 bastam.",
    visuals: [
      {
        kind: "diagram",
        title: "Submáscaras de m = 1010 (em ordem decrescente)",
        caption: "Apenas os bits ligados em m (índices 3 e 1) variam em s = (s - 1) & m.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "m", bits: "1010", highlight: [3, 1], tone: "accent" },
            { label: "s1", bits: "1010", highlight: [3, 1], tone: "correct" },
            { label: "s2", bits: "1000", highlight: [3], tone: "correct" },
            { label: "s3", bits: "0010", highlight: [1], tone: "correct" },
          ],
        },
      },
      {
        kind: "steps",
        title: "Passo a passo de s = (s - 1) & m para m = 0b101",
        columns: ["Iteração", "s (bin)", "s - 1 (bin)", "(s - 1) & 101"],
        rows: [
          {
            cells: [
              "1",
              { text: "101 (5)", code: true },
              { text: "100", code: true },
              { text: "100 (4)", code: true },
            ],
          },
          {
            cells: [
              "2",
              { text: "100 (4)", code: true },
              { text: "011", code: true },
              { text: "001 (1)", code: true },
            ],
          },
          {
            cells: [
              "3",
              { text: "001 (1)", code: true },
              { text: "000", code: true },
              { text: "000 (para)", code: true, tone: "muted" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "bit_ops",
    title: "Ligar, desligar e testar bits",
    signature: "m | (1 << i);  m & ~(1 << i);  (m >> i) & 1;  m ^ (1 << i);",
    complexity: "O(1)",
    example: c`int m = 0;
m |= 1 << 3;
m ^= 1 << 0;
cout << m << ' ' << ((m >> 3) & 1) << ' ' << (m & ~(1 << 3)) << '\n';`,
    pitfalls: [
      "O == tem precedência maior que o &, então escreva (m & 1) == 0 com parênteses.",
      "Para i >= 31 use 1LL << i.",
    ],
    tags: ["bitmask", "máscara", "ligar bit", "testar bit"],
    link: `${REF}language/operator_arithmetic`,
    when: "Use para guardar um conjunto pequeno num inteiro e alterar seus elementos.",
    examples: [
      {
        title: "Quais letras apareceram um número ímpar de vezes",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "abacabad";
  int m = 0;
  for (char c : s) m ^= 1 << (c - 'a');
  for (int i = 0; i < 26; i++)
    if (m >> i & 1) cout << char('a' + i);
  cout << ' ' << __builtin_popcount(m) << '\n';
  m |= 1 << 25;
  m &= ~(1 << 2);
  cout << (m >> 25 & 1) << (m >> 2 & 1) << '\n';
}`,
      },
    ],
    explain:
      "O XOR inverte o bit da letra a cada aparição, então sobram só as de contagem ímpar: c e d. Depois o OU liga o bit do z e o E com a negação desliga o do c.",
    visuals: [
      {
        kind: "diagram",
        title: "Ligar, inverter e desligar o bit i",
        caption: "Cada operação age apenas na coluna do bit escolhido sem alterar os demais.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "m = 0", bits: "0000", tone: "muted" },
            { label: "m |= 1<<3", bits: "1000", highlight: [3], tone: "correct" },
            { label: "m ^= 1<<0", bits: "1001", highlight: [0], tone: "accent" },
            { label: "m &= ~(1<<3)", bits: "0001", highlight: [3], tone: "wrong" },
          ],
        },
      },
    ],
  },
  {
    id: "std_popcount",
    title: "popcount (C++20)",
    signature: "popcount(x)  // <bit>, só tipos sem sinal",
    complexity: "O(1)",
    example: c`uint32_t a = 0b1011;
uint64_t b = (1ULL << 40) - 1;
cout << popcount(a) << ' ' << popcount(b) << '\n';`,
    pitfalls: [
      "Só aceita inteiros sem sinal (unsigned, uint64_t), então popcount(5) com int não compila.",
      "Adapta automaticamente para 32 ou 64 bits pelo tipo do argumento, evitando o erro de esquecer o sufixo ll.",
    ],
    tags: ["popcount", "std::popcount", "contar bits", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/popcount`,
    when: "Use em C++20 como a forma padrão e portável de contar bits.",
    examples: [
      {
        title: "Distância de Hamming entre números",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<uint32_t> v = {0b0000, 0b1011, 0b1111, 0b0100};
  for (size_t i = 1; i < v.size(); i++) cout << popcount(v[i] ^ v[i - 1]) << ' ';
  cout << '\n';
  int x = 13;
  cout << popcount(static_cast<unsigned>(x)) << ' ' << popcount(uint8_t{255}) << '\n';
}`,
      },
    ],
    explain:
      "O XOR deixa ligados só os bits que diferem, e popcount os conta: 3, 1 e 3. A função só aceita tipos sem sinal, por isso a conversão do int.",
  },
  {
    id: "countl_zero",
    title: "countl_zero e countl_one",
    signature: "countl_zero(x);  countl_one(x);  // zeros/uns à esquerda",
    complexity: "O(1)",
    example: c`cout << countl_zero(0u) << ' ' << countl_zero(1u) << ' ';
cout << countl_zero(1ULL << 40) << ' ' << countl_one(~0u) << '\n';`,
    pitfalls: [
      "Ao contrário de __builtin_clz, countl_zero(0u) é bem definido e devolve a largura em bits do tipo.",
      "Exige argumento sem sinal, então converta um int com unsigned(x) ou uint64_t(x).",
    ],
    tags: ["countl_zero", "countl_one", "clz", "zeros à esquerda", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/countl_zero`,
    when: "Use em C++20 para contar zeros ou uns no topo, com resultado definido também para zero.",
    examples: [
      {
        title: "Prefixo comum de dois endereços",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  uint32_t a = 0xC0A80101, b = 0xC0A801C8;
  cout << countl_zero(a ^ b) << '\n';
  uint32_t mascara = 0xFFFFFF00;
  cout << countl_one(mascara) << '\n';
  cout << countl_zero(uint16_t{1}) << ' ' << countl_zero(uint64_t{0}) << '\n';
}`,
      },
    ],
    explain:
      "Os zeros no topo do XOR são os bits iniciais iguais: 24. A máscara tem 24 uns no começo. O resultado depende da largura do tipo, 15 para o 1 em 16 bits e 64 para o zero em 64.",
  },
  {
    id: "countr_zero",
    title: "countr_zero e countr_one",
    signature: "countr_zero(x);  countr_one(x);  // zeros/uns à direita",
    complexity: "O(1)",
    example: c`cout << countr_zero(0u) << ' ' << countr_zero(12u) << ' ';
cout << countr_zero(1ULL << 40) << ' ' << countr_one(0b111u) << '\n';`,
    pitfalls: [
      "Ao contrário de __builtin_ctz, countr_zero(0u) é bem definido e devolve a largura do tipo.",
      "Exige tipo sem sinal, então passe 12u ou uint64_t(x).",
    ],
    tags: ["countr_zero", "countr_one", "ctz", "zeros à direita", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/countr_zero`,
    when: "Use em C++20 para achar o expoente de 2 de um número ou o primeiro bit ligado.",
    examples: [
      {
        title: "Separar a parte ímpar",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  for (unsigned x : {40u, 7u, 96u}) {
    int k = countr_zero(x);
    cout << x << "=2^" << k << '*' << (x >> k) << ' ';
  }
  cout << '\n';
  cout << countr_one(0b1011u) << ' ' << countr_zero(uint8_t{0}) << '\n';
}`,
      },
    ],
    explain:
      "Os zeros no fim são o expoente da maior potência de 2 que divide x, e o deslocamento deixa a parte ímpar. 0b1011 termina em dois uns, e para zero o resultado é a largura do tipo, 8.",
  },
  {
    id: "bit_ceil_floor",
    title: "bit_ceil e bit_floor",
    signature: "bit_ceil(x);  bit_floor(x);  // potência de 2 >= x ou <= x",
    complexity: "O(1)",
    example: c`cout << bit_ceil(5u) << ' ' << bit_ceil(8u) << ' ' << bit_ceil(0u) << '\n';
cout << bit_floor(5u) << ' ' << bit_floor(8u) << ' ' << bit_floor(0u) << '\n';`,
    pitfalls: [
      "bit_ceil(x) é comportamento indefinido se a potência de 2 seguinte não couber no tipo (por exemplo, > 2^31 em unsigned).",
      "bit_floor(0u) devolve 0, enquanto bit_ceil(0u) devolve 1.",
    ],
    tags: ["bit_ceil", "bit_floor", "potência de 2", "segtree", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/bit_ceil`,
    when: "Use em C++20 para arredondar um tamanho a uma potência de 2.",
    examples: [
      {
        title: "Decompor n em blocos de potência de 2",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  unsigned n = 45;
  cout << bit_ceil(n) << ':';
  while (n) {
    unsigned b = bit_floor(n);
    cout << ' ' << b;
    n -= b;
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "bit_ceil(45) é 64. A cada volta, bit_floor pega a maior potência que ainda cabe, e a soma 32 + 8 + 4 + 1 reconstrói 45, exatamente os bits ligados do número.",
    visuals: [
      {
        kind: "diagram",
        title: "bit_floor vs. bit_ceil para x = 5 (00000101)",
        caption:
          "bit_floor(5) = 4 mantém só o bit mais alto (índice 2); bit_ceil(5) = 8 sobe para o índice 3.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "x = 5", bits: "00000101", highlight: [2, 0], tone: "accent" },
            { label: "bit_floor", bits: "00000100", highlight: [2], tone: "correct" },
            { label: "bit_ceil", bits: "00001000", highlight: [3], tone: "warning" },
          ],
        },
      },
    ],
  },
  {
    id: "has_single_bit",
    title: "has_single_bit",
    signature: "has_single_bit(x)  // true se x é potência de 2",
    complexity: "O(1)",
    example: c`for (unsigned x : {0u, 1u, 6u, 8u, 16u}) cout << has_single_bit(x);
cout << '\n';`,
    pitfalls: [
      "Devolve false para 0u, evitando o bug clássico de testar (x & (x - 1)) == 0 sem checar x > 0.",
      "Só aceita tipos inteiros sem sinal.",
    ],
    tags: ["has_single_bit", "potência de 2", "um bit", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/has_single_bit`,
    when: "Use em C++20 para testar se um número é potência de 2.",
    examples: [
      {
        title: "Posições de paridade num código de Hamming",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string saida;
  for (unsigned pos = 1; pos <= 12; pos++) saida += has_single_bit(pos) ? 'p' : 'd';
  cout << saida << '\n';
  cout << has_single_bit(1ULL << 63) << has_single_bit(0u) << '\n';
}`,
      },
    ],
    explain:
      "Só as posições 1, 2, 4 e 8 são potências de 2 e recebem p. Funciona até o bit 63, e o zero não conta como potência.",
  },
  {
    id: "rotl_rotr",
    title: "rotl e rotr",
    signature: "rotl(x, k);  rotr(x, k);  // rotação circular de bits",
    complexity: "O(1)",
    example: c`uint8_t x = 0b10110001;
cout << bitset<8>(rotl(x, 2)) << ' ' << bitset<8>(rotr(x, 2)) << '\n';`,
    pitfalls: [
      "A largura da rotação é a largura do tipo de x, então use uint32_t ou uint64_t para controlar quantos bits giram.",
      "Aceita deslocamento k negativo ou maior que a largura do tipo sem comportamento indefinido.",
    ],
    tags: ["rotl", "rotr", "rotação de bits", "circular", "c++20", "bit"],
    since: "C++20",
    link: `${REF}numeric/rotl`,
    when: "Use em C++20 para girar bits sem perder os que saem por uma ponta.",
    examples: [
      {
        title: "Menor rotação de um byte",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  uint8_t x = 0b01100000, menor = x;
  for (int k = 1; k < 8; k++) menor = min(menor, rotl(x, k));
  cout << int(menor) << '\n';
  uint32_t h = 0x80000001;
  cout << rotl(h, 1) << ' ' << rotr(h, 1) << '\n';
  cout << (rotl(h, -1) == rotr(h, 1)) << '\n';
}`,
      },
    ],
    explain:
      "As 8 rotações são testadas e a menor junta os dois uns no fim, valendo 3. Em 32 bits o bit que sai de um lado volta do outro, e um deslocamento negativo gira no sentido contrário.",
    visuals: [
      {
        kind: "diagram",
        title: "Rotação circular de 8 bits (x = 10110001)",
        caption: "Os bits que saem por uma extremidade reaparecem na outra sem perda.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "x", bits: "10110001", highlight: [7, 6], tone: "accent" },
            { label: "rotl(x,2)", bits: "11000110", highlight: [1, 0], tone: "correct" },
            { label: "rotr(x,2)", bits: "01101100", highlight: [7, 6], tone: "warning" },
          ],
        },
      },
    ],
  },
];
