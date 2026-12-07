import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for Section 2 (`types`). */
export const TYPES_META: SectionMeta = {
  summary:
    "Faixas de inteiros e reais, prevenção de overflow com 1LL / __int128 e limites numéricos.",
  intro:
    "Quase todo erro silencioso de aritmética em C++ nasce de overflow em int de 32 bits ou perda de precisão em ponto flutuante. Escolher long long para somas e produtos, usar 1LL nos deslocamentos de bits e conhecer __int128 e long double evita respostas erradas em casos grandes.",
  comparison: {
    caption: "Tipos numéricos mais usados em maratona e suas faixas típicas (x86_64 GCC)",
    head: ["Tipo", "Tamanho", "Faixa / precisão", "Quando usar"],
    rows: [
      ["int", "32 bits", "-2,1·10^9 a 2,1·10^9", "Índices, contadores e valores pequenos"],
      [
        "long long",
        "64 bits",
        "-9,2·10^18 a 9,2·10^18",
        "Somas, produtos e potências de 2 até 2^62",
      ],
      ["__int128", "128 bits", "±1,7·10^38", "Produto intermediário antes de % m (GCC)"],
      [
        "double",
        "64 bits",
        "~15 dígitos significativos",
        "Geometria e reais com tolerância padrão",
      ],
      [
        "long double",
        "80/128 bits",
        "~18-19 dígitos (x86_64)",
        "Precisão extra em geometria ou DP real",
      ],
    ],
  },
};

/** Section 2: integer and real types and their limits. */
export const TYPES: readonly EntryDraft[] = [
  {
    id: "int",
    title: "int",
    signature: "int x;  // 32 bits: -2^31 .. 2^31 - 1",
    example: c`int a = 50000, b = 50000;
long long ok = 1LL * a * b;
cout << INT_MAX << ' ' << ok << '\n';`,
    pitfalls: [
      "a * b com dois int estoura antes de virar long long, então multiplique por 1LL primeiro.",
      "O limite é cerca de 2,1 · 10^9.",
    ],
    tags: ["inteiro", "overflow", "32 bits"],
    link: `${REF}language/types`,
    when: "Use para índices, contadores e valores até cerca de 2 · 10^9.",
    examples: [
      {
        title: "Produto de dois int sem estourar",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n = 200000;
  long long pares = 1LL * n * (n - 1) / 2;
  cout << pares << '\n';
  cout << sizeof(int) * 8 << ' ' << INT_MIN << ' ' << INT_MAX << '\n';
  cout << -7 / 2 << ' ' << -7 % 2 << '\n';
}`,
      },
    ],
    explain:
      "O 1LL faz a multiplicação em 64 bits, e os 19999900000 pares cabem. O int tem 32 bits, com os limites impressos. A divisão trunca em direção a zero, então -7 / 2 é -3 e o resto é -1.",
  },
  {
    id: "long_long",
    title: "long long",
    signature: "long long x;  // 64 bits: até cerca de 9,2 · 10^18",
    example: c`long long x = 1'000'000'000'000LL;
cout << x * 9 << '\n';
cout << sizeof(long long) << '\n';`,
    pitfalls: [
      "Literais grandes precisam do sufixo LL quando a conta é feita só com literais.",
      "Somar 10^5 valores de até 10^9 já passa do limite do int.",
    ],
    tags: ["64 bits", "ll", "inteiro grande"],
    link: `${REF}language/types`,
    when: "Use sempre que somas ou produtos podem passar de 2 · 10^9.",
    examples: [
      {
        title: "Soma de prefixos com valores grandes",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int n = 100000;
  long long soma = 0;
  for (int i = 1; i <= n; i++) soma += i * 1000000LL;
  cout << soma << '\n';
  long long a = 3000000, b = 3000000;
  cout << a * b << '\n';
  cout << LLONG_MAX / b << '\n';
}`,
        explain:
          "Multiplicar por 1000000LL promove cada parcela para 64 bits antes da soma; sem o sufixo LL, i * 1000000 estouraria int.",
        annotations: [
          { code: "soma += i * 1000000LL;", note: "Sufixo LL força multiplicação em 64 bits." },
          { code: "LLONG_MAX / b", note: "Testa o maior fator seguro antes de multiplicar a * b." },
        ],
      },
    ],
    explain:
      "Cada parcela já nasce em 64 bits por causa do sufixo LL, e a soma chega a cerca de 5 · 10^15. Antes de multiplicar, comparar com LLONG_MAX / b diz até onde o outro fator pode ir sem estourar.",
  },
  {
    id: "int128",
    title: "__int128",
    signature: "__int128 x;  // 128 bits, sem cin/cout",
    example: c`__int128 x = (__int128)1e18 * 1000;
string s;
while (x > 0) s += char('0' + x % 10), x /= 10;
reverse(s.begin(), s.end());
cout << s << '\n';`,
    pitfalls: [
      "O cin e o cout não aceitam __int128, então leia e imprima como string.",
      "É extensão do GCC e não existe no MSVC.",
    ],
    tags: ["128 bits", "inteiro grande", "int128", "overflow"],
    pair: "py/bigint",
    link: `${REF}language/types`,
    when: "Use para um produto intermediário de dois long long, como em multiplicação modular com módulo grande.",
    examples: [
      {
        title: "mulmod com módulo perto de 10^18",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long mulmod(long long a, long long b, long long m) {
  return (__int128)a * b % m;
}

string str(__int128 x) {
  string s;
  do s += char('0' + int(x % 10)), x /= 10;
  while (x > 0);
  return {s.rbegin(), s.rend()};
}

int main() {
  long long m = 1000000000000000003LL;
  cout << mulmod(m - 1, m - 1, m) << '\n';
  cout << str((__int128)m * m) << '\n';
}`,
      },
    ],
    explain:
      "O produto é calculado em 128 bits antes do resto, então (m - 1)² mod m dá 1. Como o cout não imprime __int128, a função str monta os dígitos de trás para frente.",
  },
  {
    id: "unsigned",
    title: "unsigned e size_t",
    signature: "unsigned x;  size_t n = v.size();",
    example: c`vector<int> v;
cout << v.size() - 1 << '\n';
cout << (int)v.size() - 1 << '\n';
unsigned u = 0;
cout << u - 1 << '\n';`,
    pitfalls: [
      "v.size() - 1 com o vetor vazio vira um número enorme, então converta para int antes.",
      "Comparar int com size_t gera aviso e erro sutil quando o int é negativo.",
    ],
    tags: ["sem sinal", "size_t", "underflow"],
    link: `${REF}language/types`,
    when: "Use sem sinal para máscaras, hashes e aritmética módulo 2^64, e desconfie dele em subtrações.",
    examples: [
      {
        title: "O laço que quebra com vetor vazio, e a versão segura",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v;
  int pares = 0;
  for (size_t i = 0; i + 1 < v.size(); i++) pares++;
  cout << pares << ' ' << (v.size() - 1 > 1000000) << '\n';
  unsigned long long h = 0;
  for (char c : string("popis")) h = h * 1000003 + c;
  cout << h << '\n';
  cout << (-1 < (int)v.size()) << '\n';
}`,
      },
    ],
    explain:
      "Escrever i + 1 < v.size() evita a subtração, e o laço não roda. Já v.size() - 1 dá a volta e vira um número enorme. No hash, o estouro sem sinal é bem definido e funciona como módulo 2^64.",
  },
  {
    id: "long_double",
    title: "double contra long double",
    signature: "long double x;  // 80 bits no x86",
    example: c`double d = 1e16 + 1;
long double l = 1e16L + 1;
cout << fixed << setprecision(0) << d << ' ' << l << '\n';
cout << sizeof(double) << ' ' << sizeof(long double) << '\n';`,
    pitfalls: [
      "O double guarda cerca de 15 dígitos, e o long double cerca de 18.",
      "Compare reais com uma tolerância, como fabs(a - b) < 1e-9, nunca com ==.",
    ],
    tags: ["ponto flutuante", "precisão", "real", "float"],
    pair: "py/float_precision",
    link: `${REF}language/types`,
    when: "Use long double quando o double perde dígitos, como ao comparar valores grandes e muito próximos.",
    examples: [
      {
        title: "Acúmulo de erro em somas repetidas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  double d = 0;
  for (int i = 0; i < 10; i++) d += 0.1;
  cout << (d == 1.0) << ' ' << (fabs(d - 1.0) < 1e-9) << '\n';
  cout << setprecision(17) << d << '\n';
  long long n = (1LL << 53) + 1;
  cout << ((long long)(double)n == n) << ' ' << ((long long)(long double)n == n) << '\n';
}`,
      },
    ],
    explain:
      "0.1 não tem forma exata em binário, e dez somas não dão exatamente 1; a comparação com tolerância acerta. O double tem 53 bits de mantissa e perde o inteiro 2^53 + 1, que o long double de 64 bits guarda.",
  },
  {
    id: "llong_max",
    title: "LLONG_MAX e INT_MAX",
    signature: "INT_MAX, INT_MIN, LLONG_MAX, LLONG_MIN",
    example: c`cout << INT_MAX << '\n' << LLONG_MAX << '\n';
const long long INF = 4e18;
cout << (INF < LLONG_MAX) << '\n';`,
    pitfalls: [
      "INF + INF estoura, então use um INF que aguente uma soma, como 1e18.",
      "Para começar um máximo use LLONG_MIN ou -INF, nunca 0.",
    ],
    tags: ["infinito", "inf", "limite", "máximo", "climits"],
    link: `${REF}types/climits`,
    when: 'Use como valor inicial de mínimos e máximos e como marca de "inalcançável".',
    examples: [
      {
        title: "Mínimo, máximo e distância infinita",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<long long> v = {-5, -90, -12};
  long long mn = LLONG_MAX, mx = LLONG_MIN;
  for (long long x : v) mn = min(mn, x), mx = max(mx, x);
  cout << mn << ' ' << mx << '\n';
  const long long INF = LLONG_MAX / 4;
  long long d = INF, peso = 7;
  cout << (d + peso > d) << ' ' << (INF + INF > 0) << '\n';
}`,
      },
    ],
    explain:
      "Começar o máximo em LLONG_MIN faz funcionar mesmo com todos os valores negativos: -90 e -5. Usar um quarto do limite como infinito deixa somar duas distâncias sem estourar.",
  },
  {
    id: "shift_1ll",
    title: "1LL << k",
    signature: "1LL << k  // 2^k para k até 62",
    example: c`int k = 40;
long long a = 1LL << k;
cout << a << '\n';
cout << (1 << 30) << '\n';`,
    pitfalls: [
      "1 << 40 é int e estoura, então escreva 1LL << 40.",
      "Deslocar por 64 ou mais é comportamento indefinido.",
    ],
    tags: ["potência de 2", "shift", "deslocamento", "bit"],
    link: `${REF}language/operator_arithmetic`,
    when: "Use para potências de 2 e máscaras com mais de 31 bits.",
    examples: [
      {
        title: "Percorrer todos os subconjuntos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<long long> v = {5, 10, 20};
  for (int m = 0; m < (1 << v.size()); m++) {
    long long s = 0;
    for (int i = 0; i < (int)v.size(); i++)
      if (m >> i & 1) s += v[i];
    cout << s << ' ';
  }
  cout << '\n' << (1LL << 62) << '\n';
}`,
        explain:
          "Cada bit i da máscara m indica se o elemento v[i] entra no subconjunto; para k >= 31, o literal 1 precisa virar 1LL.",
        annotations: [
          { code: "(1 << v.size())", note: "2^3 = 8 máscaras possíveis para 3 elementos." },
          { code: "if (m >> i & 1)", note: "Testa se o bit i está ligado na máscara m." },
          { code: "(1LL << 62)", note: "Sem LL, 1 << 62 causaria overflow/UB em int de 32 bits." },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Bits ligados por deslocamento e máscara de subconjunto",
        caption:
          "Cada 1 << i liga exatamente o bit i (índice 0 à direita); acima do bit 30 use 1LL << i.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "1 << 0", bits: "00000001", highlight: [0], tone: "accent" },
            { label: "1 << 2", bits: "00000100", highlight: [2], tone: "accent" },
            { label: "m = {0,2}", bits: "00000101", highlight: [0, 2], tone: "correct" },
            { label: "1LL << 6", bits: "01000000", highlight: [6], tone: "warning" },
          ],
        },
      },
    ],
    explain:
      "Cada máscara de 3 bits escolhe um subconjunto, e 1 << 3 são as 8 máscaras, na ordem binária. Para o bit 62 é preciso 1LL, e o resultado é cerca de 4,6 · 10^18.",
  },
  {
    id: "numeric_limits",
    title: "numeric_limits",
    signature: "numeric_limits<T>::max(), min(), lowest(), epsilon()",
    example: c`cout << numeric_limits<int>::max() << '\n';
cout << numeric_limits<long long>::min() << '\n';
cout << numeric_limits<double>::lowest() << '\n';`,
    pitfalls: [
      "Para double, min() é o menor positivo, e o mais negativo é lowest().",
      "Funciona dentro de templates, onde INT_MAX não serve para qualquer tipo.",
    ],
    tags: ["limites", "max", "min", "epsilon"],
    link: `${REF}types/numeric_limits`,
    when: "Use em código genérico, quando o tipo é um parâmetro de template.",
    examples: [
      {
        title: "Máximo genérico que serve para qualquer tipo",
        code: c`#include <bits/stdc++.h>
using namespace std;

template <typename T>
T maior(const vector<T>& v) {
  T r = numeric_limits<T>::lowest();
  for (T x : v) r = max(r, x);
  return r;
}

int main() {
  cout << maior<int>({-3, -8}) << ' ' << maior<double>({-2.5, -0.5}) << '\n';
  cout << maior<long long>({}) << '\n';
  cout << numeric_limits<unsigned>::max() << ' ' << numeric_limits<int>::digits << '\n';
}`,
      },
    ],
    explain:
      "lowest() é o menor valor representável de cada tipo, inclusive o negativo de maior módulo do double, ao contrário de min(). Com vetor vazio sobra o próprio lowest do long long. O int tem 31 bits de valor.",
  },
];
