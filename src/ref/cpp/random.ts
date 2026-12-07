import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ random and timing topic. */
export const RANDOM_META: SectionMeta = {
  summary:
    "Geradores mt19937, distribuições uniformes, shuffle e corte por tempo com steady_clock.",
  intro:
    "Em maratona, evite rand() e random_shuffle (removido no C++17): use mt19937 ou mt19937_64 semeados com steady_clock (para aleatoriedade) ou semente fixa (para reproduzir testes), junto de uniform_int_distribution e std::shuffle. Para heurísticas com limite de tempo, meça com chrono::steady_clock.",
  comparison: {
    caption: "Ferramentas de aleatoriedade e relógio",
    head: ["Ferramenta", "Intervalo / saída", "Uso principal", "Cuidado"],
    rows: [
      [
        "mt19937 / mt19937_64",
        "32 ou 64 bits sem sinal",
        "Motor determinístico rápido",
        "Não usar rand() nem random_device se quiser reprodutibilidade",
      ],
      [
        "uniform_int_distribution(l, r)",
        "Inteiro fechado [l, r]",
        "Sortear índices ou pesos sem viés",
        "rng() % n enviesa quando n não divide 2^32",
      ],
      [
        "uniform_real_distribution(a, b)",
        "Real semiaberto [a, b)",
        "Monte Carlo e simulated annealing",
        "O extremo b nunca é retornado",
      ],
      [
        "chrono::steady_clock",
        "Tempo monotônico",
        "Corte de busca por tempo",
        "Consultar a cada iteração encarece; cheque em lotes",
      ],
    ],
  },
};

/** Section 8: random numbers and the clock. */
export const RANDOM: readonly EntryDraft[] = [
  {
    id: "mt19937",
    title: "mt19937",
    signature: "mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());",
    complexity: "O(1) por número",
    example: c`mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
mt19937_64 fixo(42);
cout << fixo() % 1000 << '\n';
cout << (rng() % 6 + 1 <= 6) << '\n';`,
    pitfalls: [
      "O rand() no Windows só vai até 32767 e é previsível, então use mt19937.",
      "Seed fixa deixa a solução hackeável no Codeforces, então use o relógio.",
    ],
    tags: ["aleatório", "random", "gerador", "seed"],
    since: "C++11",
    link: `${REF}numeric/random/mersenne_twister_engine`,
    when: "Use no lugar do rand() em soluções aleatorizadas e em geradores de teste.",
    examples: [
      {
        title: "Gerador de casos reproduzível por semente",
        code: c`#include <bits/stdc++.h>
using namespace std;

vector<int> caso(unsigned semente, int n) {
  mt19937 rng(semente);
  vector<int> v(n);
  for (int& x : v) x = rng() % 100;
  return v;
}

int main() {
  cout << (caso(5, 8) == caso(5, 8)) << ' ' << (caso(5, 8) == caso(6, 8)) << '\n';
  mt19937 padrao;
  padrao.discard(9999);
  cout << padrao() << '\n';
}`,
      },
    ],
    explain:
      "A mesma semente gera sempre a mesma sequência, o que permite repetir um caso que falhou. O padrão fixa que o décimo milésimo número do mt19937 com a semente padrão é 4123659995.",
  },
  {
    id: "uniform_int_distribution",
    title: "uniform_int_distribution",
    signature: "uniform_int_distribution<int> d(l, r);  d(rng)  // em [l, r]",
    complexity: "O(1) por número",
    example: c`mt19937 rng(7);
uniform_int_distribution<int> d(1, 6);
int ok = 1;
for (int i = 0; i < 100; i++) { int x = d(rng); ok &= (1 <= x && x <= 6); }
cout << ok << '\n';`,
    pitfalls: [
      "O intervalo é fechado [l, r], diferente de rng() % n.",
      "A sequência pode mudar entre bibliotecas, então não grave saídas que dependem dela.",
    ],
    tags: ["aleatório", "intervalo", "dado", "distribuição"],
    link: `${REF}numeric/random/uniform_int_distribution`,
    when: "Use para sortear inteiros num intervalo fechado sem o viés do operador %.",
    examples: [
      {
        title: "Árvore aleatória para testar uma solução",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  mt19937 rng(123);
  int n = 8;
  vector<pair<int, int>> arestas;
  for (int v = 1; v < n; v++) {
    uniform_int_distribution<int> pai(0, v - 1);
    arestas.push_back({pai(rng), v});
  }
  bool ok = true;
  for (auto [p, v] : arestas) ok &= p >= 0 && p < v;
  cout << arestas.size() << ' ' << ok << '\n';
  uniform_int_distribution<int> um(4, 4);
  cout << um(rng) << '\n';
}`,
      },
    ],
    explain:
      "Ligar cada vértice a um anterior sorteado sempre forma uma árvore com n - 1 arestas. Os dois extremos do intervalo são incluídos, então de 4 a 4 só pode sair 4.",
    visuals: [
      {
        kind: "annotated",
        title: "Sorteio uniforme em [l, r] sem viés de módulo",
        lang: "cpp",
        rows: [
          {
            code: "mt19937 rng(123);",
            note: "Semente fixa reproduz exatamente o mesmo caso em qualquer execução local.",
          },
          {
            code: "uniform_int_distribution<int> pai(0, v - 1);",
            note: "Intervalo fechado [0, v - 1]: nunca sai v e todos os valores têm a mesma probabilidade.",
          },
          {
            code: "arestas.push_back({pai(rng), v});",
            note: "Cada vértice v ≥ 1 escolhe um pai < v, garantindo uma árvore conectada sem ciclos.",
          },
        ],
      },
    ],
  },
  {
    id: "uniform_real_distribution",
    title: "uniform_real_distribution",
    signature: "uniform_real_distribution<double> d(a, b);  d(rng)  // em [a, b)",
    complexity: "O(1) por número",
    example: c`mt19937 rng(3);
uniform_real_distribution<double> d(0, 1);
double x = d(rng);
cout << (0 <= x && x < 1) << '\n';`,
    pitfalls: ["O intervalo é semiaberto [a, b), então b nunca sai."],
    tags: ["aleatório", "real", "double", "simulated annealing"],
    link: `${REF}numeric/random/uniform_real_distribution`,
    when: "Use para sortear reais num intervalo, como em estimativas de Monte Carlo.",
    examples: [
      {
        title: "Estimar π sorteando pontos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  mt19937 rng(2026);
  uniform_real_distribution<double> d(-1.0, 1.0);
  int dentro = 0, total = 200000;
  for (int i = 0; i < total; i++) {
    double x = d(rng), y = d(rng);
    dentro += x * x + y * y <= 1;
  }
  double pi = 4.0 * dentro / total;
  cout << (fabs(pi - 3.14159) < 0.05) << '\n';
  cout << fixed << setprecision(1) << pi << '\n';
}`,
      },
    ],
    explain:
      "A fração de pontos do quadrado que cai no círculo tende a π / 4. Com 200 mil sorteios o erro é pequeno, e a estimativa arredondada para uma casa é 3.1.",
  },
  {
    id: "shuffle",
    title: "shuffle",
    signature: "shuffle(v.begin(), v.end(), rng);",
    complexity: "O(n)",
    example: c`mt19937 rng(1);
vector<int> v = {1, 2, 3, 4, 5};
shuffle(v.begin(), v.end(), rng);
cout << accumulate(v.begin(), v.end(), 0) << ' ' << v.size() << '\n';`,
    pitfalls: ["O random_shuffle foi removido no C++17, então use shuffle com um mt19937."],
    tags: ["embaralhar", "aleatório", "permutação aleatória"],
    link: `${REF}algorithm/random_shuffle`,
    when: "Use para embaralhar a entrada antes de um algoritmo sensível à ordem, como um quickselect.",
    examples: [
      {
        title: "Quickselect com a ordem embaralhada",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v(1000);
  iota(v.begin(), v.end(), 0);
  mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
  shuffle(v.begin(), v.end(), rng);
  cout << is_sorted(v.begin(), v.end()) << ' ';
  int k = 250, l = 0, r = v.size();
  while (r - l > 1) {
    int p = v[l + rng() % (r - l)];
    auto a = partition(v.begin() + l, v.begin() + r, [p](int x) { return x < p; });
    auto b = partition(a, v.begin() + r, [p](int x) { return x == p; });
    if (k < a - v.begin()) r = a - v.begin();
    else if (k >= b - v.begin()) l = b - v.begin();
    else l = k, r = k + 1;
  }
  cout << v[l] << '\n';
}`,
      },
    ],
    explain:
      "shuffle produz uma permutação aleatória, e a chance de 1000 elementos continuarem em ordem é desprezível. O quickselect devolve o elemento de posição 250, que é 250 para qualquer embaralhamento.",
  },
  {
    id: "time_cutoff",
    title: "Cortar a busca pelo relógio",
    signature: "auto t0 = chrono::steady_clock::now();",
    complexity: "O(1) por consulta",
    example: c`auto t0 = chrono::steady_clock::now();
auto passou = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
long long it = 0;
while (passou() < 0.05) it++;
cout << (it > 0) << '\n';`,
    pitfalls: [
      "Deixe folga grande, porque o juiz é mais lento que sua máquina e conta o tempo total.",
      "Consultar o relógio a cada iteração é caro, então olhe a cada 1000 iterações.",
    ],
    tags: ["tempo", "relógio", "chrono", "heurística", "timer"],
    pair: "py/perf_counter_cutoff",
    link: `${REF}chrono/steady_clock`,
    when: "Use em heurísticas e buscas aleatórias que devem parar antes do limite de tempo.",
    examples: [
      {
        title: "Melhorar uma resposta até o tempo acabar",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  auto inicio = chrono::steady_clock::now();
  mt19937 rng(1);
  vector<int> w = {31, 27, 22, 19, 15, 11, 8, 6, 5, 3};
  int total = accumulate(w.begin(), w.end(), 0), melhor = total;
  while (chrono::steady_clock::now() - inicio < 100ms) {
    int s = 0, m = rng() % 1024;
    for (int i = 0; i < 10; i++)
      if (m >> i & 1) s += w[i];
    melhor = min(melhor, abs(total - 2 * s));
  }
  cout << total << ' ' << melhor << '\n';
}`,
      },
    ],
    explain:
      "A busca testa divisões aleatórias e guarda a menor diferença entre as duas partes, parando depois de 100 ms. Em tanto tempo todas as 1024 máscaras são visitadas, e a diferença mínima para a soma 147 é 1.",
    visuals: [
      {
        kind: "annotated",
        title: "Padrão de corte por tempo com folga para o juiz",
        lang: "cpp",
        rows: [
          {
            code: "auto inicio = chrono::steady_clock::now();",
            note: "Use steady_clock (monotônico), nunca system_clock, para medir tempo decorrido.",
          },
          {
            code: "while (chrono::steady_clock::now() - inicio < 100ms)",
            note: "Em laços muito rápidos, cheque o relógio a cada ~1000 iterações para reduzir syscall overhead.",
          },
          {
            code: "melhor = min(melhor, abs(total - 2 * s));",
            note: "Guarde sempre a melhor resposta encontrada até o momento antes de encerrar.",
          },
        ],
      },
    ],
  },
];
