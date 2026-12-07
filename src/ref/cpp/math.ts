import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ math topic. */
export const MATH_META: SectionMeta = {
  summary: "Aritmética modular, divisão inteira exata, raízes e utilitários de <numeric>.",
  intro:
    "Erros silenciosos de matemática em C++ vêm de overflow em somas/produtos intermediários, truncamento de divisão negativa em direção a zero e imprecisão de double perto de 10^18. Prefira fórmulas inteiras puras (teto, módulo não negativo, ajuste de sqrtl) e os utilitários de <numeric> como std::gcd, std::lcm e std::midpoint (disponíveis em C++17/C++20 na World Finals).",
  comparison: {
    caption: "Armadilhas comuns vs. forma segura em C++",
    head: ["Operação", "Armadilha comum", "Forma segura", "Observação"],
    rows: [
      [
        "Teto a / b (a ≥ 0, b > 0)",
        "(int)ceil(a / b)",
        "(a + b - 1) / b",
        "a / b trunca antes do ceil",
      ],
      ["Resto não negativo", "a % m", "((a % m) + m) % m", "Em C++, -7 % 3 == -1"],
      [
        "Raiz inteira até 10^18",
        "(long long)sqrt(x)",
        "sqrtl(x) + laços de ajuste",
        "double perde precisão > 2^53",
      ],
      ["Ponto médio de busca", "(l + r) / 2", "std::midpoint(l, r)", "Evita overflow em l + r"],
    ],
  },
};

/** Section 7: number theory and real-number helpers. */
export const MATH: readonly EntryDraft[] = [
  {
    id: "gcd",
    title: "gcd",
    signature: "gcd(a, b)",
    complexity: "O(log min(a, b))",
    example: c`cout << gcd(12, 18) << ' ' << gcd(0, 7) << ' ';
cout << gcd(-4LL, 6LL) << '\n';`,
    pitfalls: [
      "O __gcd antigo pode devolver negativo com argumentos negativos, e o gcd não.",
      "gcd(0, 0) é 0.",
    ],
    tags: ["mdc", "máximo divisor comum", "euclides"],
    since: "C++17",
    pair: "py/math_gcd",
    link: `${REF}numeric/gcd`,
    when: "Use para simplificar frações, achar o maior bloco comum ou testar se dois números são coprimos.",
    examples: [
      {
        title: "Somar frações e manter o resultado reduzido",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  long long num = 0, den = 1;
  vector<pair<int, int>> f = {{1, 6}, {1, 3}, {3, 4}};
  for (auto [a, b] : f) {
    num = num * b + a * den;
    den *= b;
    long long g = gcd(num, den);
    num /= g, den /= g;
  }
  cout << num << '/' << den << '\n';
  vector<int> v = {84, 126, 210};
  cout << accumulate(v.begin(), v.end(), 0, [](int a, int b) { return gcd(a, b); }) << '\n';
}`,
      },
    ],
    explain:
      "Dividir pelo mdc a cada passo mantém numerador e denominador pequenos: a soma é 5/4. Como gcd(0, x) = x, começar o accumulate em 0 dá o mdc do vetor, 42.",
  },
  {
    id: "lcm",
    title: "lcm",
    signature: "lcm(a, b)",
    complexity: "O(log min(a, b))",
    example: c`cout << lcm(4, 6) << ' ';
long long a = 1e9, b = 1e9 + 7;
cout << a / gcd(a, b) * b << '\n';`,
    pitfalls: [
      "Divida antes de multiplicar (a / gcd * b) e use long long, senão estoura cedo.",
      "O mmc de muitos números cresce rápido e passa de 10^18 sem avisar.",
    ],
    tags: ["mmc", "mínimo múltiplo comum"],
    since: "C++17",
    pair: "py/math_lcm",
    link: `${REF}numeric/lcm`,
    when: "Use para saber quando ciclos de períodos diferentes voltam a coincidir.",
    examples: [
      {
        title: "Próximo encontro de três luzes",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<long long> periodos = {12, 18, 40};
  long long t = 1;
  for (long long p : periodos) t = lcm(t, p);
  cout << t << '\n';
  for (long long p : periodos) cout << t / p << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O mmc acumulado de todos os períodos é o primeiro instante em que todas coincidem, 360. Dividindo por cada período sai o número de ciclos que cada luz completou.",
  },
  {
    id: "powmod",
    title: "Potência modular",
    signature: "long long pw(long long b, long long e, long long m)",
    complexity: "O(log e)",
    example: c`auto pw = [](long long b, long long e, long long m) {
  long long r = 1; b %= m;
  for (; e; e >>= 1, b = b * b % m) if (e & 1) r = r * b % m;
  return r; };
cout << pw(2, 10, 1000) << ' ' << pw(3, 1000000006, 1000000007) << '\n';`,
    pitfalls: [
      "b * b estoura se m passa de cerca de 3 · 10^9, então use __int128 nesse caso.",
      "Reduza a base com b %= m antes do laço.",
    ],
    tags: ["exponenciação rápida", "binpow", "modpow", "mod"],
    pair: "py/pow_mod",
    link: `${REF}language/operator_arithmetic`,
    when: "Use para calcular potências enormes com resto, em contagens e em hashing.",
    examples: [
      {
        title: "Resposta de uma contagem módulo 10^9 + 7",
        code: c`#include <bits/stdc++.h>
using namespace std;

const long long M = 1000000007;

long long pw(long long b, long long e) {
  long long r = 1;
  for (b %= M; e > 0; e >>= 1, b = b * b % M)
    if (e & 1) r = r * b % M;
  return r;
}

int main() {
  cout << pw(2, 10) << '\n';
  long long n = 1000000000000LL;
  long long cadeias = (pw(2, n) - 2 + M) % M;
  cout << (cadeias >= 0 && cadeias < M) << ' ' << pw(10, 9) << ' ' << pw(10, 10) << '\n';
}`,
      },
    ],
    explain:
      "A cada bit do expoente a base é elevada ao quadrado, então mesmo 10^12 leva cerca de 40 passos. 10^9 ainda é menor que o módulo, e 10^10 já volta reduzido.",
    visuals: [
      {
        kind: "steps",
        title: "Exponenciação binária para pw(2, 13, 1000)",
        caption:
          "13 = 1101₂: r multiplica por b apenas nos passos em que o bit menos significativo de e é 1.",
        columns: ["Passo", "e (bin)", "e & 1", "r (mod 1000)", "b próximo"],
        rows: [
          {
            cells: [
              "0 (início)",
              { text: "1101", code: true },
              "1",
              { text: "1 → 2", code: true, tone: "correct" },
              { text: "4", code: true },
            ],
          },
          {
            cells: [
              "1",
              { text: "110", code: true },
              "0",
              { text: "2 (mantém)", code: true, tone: "muted" },
              { text: "16", code: true },
            ],
          },
          {
            cells: [
              "2",
              { text: "11", code: true },
              "1",
              { text: "2 → 32", code: true, tone: "correct" },
              { text: "256", code: true },
            ],
          },
          {
            cells: [
              "3",
              { text: "1", code: true },
              "1",
              { text: "32 → 192", code: true, tone: "correct" },
              { text: "536", code: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "modinv",
    title: "Inverso modular (Fermat)",
    signature: "inv(a) = pw(a, p - 2, p)  // p primo",
    complexity: "O(log p)",
    example: c`const long long P = 1e9 + 7;
auto pw = [&](long long b, long long e) { long long r = 1;
  for (b %= P; e; e >>= 1, b = b * b % P) if (e & 1) r = r * b % P;
  return r; };
long long inv2 = pw(2, P - 2);
cout << inv2 << ' ' << 2 * inv2 % P << '\n';`,
    pitfalls: [
      "Só vale com módulo primo e a não múltiplo de p.",
      "Para módulo que não é primo use o Euclides estendido.",
    ],
    tags: ["divisão modular", "fermat", "mod", "inverso"],
    pair: "py/pow_modinv",
    link: `${REF}language/operator_arithmetic`,
    when: "Use para dividir sob um módulo primo, como em coeficientes binomiais.",
    examples: [
      {
        title: "Binomiais com fatoriais e inversos",
        code: c`#include <bits/stdc++.h>
using namespace std;

const long long P = 1000000007;

long long pw(long long b, long long e) {
  long long r = 1;
  for (; e; e >>= 1, b = b * b % P)
    if (e & 1) r = r * b % P;
  return r;
}

int main() {
  vector<long long> f(101, 1);
  for (int i = 1; i <= 100; i++) f[i] = f[i - 1] * i % P;
  auto C = [&](int n, int k) {
    return f[n] * pw(f[k] * f[n - k] % P, P - 2) % P;
  };
  cout << C(5, 2) << ' ' << C(50, 3) << ' ' << C(100, 50) << '\n';
}`,
      },
    ],
    explain:
      "Pelo teorema de Fermat, x elevado a P - 2 é o inverso de x, então multiplicar por ele equivale a dividir pelo denominador. Os dois primeiros valores são exatos, 10 e 19600, e o último sai reduzido pelo módulo.",
  },
  {
    id: "mod_negative",
    title: "% com negativos",
    signature: "((a % m) + m) % m",
    complexity: "O(1)",
    example: c`cout << -7 % 3 << ' ' << 7 % -3 << '\n';
int a = -7, m = 3;
cout << ((a % m) + m) % m << '\n';`,
    pitfalls: [
      "Em C++ o resto tem o sinal do dividendo, então -7 % 3 dá -1.",
      "Depois de uma subtração no mod, some m antes de tirar o resto.",
    ],
    tags: ["resto", "módulo negativo", "mod"],
    pair: "py/floor_div_mod",
    link: `${REF}language/operator_arithmetic`,
    when: "Use sempre que uma subtração pode deixar o valor negativo antes do resto.",
    examples: [
      {
        title: "Posição numa roda e diferença modular",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long mod(long long a, long long m) {
  return ((a % m) + m) % m;
}

int main() {
  int pos = 0;
  for (int passo : {3, -5, -10, 7}) {
    pos = mod(pos + passo, 8);
    cout << pos << ' ';
  }
  cout << '\n';
  long long M = 1000000007;
  cout << (5 - 9) % M << ' ' << mod(5 - 9, M) << '\n';
}`,
      },
    ],
    explain:
      "O % do C++ mantém o sinal do dividendo. Somar m e tirar o resto de novo leva o valor para 0 a m - 1: a roda de 8 posições nunca fica negativa, e -4 vira 1000000003.",
    visuals: [
      {
        kind: "steps",
        title: "Normalizando a % m para [0, m - 1] com m = 8",
        columns: ["Entrada a", "a % 8", "(a % 8) + 8", "((a % 8) + 8) % 8"],
        rows: [
          { cells: ["3", "3", "11", { text: "3", code: true, tone: "correct" }] },
          {
            cells: [
              "-2",
              { text: "-2", code: true, tone: "wrong" },
              "6",
              { text: "6", code: true, tone: "correct" },
            ],
          },
          {
            cells: [
              "-12",
              { text: "-4", code: true, tone: "wrong" },
              "4",
              { text: "4", code: true, tone: "correct" },
            ],
          },
          { cells: ["-8", "0", "8", { text: "0", code: true, tone: "correct" }] },
        ],
      },
    ],
  },
  {
    id: "isqrt",
    title: "sqrtl e raiz inteira",
    signature: "long long r = sqrtl(x);  // depois ajuste r para cima e para baixo",
    complexity: "O(1)",
    example: c`long long x = 999999999999999999LL;
long long r = sqrtl(x);
while (r * r > x) r--;
while ((r + 1) * (r + 1) <= x) r++;
cout << r << ' ' << (long long)sqrt((double)x) << '\n';`,
    pitfalls: [
      "O sqrt com double erra por 1 perto de 10^18, então sempre ajuste com os dois laços.",
      "(r + 1) * (r + 1) pode estourar quando x chega perto de LLONG_MAX.",
    ],
    tags: ["raiz quadrada", "sqrt", "quadrado perfeito", "isqrt"],
    pair: "py/math_isqrt",
    link: `${REF}numeric/math/sqrt`,
    when: "Use quando precisa da raiz inteira exata de números até 10^18.",
    examples: [
      {
        title: "Quais números são quadrados perfeitos",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long raiz(long long x) {
  long long r = sqrtl(x);
  while (r > 0 && r * r > x) r--;
  while ((r + 1) * (r + 1) <= x) r++;
  return r;
}

int main() {
  long long q = 999999937LL * 999999937LL;
  for (long long x : {q - 1, q, q + 1, 0LL, 50LL}) {
    long long r = raiz(x);
    cout << r << (r * r == x ? "! " : " ");
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "A estimativa em ponto flutuante pode errar por uma unidade, e os dois laços corrigem. Só q e 0 são quadrados perfeitos, marcados com !; q - 1 tem raiz uma unidade menor.",
    visuals: [
      {
        kind: "steps",
        title: "Ajuste de sqrtl(x) perto de 10^18",
        caption:
          "Quando sqrtl(x) erra por ±1 em inteiros grandes, os dois laços while garantem o maior r com r² ≤ x.",
        columns: ["Etapa", "Condição", "Ação", "Resultado"],
        rows: [
          {
            cells: [
              "1. Estimativa",
              { text: "r = sqrtl(x)", code: true },
              "Converte para inteiro",
              "r0 próximo de √x",
            ],
          },
          {
            cells: [
              "2. Se passou",
              { text: "r > 0 && r * r > x", code: true },
              { text: "r--", code: true, tone: "warning" },
              "Garante r² ≤ x",
            ],
          },
          {
            cells: [
              "3. Se faltou",
              { text: "(r + 1) * (r + 1) <= x", code: true },
              { text: "r++", code: true, tone: "correct" },
              "Garante (r + 1)² > x",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "ceil_div",
    title: "Teto de divisão inteira",
    signature: "(a + b - 1) / b  // a >= 0, b > 0",
    complexity: "O(1)",
    example: c`long long a = 7, b = 2;
cout << (a + b - 1) / b << ' ' << a / b << '\n';
cout << -7 / 2 << ' ' << (long long)ceil(7 / 2) << '\n';`,
    pitfalls: [
      "ceil(a / b) com inteiros já divide antes e dá o piso, então use (a + b - 1) / b.",
      "A divisão inteira trunca para zero, então -7 / 2 dá -3 e não -4.",
    ],
    tags: ["arredondar para cima", "teto", "ceil", "divisão"],
    pair: "py/ceil_div",
    link: `${REF}language/operator_arithmetic`,
    when: "Use para saber quantos blocos são necessários para cobrir uma quantidade.",
    examples: [
      {
        title: "Resposta binária sobre o tempo de produção",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long teto(long long a, long long b) {
  return (a + b - 1) / b;
}

int main() {
  cout << teto(10, 3) << ' ' << teto(9, 3) << ' ' << teto(0, 3) << '\n';
  vector<long long> pilhas = {3, 6, 7, 11};
  long long lo = 1, hi = 11;
  while (lo < hi) {
    long long k = (lo + hi) / 2, horas = 0;
    for (long long p : pilhas) horas += teto(p, k);
    if (horas <= 8) hi = k;
    else lo = k + 1;
  }
  cout << lo << '\n';
}`,
      },
    ],
    explain:
      "Somar b - 1 antes de dividir arredonda para cima sem usar double: 4, 3 e 0. Na busca binária, cada pilha exige o teto de p / k horas, e a menor velocidade que cabe em 8 horas é 4.",
    visuals: [
      {
        kind: "steps",
        title: "Comparando a / b vs. (a + b - 1) / b com b = 3",
        columns: ["a", "a / 3 (piso)", "a + 3 - 1", "(a + 2) / 3 (teto)"],
        rows: [
          { cells: ["0", "0", "2", { text: "0", code: true, tone: "correct" }] },
          { cells: ["9", "3", "11", { text: "3", code: true, tone: "correct" }] },
          { cells: ["10", "3", "12", { text: "4", code: true, tone: "accent" }] },
          { cells: ["11", "3", "13", { text: "4", code: true, tone: "accent" }] },
        ],
      },
    ],
  },
  {
    id: "pi",
    title: "numbers::pi e acos(-1)",
    signature: "numbers::pi;  acos(-1.0);",
    complexity: "O(1)",
    example: c`cout << fixed << setprecision(10) << numbers::pi << '\n';
cout << acos(-1.0) << '\n';`,
    pitfalls: ["O M_PI não é padrão e pode não existir em todo compilador."],
    tags: ["pi", "geometria", "constante"],
    since: "C++20",
    link: `${REF}numeric/constants`,
    when: "Use em geometria sempre que precisar de π com toda a precisão do double.",
    examples: [
      {
        title: "Graus, radianos e vértices de um polígono",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  auto rad = [](double g) { return g * numbers::pi / 180; };
  cout << fixed << setprecision(3);
  cout << sin(rad(30)) << ' ' << cos(rad(60)) << '\n';
  for (int i = 0; i < 4; i++) {
    double a = 2 * numbers::pi * i / 4 + numbers::pi / 4;
    cout << '(' << sqrt(2) * cos(a) << ',' << sqrt(2) * sin(a) << ") ";
  }
  cout << '\n';
}`,
      },
    ],
    explain:
      "As funções trigonométricas usam radianos, por isso a conversão: seno de 30 e cosseno de 60 graus valem 0.500. Girando 90 graus a partir de 45 saem os quatro cantos do quadrado de lado 2.",
  },
  {
    id: "atan2_hypot",
    title: "atan2 e hypot",
    signature: "atan2(y, x);  hypot(x, y);",
    complexity: "O(1)",
    example: c`cout << fixed << setprecision(4);
cout << atan2(1.0, 1.0) << ' ' << hypot(3.0, 4.0) << '\n';`,
    pitfalls: [
      "O atan2 recebe o y primeiro e devolve o ângulo em (-pi, pi].",
      "Para comparar distâncias, compare os quadrados em inteiros e evite a raiz.",
    ],
    tags: ["ângulo", "geometria", "distância"],
    link: `${REF}numeric/math/atan2`,
    when: "Use para obter o ângulo de um vetor em qualquer quadrante e o comprimento dele.",
    examples: [
      {
        title: "Ordenar pontos pelo ângulo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<pair<int, int>> p = {{0, -2}, {-3, 0}, {1, 1}, {0, 4}};
  sort(p.begin(), p.end(), [](auto a, auto b) {
    return atan2(a.second, a.first) < atan2(b.second, b.first);
  });
  cout << fixed << setprecision(2);
  for (auto [x, y] : p)
    cout << x << ',' << y << ' ' << atan2(y, x) << ' ' << hypot(x, y) << '\n';
}`,
      },
    ],
    explain:
      "atan2 recebe y antes de x e devolve um ângulo entre -π e π, usando o sinal dos dois para escolher o quadrante. A ordem vai de -90 graus (-1.57) até 180 (3.14).",
  },
  {
    id: "midpoint",
    title: "midpoint",
    signature: "midpoint(l, r)  // média sem overflow",
    complexity: "O(1)",
    example: c`int l = INT_MAX - 4, r = INT_MAX;
cout << midpoint(l, r) << ' ' << midpoint(1, 2) << ' ' << midpoint(2, 1) << '\n';`,
    pitfalls: [
      "Em empates, arredonda sempre na direção do primeiro argumento, então midpoint(1, 2) dá 1 e midpoint(2, 1) dá 2.",
      "Funciona também para ponteiros e números de ponto flutuante sem estourar l + r.",
    ],
    tags: ["midpoint", "ponto médio", "busca binária", "sem overflow", "c++20"],
    since: "C++20",
    link: `${REF}numeric/midpoint`,
    when: "Use em C++20 para a média de dois limites que podem estourar ao serem somados.",
    examples: [
      {
        title: "Busca binária perto do limite do int",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int lo = 2000000000, hi = INT_MAX, passos = 0;
  int alvo = 2100000123;
  while (lo < hi) {
    int m = midpoint(lo, hi);
    if (m >= alvo) hi = m;
    else lo = m + 1;
    passos++;
  }
  cout << lo << ' ' << (passos <= 31) << '\n';
  cout << midpoint(-7, 2) << ' ' << midpoint(2, -7) << '\n';
}`,
      },
    ],
    explain:
      "A soma lo + hi passaria de INT_MAX, mas midpoint calcula a média sem estourar e a busca acha o alvo. Quando a média não é inteira, o arredondamento é em direção ao primeiro argumento.",
    visuals: [
      {
        kind: "annotated",
        title: "Como std::midpoint evita overflow e resolve empates",
        lang: "cpp",
        rows: [
          {
            code: "int m = midpoint(lo, hi);",
            note: "Equivale a lo + (hi - lo) / 2 sem overflow na soma, inclusive quando lo > hi.",
          },
          {
            code: "midpoint(1, 2)  // -> 1",
            note: "Na metade 1.5, arredonda em direção ao primeiro argumento (1).",
          },
          {
            code: "midpoint(2, 1)  // -> 2",
            note: "Invertendo os argumentos, arredonda em direção a 2 — útil em busca binária decrescente.",
          },
          {
            code: "midpoint(-7, 2) // -> -3",
            note: "A média exata é -2.5; indo na direção de -7 resulta em -3.",
          },
        ],
      },
    ],
  },
  {
    id: "clamp",
    title: "clamp",
    signature: "clamp(x, lo, hi)",
    complexity: "O(1)",
    example: c`cout << clamp(-5, 0, 10) << ' ' << clamp(7, 0, 10) << ' ';
cout << clamp(99, 0, 10) << '\n';`,
    pitfalls: [
      "Se lo > hi o comportamento é indefinido.",
      "Os três argumentos precisam ter exatamente o mesmo tipo (por exemplo, todos long long).",
    ],
    tags: ["clamp", "limitar", "intervalo", "min max", "c++17"],
    since: "C++17",
    link: `${REF}algorithm/clamp`,
    when: "Use para prender um valor dentro de um intervalo sem escrever dois ifs.",
    examples: [
      {
        title: "Cursor que não sai da grade",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  int x = 0, y = 0;
  string moves = "LLUURRRRRDDDDD";
  for (char c : moves) {
    x = clamp(x + (c == 'R') - (c == 'L'), 0, 3);
    y = clamp(y + (c == 'D') - (c == 'U'), 0, 3);
  }
  cout << x << ' ' << y << '\n';
  cout << clamp(2.5, 0.0, 1.0) << ' ' << clamp<long long>(-5, 0, 10) << '\n';
}`,
      },
    ],
    explain:
      "Cada movimento é aplicado e depois preso entre 0 e 3, então os passos para fora são ignorados e o cursor termina no canto (3, 3). Os três argumentos precisam ter o mesmo tipo.",
  },
  {
    id: "gcd_vs_builtin_gcd",
    title: "__gcd contra gcd",
    signature: "gcd(a, b)  // C++17, sempre >= 0    __gcd(a, b)  // extensão GCC",
    complexity: "O(log min(|a|, |b|))",
    example: c`cout << __gcd(-12, -18) << ' ' << gcd(-12, -18) << '\n';
cout << gcd(12, 18LL) << '\n';`,
    pitfalls: [
      "__gcd pode devolver número negativo quando um dos argumentos é negativo, enquanto std::gcd sempre devolve valor não negativo.",
      "__gcd exige que os dois argumentos tenham exatamente o mesmo tipo, já std::gcd aceita int com long long.",
    ],
    tags: ["__gcd", "gcd", "mdc", "negativo", "extensão gcc"],
    since: "C++17",
    link: `${REF}numeric/gcd`,
    when: "Consulte quando houver valores negativos ou tipos misturados e for preciso escolher entre as duas funções.",
    examples: [
      {
        title: "Inclinação normalizada de retas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  set<pair<int, int>> inclinacoes;
  vector<pair<int, int>> vetores = {{2, 4}, {-1, -2}, {3, -6}, {-2, 4}, {0, 5}, {0, -1}};
  for (auto [dx, dy] : vetores) {
    int g = gcd(dx, dy);
    dx /= g, dy /= g;
    if (dx < 0 || (dx == 0 && dy < 0)) dx = -dx, dy = -dy;
    inclinacoes.insert({dx, dy});
  }
  for (auto [a, b] : inclinacoes) cout << a << ',' << b << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Como gcd nunca é negativo, dividir por ele preserva os sinais, e um único ajuste escolhe o sentido. Os seis vetores se reduzem a três retas: 0,1, 1,-2 e 1,2.",
  },
  {
    id: "lcm_overflow",
    title: "Overflow em lcm",
    signature: "bool estoura = (a / gcd(a, b)) > lim / b;",
    complexity: "O(log min(a, b))",
    example: c`long long a = 1e10, b = 1e10 + 1, lim = 1e18;
long long g = gcd(a, b);
bool estoura = (a / g) > lim / b;
cout << estoura << ' ' << lcm(12LL, 18LL) << '\n';`,
    pitfalls: [
      "std::lcm(a, b) tem comportamento indefinido se o resultado não couber no tipo comum de a e b.",
      "Ao acumular o mmc de um vetor, compare (cur / gcd(cur, x)) > lim / x antes de multiplicar para cortar cedo.",
    ],
    tags: ["lcm", "overflow", "mmc", "estouro", "limite"],
    since: "C++17",
    link: `${REF}numeric/lcm`,
    when: "Use quando o mmc de vários números pode passar do limite do problema.",
    examples: [
      {
        title: "mmc saturado num teto",
        code: c`#include <bits/stdc++.h>
using namespace std;

long long mmcLimitado(long long a, long long b, long long lim) {
  long long q = a / gcd(a, b);
  if (q > lim / b) return lim + 1;
  return q * b;
}

int main() {
  const long long lim = 1000000000000000000LL;
  long long t = 1;
  for (int i = 1; i <= 60; i++) {
    t = mmcLimitado(t, i, lim);
    if (t > lim) {
      cout << "passou em i = " << i << '\n';
      break;
    }
    if (i % 10 == 0) cout << i << ": " << t << '\n';
  }
}`,
      },
    ],
    explain:
      "A divisão vem antes da multiplicação, e comparar q com lim / b detecta o estouro sem causá-lo. O mmc de 1 a 40 ainda cabe, e pouco depois passa de 10^18.",
  },
];
