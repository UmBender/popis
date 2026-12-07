import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ GNU extensions topic. */
export const GNU_META: SectionMeta = {
  summary:
    "Extensões do GCC e libstdc++: __int128, rope, _Find_first, __builtin_* e #pragma GCC target.",
  intro:
    'Estes recursos são extensões do GCC/libstdc++ (__gnu_cxx, __builtin_* e #pragma GCC target), fora do padrão ISO C++. A maioria funciona no juiz da World Finals (GCC em x86_64/64 bits), mas depende do compilador e das flags do juiz: __int128 exige arquitetura 64 bits e #pragma GCC target("avx2") pode falhar com SIGILL em CPUs antigas.',
  comparison: {
    caption: "Extensões GNU mais usadas e suas condições",
    head: ["Extensão", "O que resolve", "Dependência / risco"],
    rows: [
      ["__int128", "Inteiros até ~1.7·10^38 sem BigInt", "Exige alvo 64 bits; sem cout/cin direto"],
      [
        "__builtin_mul_overflow",
        "Detectar estouro sem UB",
        "GCC/Clang; alternativa portátil a __int128 em checagens",
      ],
      [
        "bitset::_Find_first / _Find_next",
        "Pular palavras zeradas de bitset",
        "Extensão libstdc++ (não existe na libc++)",
      ],
      [
        "__gnu_cxx::rope",
        "Inserir/fatiar em O(log n) e cópia O(1)",
        "Extensão libstdc++; mais lenta que treap manual",
      ],
      [
        '#pragma GCC target("avx2,popcnt")',
        "Vetorização SIMD e popcnt em hardware",
        "Juízes podem bloquear pragmas ou CPU não ter AVX2",
      ],
    ],
  },
};

/** Section 10: GCC/libstdc++ extensions beyond the C++ standard. */
export const GNU: readonly EntryDraft[] = [
  {
    id: "rope",
    title: "rope (__gnu_cxx)",
    signature: "__gnu_cxx::rope<T> r;  r.insert(i, x);  r.erase(i, len);  r.substr(i, len);",
    complexity: [
      ["insert / erase / substr / r[i]", "O(log n)"],
      ["cópia persistente (auto old = r)", "O(1)"],
    ],
    example: c`#include <ext/rope>
__gnu_cxx::rope<char> r("abcdef");
auto old = r;
r.erase(1, 2);
r.insert(2, "XY");
cout << r.substr(1, 4) << ' ' << old << '\n';`,
    pitfalls: [
      "Costuma ser cerca de 2x mais lenta que uma treap implícita escrita à mão e lida mal com mudar um elemento só por índice.",
      "Para strings também existe __gnu_cxx::crope (atalho para rope<char>), e o segundo argumento de erase e substr é o tamanho.",
    ],
    tags: ["rope", "crope", "persistente", "treap", "bloco", "__gnu_cxx"],
    link: "https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html",
    when: "Quando você precisa inserir, apagar ou fatiar no meio de uma sequência longa muitas vezes (editor de texto, mover blocos), ou guardar versões antigas dela sem copiar tudo.",
    examples: [
      {
        title: "Editar no meio e guardar a versão antiga",
        code: c`#include <bits/stdc++.h>
#include <ext/rope>
using namespace std;
using namespace __gnu_cxx;

int main() {
  rope<char> r("abcdef");
  rope<char> old = r;              // cópia persistente: O(1)
  r.insert(2, "XY");               // abXYcdef
  r.erase(0, 1);                   // bXYcdef
  cout << r << ' ' << r.substr(1, 3) << ' ' << old << '\n';
  r = r.substr(1, 3) + old;        // concatenar também é O(log n)
  cout << r << ' ' << r.size() << '\n';
}`,
      },
      {
        title: "Histórico de versões e troca de blocos",
        code: c`#include <bits/stdc++.h>
#include <ext/rope>
using namespace std;
using namespace __gnu_cxx;

int main() {
  crope s("abcdefgh");
  vector<crope> v = {s};           // v[0] é a versão original
  s.erase(2, 3);
  v.push_back(s);
  s.insert(1, "--");
  v.push_back(s);
  for (const crope& x : v) cout << x << ' ';
  cout << '\n';
  crope t = v[0].substr(2, 3) + v[0].substr(0, 2) + v[0].substr(5, 3);
  cout << t << '\n';
}`,
      },
    ],
    explain:
      "O rope guarda a string como uma árvore balanceada de blocos: as folhas têm pedaços de texto e os nós internos só dizem como concatená-los. Inserir, apagar e fatiar cortam e religam a árvore em vez de mover os caracteres, por isso custam O(log n), contra O(n) da std::string. Os nós não são alterados no lugar, então a cópia (= r) só duplica o ponteiro da raiz em O(1) e as versões antigas seguem válidas. Na saída, old continua abcdef depois das edições em r, e no segundo exemplo cada versão guardada em v mostra o texto de quando foi salva.",
    visuals: [
      {
        kind: "steps",
        title: "Persistência O(1) e edições O(log n) em rope",
        caption:
          "Copiar r para old compartilha os nós imutáveis da árvore; alterações em r criam apenas o caminho modificado.",
        columns: ["Operação", "r", "old", "Custo"],
        rows: [
          { cells: ['rope<char> r("abcdef");', { text: '"abcdef"', code: true }, "—", "O(n)"] },
          {
            cells: [
              "auto old = r;",
              { text: '"abcdef"', code: true },
              { text: '"abcdef"', code: true, tone: "correct" },
              "O(1)",
            ],
          },
          {
            cells: [
              'r.insert(2, "XY");',
              { text: '"abXYcdef"', code: true },
              { text: '"abcdef"', code: true, tone: "correct" },
              "O(log n)",
            ],
          },
          {
            cells: [
              "r.erase(0, 1);",
              { text: '"bXYcdef"', code: true },
              { text: '"abcdef"', code: true, tone: "correct" },
              "O(log n)",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "bitset_find_first",
    title: "bitset::_Find_first e _Find_next",
    signature: "for (size_t i = b._Find_first(); i < b.size(); i = b._Find_next(i))",
    complexity: "O(N / 64 + bits ligados)",
    example: c`bitset<16> b("01001010");
for (size_t i = b._Find_first(); i < b.size(); i = b._Find_next(i))
  cout << i << ' ';
cout << '\n';`,
    pitfalls: [
      "Quando não há mais bit ligado, ambos devolvem b.size(), então pare o laço em i < b.size().",
      "São extensões da libstdc++ (GCC), não fazem parte do padrão ISO C++.",
    ],
    tags: ["find first", "_find_first", "_find_next", "bitset", "bits ligados", "iterar bitset"],
    link: `${REF}utility/bitset`,
    when: "Use para percorrer só os bits ligados de um bitset grande.",
    examples: [
      {
        title: "Crivo e os primeiros primos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  bitset<100> primo;
  primo.set();
  primo[0] = primo[1] = 0;
  for (size_t i = primo._Find_first(); i < 10; i = primo._Find_next(i))
    for (size_t j = i * i; j < 100; j += i) primo[j] = 0;
  cout << primo.count() << '\n';
  for (size_t i = primo._Find_next(80); i < primo.size(); i = primo._Find_next(i))
    cout << i << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "_Find_first dá o primeiro bit ligado e _Find_next o seguinte depois de uma posição, devolvendo size() quando acaba. O salto é de uma palavra de 64 bits por vez. Há 25 primos abaixo de 100, e os maiores que 80 são 83, 89 e 97.",
    visuals: [
      {
        kind: "diagram",
        title: 'Saltando bits desligados em bitset<8>("01001010")',
        caption:
          "_Find_first() vai direto ao índice 1; _Find_next(1) salta para 3 e _Find_next(3) para 6.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "bitset", bits: "01001010", highlight: [6, 3, 1], tone: "accent" },
            { label: "first=1", bits: "00000010", highlight: [1], tone: "correct" },
            { label: "next(1)=3", bits: "00001000", highlight: [3], tone: "correct" },
            { label: "next(3)=6", bits: "01000000", highlight: [6], tone: "correct" },
          ],
        },
      },
    ],
  },
  {
    id: "builtin_parity_ffs",
    title: "__builtin_parity e __builtin_ffs",
    signature:
      "__builtin_parity(x);  __builtin_parityll(x);  __builtin_ffs(x);  __builtin_ffsll(x);",
    complexity: "O(1)",
    example: c`cout << __builtin_parity(0b1011) << ' ' << __builtin_parityll(3LL << 40) << '\n';
cout << __builtin_ffs(0) << ' ' << __builtin_ffs(12) << ' ';
cout << __builtin_ffsll(1LL << 40) << '\n';`,
    pitfalls: [
      "__builtin_ffs é indexado em 1 e devolve 0 para x = 0, ao contrário de __builtin_ctz que é indefinido em zero.",
      "Com long long use sempre o sufixo ll, senão apenas os 32 bits baixos são inspecionados.",
    ],
    tags: ["paridade", "parity", "ffs", "primeiro bit", "builtin", "ll"],
    link: `${REF}numeric/countr_zero`,
    when: "Use para a paridade da contagem de bits ou a posição, a partir de 1, do bit mais baixo.",
    examples: [
      {
        title: "Sinais na inclusão e exclusão",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> d = {2, 3, 5};
  int n = 100, total = 0;
  for (int m = 1; m < 8; m++) {
    int prod = 1;
    for (int r = m; r; r &= r - 1) prod *= d[__builtin_ffs(r) - 1];
    total += (__builtin_parity(m) ? 1 : -1) * (n / prod);
  }
  cout << total << '\n';
}`,
      },
    ],
    explain:
      "__builtin_parity vale 1 quando há um número ímpar de bits, o que dá o sinal de cada termo. __builtin_ffs menos 1 é o índice do divisor escolhido. De 1 a 100, 74 números são divisíveis por 2, 3 ou 5.",
  },
  {
    id: "builtin_expect",
    title: "__builtin_expect e [[likely]]",
    signature: "if (__builtin_expect(cond, 1)) { ... }  // ou [[likely]] / [[unlikely]]",
    complexity: "O(1), dica para o layout de desvios do compilador",
    example: c`int x = 5, s = 0;
for (int i = 0; i < 10; i++) {
  if (__builtin_expect(i != x, 1)) s += i;
}
if (s > 0) [[likely]] cout << s << '\n';`,
    pitfalls: [
      "No C++20 prefira [[likely]] e [[unlikely]], que são padrão e mais legíveis que __builtin_expect.",
      "Errar a previsão piora o desempenho, então só marque casos realmente raros em laços quentes.",
    ],
    tags: ["branch prediction", "likely", "unlikely", "otimização", "builtin"],
    since: "C++20",
    link: `${REF}language/attributes/likely`,
    when: "Use só em laços muito quentes em que um desvio quase nunca acontece.",
    examples: [
      {
        title: "Marcar o caso raro como improvável",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  long long soma = 0, raros = 0;
  for (int i = 1; i <= 1000000; i++) {
    if (i % 100000 == 0) [[unlikely]] {
      raros++;
      continue;
    }
    if (__builtin_expect(i > 0, 1)) soma += i;
  }
  cout << raros << ' ' << soma << '\n';
}`,
      },
    ],
    explain:
      "As dicas só orientam o arranjo do código de máquina, e o resultado é o mesmo sem elas. Dez múltiplos de 100000 caem no caso raro, e o resto é somado.",
  },
  {
    id: "print_int128",
    title: "Imprimir __int128 (com negativos e 0)",
    signature: "string to_str(__int128 x)  // trata 0 e sinal",
    complexity: "O(dígitos), no máximo 39 dígitos",
    example: c`auto to_str = [](__int128 x) {
  if (x == 0) return string("0");
  string s; bool neg = x < 0; if (neg) x = -x;
  while (x > 0) s += char('0' + x % 10), x /= 10;
  if (neg) { s += '-'; } reverse(s.begin(), s.end()); return s; };
cout << to_str(-(__int128)1e18 * 1000) << ' ' << to_str(0) << '\n';`,
    pitfalls: [
      "Negar o menor valor de __int128 (-2^127) causa overflow, então converta para unsigned __int128 se puder atingir o limite.",
      "Trate x == 0 à parte para não imprimir uma string vazia.",
    ],
    tags: ["__int128", "imprimir", "int128", "negativo", "128 bits"],
    link: `${REF}language/types`,
    when: "Use quando a resposta é um __int128 e precisa aparecer na saída.",
    examples: [
      {
        title: "Ler e escrever __int128",
        code: c`#include <bits/stdc++.h>
using namespace std;

__int128 ler(const string& s) {
  __int128 x = 0;
  for (char c : s)
    if (c != '-') x = x * 10 + (c - '0');
  return s[0] == '-' ? -x : x;
}

string str(__int128 x) {
  if (x == 0) return "0";
  bool neg = x < 0;
  string s;
  for (; x != 0; x /= 10) s += char('0' + abs(int(x % 10)));
  if (neg) s += '-';
  return {s.rbegin(), s.rend()};
}

int main() {
  __int128 a = ler("-123456789012345678901234567890");
  cout << str(a) << '\n' << str(a * -1000) << ' ' << str(a - a) << '\n';
}`,
      },
    ],
    explain:
      "Os dígitos são acumulados e depois extraídos do fim para o começo. Usar o valor absoluto de cada resto evita negar o número inteiro, o que estouraria no mínimo do tipo.",
    visuals: [
      {
        kind: "annotated",
        title: "Conversão segura de __int128 para string",
        lang: "cpp",
        rows: [
          {
            code: 'if (x == 0) return "0";',
            note: "Trata zero à parte porque o laço x != 0 não executaria nenhuma iteração.",
          },
          {
            code: "for (; x != 0; x /= 10) s += char('0' + abs(int(x % 10)));",
            note: "Extrai dígitos pelo resto sem negar x inteiro, evitando UB caso x seja -2^127.",
          },
          {
            code: "if (neg) s += '-';",
            note: "Adiciona o sinal no fim antes de inverter os caracteres.",
          },
        ],
      },
    ],
  },
  {
    id: "pragma_target",
    title: "#pragma GCC target (AVX2 e popcnt)",
    signature: c`#pragma GCC target("avx2,popcnt")`,
    complexity: "habilita instruções SIMD e popcnt em hardware",
    example: c`#pragma GCC target("avx2,popcnt")
vector<int> a(1000, 3), b(1000, 4);
long long dot = 0;
for (int i = 0; i < 1000; i++) dot += a[i] * b[i];
cout << dot << '\n';`,
    pitfalls: [
      "Se o processador do juiz não suportar AVX2 o programa morre com SIGILL (Illegal Instruction), e alguns juízes bloqueiam pragmas de alvo.",
      "Coloque antes de todos os includes para que a STL e o bitset também usem popcnt em hardware.",
    ],
    tags: ["pragma", "avx2", "popcnt", "simd", "vetorização", "target"],
    link: `${REF}preprocessor/impl`,
    when: "Use para deixar o compilador usar instruções AVX2 e popcnt em laços pesados, se o juiz suportar.",
    examples: [
      {
        title: "Contar bits de muitos blocos",
        code: c`#pragma GCC target("avx2,popcnt")
#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<unsigned long long> v(100000);
  for (size_t i = 0; i < v.size(); i++) v[i] = i;
  long long total = 0;
  for (auto x : v) total += __builtin_popcountll(x);
  cout << total << '\n';
}`,
      },
    ],
    explain:
      "Com popcnt habilitado, cada __builtin_popcountll vira uma única instrução. A pragma muda só a velocidade: a soma dos bits ligados de 0 a 99999 é a mesma sem ela. Em máquina sem a instrução, o programa para com erro.",
  },
  {
    id: "builtin_overflow",
    title: "__builtin_mul_overflow e add_overflow",
    signature: "bool estoura = __builtin_mul_overflow(a, b, &res);",
    complexity: "O(1)",
    example: c`long long res = 0, ok = 0;
bool ov1 = __builtin_mul_overflow(10000000000LL, 10000000000LL, &res);
bool ov2 = __builtin_add_overflow(LLONG_MAX, 1LL, &res);
bool ov3 = __builtin_mul_overflow(123456LL, 789LL, &ok);
cout << ov1 << ' ' << ov2 << ' ' << ov3 << ' ' << ok << '\n';`,
    pitfalls: [
      "Devolve true quando o resultado exato não cabe no tipo de res, evitando comportamento indefinido de overflow com sinal.",
      "Útil em busca binária, potências e mmc quando não se quer recorrer a __int128.",
    ],
    tags: ["overflow", "checked", "multiplicação segura", "builtin", "estouro"],
    link: `${REF}language/operator_arithmetic`,
    when: "Use para detectar estouro numa soma ou multiplicação sem fazer a conta em 128 bits.",
    examples: [
      {
        title: "Potência que satura",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  long long r = 1;
  int e = 0;
  while (true) {
    long long prox;
    if (__builtin_mul_overflow(r, 7LL, &prox)) break;
    r = prox;
    e++;
  }
  cout << e << ' ' << r << '\n';
  int s;
  cout << __builtin_add_overflow(INT_MAX, 1, &s) << ' ' << (s == INT_MIN) << '\n';
}`,
      },
    ],
    explain:
      "A função devolve verdadeiro quando o resultado não cabe no tipo de destino, e o laço para na última potência de 7 que cabe, a 22ª. No estouro, o destino fica com o valor que deu a volta.",
    visuals: [
      {
        kind: "annotated",
        title: "Multiplicação segura com __builtin_mul_overflow",
        lang: "cpp",
        rows: [
          {
            code: "long long prox;",
            note: "O tipo da variável de saída define o intervalo verificado pelo builtin.",
          },
          {
            code: "if (__builtin_mul_overflow(r, 7LL, &prox)) break;",
            note: "Retorna true se r * 7 não couber em long long, sem causar comportamento indefinido.",
          },
          {
            code: "r = prox;",
            note: "Só atualiza r quando não houve estouro.",
          },
        ],
      },
    ],
  },
];
