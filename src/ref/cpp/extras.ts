import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for the C++ extras topic. */
export const EXTRAS_META: SectionMeta = {
  summary:
    "Depuração local (-D_GLIBCXX_DEBUG, sanitizers, dbg), lambdas recursivas e views do C++20/C++23.",
  intro:
    "Este tópico reúne ferramentas de uso apenas local para depuração (-D_GLIBCXX_DEBUG, -fsanitize=address,undefined e a macro dbg) — nunca envie flags de debug ou sanitizers na submissão — além de utilitários como lambdas recursivas (C++14) e ranges. Atenção à versão do juiz: views::iota e views::filter são C++20, mas recursos de C++23 como views::enumerate e views::zip não existem na World Finals (WF).",
  comparison: {
    caption: "Ferramentas de depuração local vs. recursos de linguagem",
    head: ["Recurso", "Onde usar", "O que detecta / entrega", "Status na WF"],
    rows: [
      [
        "-D_GLIBCXX_DEBUG",
        "Apenas local (nunca submeter)",
        "Índices fora do limite e iteradores inválidos na STL",
        "Desativado na submissão",
      ],
      [
        "-fsanitize=address,undefined",
        "Apenas local (nunca submeter)",
        "Buffer overflow, use-after-free, signed overflow, shift inválido",
        "Desativado na submissão",
      ],
      [
        "dbg(x) com #ifdef LOCAL",
        "Local (inócuo se protegido)",
        "Imprime expressão e valor no cerr",
        "Zero custo com -DLOCAL fora",
      ],
      [
        "Lambda recursiva (auto&& self)",
        "Submissão (C++14+)",
        "DFS/DP recursivo local mais rápido que std::function",
        "Disponível (C++14+)",
      ],
      [
        "views::enumerate / views::zip",
        "Apenas juízes C++23",
        "Iteração com índice ou múltiplos vetores",
        "Indisponível na WF (C++20)",
      ],
    ],
  },
};

/** Section 11: debugging aids, pragmas and the newer standard library. */
export const EXTRAS: readonly EntryDraft[] = [
  {
    id: "pragma_optimize",
    title: "#pragma GCC optimize",
    signature: c`#pragma GCC optimize("O3,unroll-loops")`,
    example: c`#pragma GCC optimize("O3,unroll-loops")
long long s = 0;
for (int i = 1; i <= 1000; i++) s += i;
cout << s << '\n';`,
    pitfalls: [
      "Coloque antes de todos os includes, senão não vale para a biblioteca.",
      c`Um #pragma GCC target("avx2") dá erro de execução se a máquina do juiz não tiver a instrução.`,
    ],
    tags: ["otimizar", "o3", "avx2", "pragma", "velocidade"],
    link: `${REF}preprocessor/impl`,
    when: "Use quando o juiz compila com pouca otimização e um laço simples está no limite.",
    examples: [
      {
        title: "Laço quente com pragmas no topo",
        code: c`#pragma GCC optimize("O3,unroll-loops")
#include <bits/stdc++.h>
using namespace std;

int main() {
  const int n = 4096;
  static int a[n];
  for (int i = 0; i < n; i++) a[i] = i % 7;
  long long s = 0;
  for (int rep = 0; rep < 1000; rep++)
    for (int i = 0; i < n; i++) s += a[i];
  cout << s << '\n';
}`,
      },
    ],
    explain:
      "A pragma antes dos includes pede O3 e desenrolamento de laços para o arquivo todo. A soma não muda, só o tempo para calculá-la.",
  },
  {
    id: "assert",
    title: "assert",
    signature: "assert(condição);",
    example: c`#include <cassert>
int n = 5;
assert(n > 0 && "n precisa ser positivo");
cout << "passou\n";`,
    pitfalls: [
      "O bits/stdc++.h do g++ 16 já não traz o <cassert>, então inclua à mão para não depender da versão.",
      "No juiz um assert falho vira erro de execução (RTE), o que ajuda a separar WA de bug.",
      "Com -DNDEBUG os asserts somem, então não coloque efeito colateral dentro.",
    ],
    tags: ["verificar", "debug", "rte", "invariante"],
    link: `${REF}error/assert`,
    when: "Use para checar invariantes enquanto depura, e para provocar um erro de execução de propósito.",
    examples: [
      {
        title: "Conferir pré e pós-condições",
        code: c`#include <bits/stdc++.h>
#include <cassert>
using namespace std;

int busca(const vector<int>& v, int x) {
  assert(is_sorted(v.begin(), v.end()));
  int i = lower_bound(v.begin(), v.end(), x) - v.begin();
  assert(i == (int)v.size() || v[i] >= x);
  return i;
}

int main() {
  cout << busca({1, 4, 9}, 5) << ' ' << busca({1, 4, 9}, 100) << '\n';
}`,
      },
    ],
    explain:
      "Cada assert aborta o programa se a condição for falsa. Aqui todas valem e saem só as posições 2 e 3. Compilando com -DNDEBUG as checagens somem.",
  },
  {
    id: "glibcxx_debug",
    title: "-D_GLIBCXX_DEBUG",
    signature: "g++ -D_GLIBCXX_DEBUG sol.cpp  // ou #define antes dos includes",
    example: c`#define _GLIBCXX_DEBUG
vector<int> v(3);
cout << v.size() << '\n';`,
    pitfalls: [
      "Com ele, v[i] fora do tamanho para o programa com uma mensagem em vez de seguir com lixo.",
      "Deixa o programa muito mais lento, então use só para testar e nunca na submissão.",
    ],
    tags: ["debug", "depuração", "fora do limite", "sanitizer"],
    link: `${REF}container/vector/operator_at`,
    when: "Use ao depurar localmente um erro de índice ou iterador que não aparece.",
    examples: [
      {
        title: "Acesso checado com a biblioteca em modo debug",
        code: c`#define _GLIBCXX_DEBUG
#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v = {5, 1, 4};
  sort(v.begin(), v.end());
  int s = 0;
  for (size_t i = 0; i < v.size(); i++) s += v[i];
  cout << v[0] << ' ' << s << '\n';
  try {
    cout << v.at(3) << '\n';
  } catch (const out_of_range&) {
    cout << "fora\n";
  }
}`,
      },
    ],
    explain:
      "Com a macro antes dos includes, v[i] fora do tamanho e iteradores inválidos abortam com uma mensagem, em vez de passar em silêncio. O código correto roda igual; o at lança exceção mesmo sem o modo debug.",
    visuals: [
      {
        kind: "annotated",
        title: "Ativação local de -D_GLIBCXX_DEBUG",
        lang: "cpp",
        rows: [
          {
            code: "g++ -std=gnu++20 -D_GLIBCXX_DEBUG -O2 sol.cpp",
            note: "Ative pela linha de comando (ou #define _GLIBCXX_DEBUG antes de todos os includes) apenas localmente.",
          },
          {
            code: "v[i]  // fora de [0, v.size())",
            note: "Sem a flag é UB silencioso; com _GLIBCXX_DEBUG aborta imediatamente apontando o índice.",
          },
          {
            code: "sort(v.begin(), v.end());",
            note: "Também verifica se comparadores cumprem ordem estrita fraca e se iteradores não foram invalidados.",
          },
        ],
      },
    ],
  },
  {
    id: "regex",
    title: "<regex> (lento)",
    signature: "regex r(padrão);  regex_match(s, m, r);  regex_search(s, m, r);",
    complexity: "lento, e pode ser exponencial",
    example: c`regex r("[a-z]+([0-9]+)");
smatch m;
string s = "abc123";
if (regex_match(s, m, r)) cout << m[1] << '\n';`,
    pitfalls: [
      "O <regex> do GCC é lento e pode estourar a pilha com strings longas, então evite em entradas grandes.",
      c`Escape a barra no literal ("\\d") ou use uma raw string R"(\d+)".`,
    ],
    tags: ["expressão regular", "padrão", "regex_match"],
    since: "C++11",
    link: `${REF}regex`,
    when: "Use para validar ou extrair formatos quando a entrada é pequena e escrever o parser daria mais trabalho.",
    examples: [
      {
        title: "Extrair pares chave=valor",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "w=10; h=25; nome=x; d=7";
  regex r("([a-z]+)=([0-9]+)");
  int soma = 0;
  for (sregex_iterator it(s.begin(), s.end(), r), fim; it != fim; ++it) {
    cout << (*it)[1] << ' ';
    soma += stoi((*it)[2]);
  }
  cout << soma << '\n';
  cout << regex_replace(s, regex("[0-9]+"), "#") << '\n';
}`,
      },
    ],
    explain:
      "O sregex_iterator percorre todas as ocorrências, e os grupos entre parênteses separam chave e valor. nome=x não casa porque o valor não é numérico, e a soma é 42.",
  },
  {
    id: "lambda_rec",
    title: "Lambda recursiva",
    signature: "auto dfs = [&](auto&& self, int u) -> void { ... self(self, v); };",
    example: c`vector<vector<int>> g = {{1, 2}, {}, {3}, {}};
int cnt = 0;
auto dfs = [&](auto&& self, int u) -> void { cnt++; for (int v : g[u]) self(self, v); };
dfs(dfs, 0);
cout << cnt << '\n';`,
    pitfalls: [
      "Uma function<void(int)> também funciona, mas é mais lenta.",
      "Recursão muito funda (10^6 níveis) pode estourar a pilha do juiz.",
    ],
    tags: ["dfs", "recursão", "lambda", "function"],
    since: "C++14",
    pair: "py/iterative_dfs_stack",
    link: `${REF}language/lambda`,
    when: "Use para escrever uma busca recursiva dentro do main, com acesso às variáveis locais.",
    examples: [
      {
        title: "Tamanho de cada subárvore",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<vector<int>> filhos = {{1, 2}, {3, 4}, {}, {}, {}};
  vector<int> tam(filhos.size());
  auto dfs = [&](auto&& self, int u) -> int {
    tam[u] = 1;
    for (int v : filhos[u]) tam[u] += self(self, v);
    return tam[u];
  };
  cout << dfs(dfs, 0) << '\n';
  for (int t : tam) cout << t << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "A lambda recebe a si mesma no parâmetro self, porque seu nome ainda não existe dentro do corpo. O tipo de retorno precisa ser declarado. A raiz tem 5 vértices e o filho 1 tem 3.",
    visuals: [
      {
        kind: "annotated",
        title: "Anatomia da lambda recursiva em C++14+",
        lang: "cpp",
        rows: [
          {
            code: "auto dfs = [&](auto&& self, int u) -> int {",
            note: "auto&& self permite que a lambda se chame sem overhead de std::function; o retorno -> int é obrigatório na recursão.",
          },
          {
            code: "for (int v : filhos[u]) tam[u] += self(self, v);",
            note: "Passe self como primeiro argumento na chamada recursiva.",
          },
          {
            code: "dfs(dfs, 0);",
            note: "Na chamada inicial, passe a própria lambda para iniciar a recursão.",
          },
        ],
      },
    ],
  },
  {
    id: "views_iota",
    title: "views::iota e views::filter",
    signature: "for (int i : views::iota(0, n))",
    example: c`for (int i : views::iota(0, 3)) cout << i;
cout << ' ';
for (int x : views::iota(1, 6) | views::filter([](int x) { return x % 2; })) cout << x;
cout << '\n';`,
    pitfalls: ["O fim é exclusivo, como num for com i < n."],
    tags: ["intervalo", "range", "for", "c++20"],
    since: "C++20",
    link: `${REF}ranges/iota_view`,
    when: "Use em C++20 para laços sobre intervalos de inteiros e para encadear filtros sem vetores temporários.",
    examples: [
      {
        title: "Quadrados ímpares, um de cada vez",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  auto q = views::iota(1) | views::transform([](int x) { return x * x; }) |
           views::filter([](int x) { return x % 2; }) | views::take(4);
  for (int x : q) cout << x << ' ';
  cout << '\n';
  for (int i : views::iota(0, 5) | views::reverse) cout << i;
  cout << '\n';
}`,
      },
    ],
    explain:
      "As views são preguiçosas: iota sem fim gera números só enquanto take ainda pede. Saem os quatro primeiros quadrados ímpares, e reverse percorre o intervalo de 4 a 0.",
  },
  {
    id: "views_enumerate",
    title: "views::enumerate",
    signature: "for (auto [i, x] : views::enumerate(v))",
    example: c`vector<char> v = {'a', 'b'};
for (auto [i, ch] : views::enumerate(v)) cout << i << ch << ' ';
cout << '\n';`,
    pitfalls: ["Não existe na WF (C++20), então percorra com um índice."],
    tags: ["índice", "enumerate", "c++23"],
    since: "C++23",
    judge: true,
    pair: "py/zip_enumerate",
    link: `${REF}ranges/enumerate_view`,
    when: "Use em juiz com C++23 quando o laço precisa do índice e do elemento.",
    examples: [
      {
        title: "Alterar usando o índice",
        code: c`#include <iostream>
#include <ranges>
#include <vector>

int main() {
  std::vector<int> v = {10, 20, 30};
  for (auto [i, x] : std::views::enumerate(v)) x += i;
  for (int x : v) std::cout << x << ' ';
  std::cout << '\n';
  for (auto [i, c] : std::views::enumerate(std::string_view("ab"))) std::cout << c << i + 1;
  std::cout << '\n';
}`,
      },
    ],
    explain:
      "Cada passo entrega o índice e uma referência ao elemento, então a soma altera o vetor, sem precisar de auto&. Os valores viram 10 21 32.",
    visuals: [
      {
        kind: "annotated",
        title: "views::enumerate (C++23 — ausente na World Finals)",
        lang: "cpp",
        rows: [
          {
            code: "for (auto [i, x] : std::views::enumerate(v)) x += i;",
            note: "i é o índice (ptrdiff_t) e x é uma referência ao elemento de v; modifica v no lugar.",
          },
          {
            code: "// Alternativa C++20 (WF): for (int i = 0; i < (int)v.size(); i++)",
            note: "Em juízes C++20 como a World Finals, use um laço com índice explícito.",
          },
        ],
      },
    ],
  },
  {
    id: "dbg_macro",
    title: "Macro dbg com #x e cerr",
    signature: c`#define dbg(x) cerr << #x << " = " << (x) << '\n'`,
    example: c`#define dbg(x) cerr << #x << " = " << (x) << '\n'
int ans = 42;
dbg(ans);
cout << ans << '\n';`,
    pitfalls: [
      "O cerr não conta na saída padrão julgada pelo juiz, mas imprimir demais nele ainda gasta tempo e pode dar TLE.",
      "Envolva com #ifdef LOCAL para zerar o custo na submissão compilando localmente com -DLOCAL.",
    ],
    tags: ["dbg", "debug", "cerr", "macro", "depuração", "local"],
    link: `${REF}io/cerr`,
    when: "Use para depurar imprimindo nome e valor sem sujar a saída que o juiz lê.",
    examples: [
      {
        title: "Rastrear um laço pelo cerr",
        code: c`#include <bits/stdc++.h>
using namespace std;
#define dbg(x) cerr << #x << " = " << (x) << '\n'

int main() {
  int a = 48, b = 18;
  while (b) {
    dbg(a % b);
    a %= b;
    swap(a, b);
  }
  cout << a << '\n';
}`,
      },
    ],
    explain:
      "O #x vira o texto da própria expressão, e a macro escreve no cerr. Na saída padrão aparece só o mdc, 6; as linhas de depuração vão para o outro canal.",
    visuals: [
      {
        kind: "annotated",
        title: "Macro dbg protegida para submissão",
        lang: "cpp",
        rows: [
          {
            code: "#ifdef LOCAL",
            note: "Compile localmente com -DLOCAL para ativar os logs sem precisar apagar linhas antes de enviar.",
          },
          {
            code: "#define dbg(x) cerr << #x << \" = \" << (x) << '\\n'",
            note: "#x transforma a expressão em string; cerr não interfere no stdout julgado pelo juiz.",
          },
          {
            code: "#else\n#define dbg(x) ((void)0)\n#endif",
            note: "No juiz (sem -DLOCAL), a macro vira no-op e evita TLE por excesso de escrita em cerr.",
          },
        ],
      },
    ],
  },
  {
    id: "fsanitize",
    title: "-fsanitize=address,undefined",
    signature: "g++ -std=gnu++20 -O2 -g -fsanitize=address,undefined sol.cpp",
    example: c`vector<int> v = {10, 20, 30};
int ok = 0;
for (int i = 0; i < (int)v.size(); i++) ok += v[i];
cout << ok << '\n';`,
    pitfalls: [
      "Pega acesso fora dos limites, use-after-free, overflow com sinal e shift inválido, mas deixa o binário mais lento e usa mais memória.",
      "Acrescente -fno-sanitize-recover=all para abortar logo no primeiro erro de comportamento indefinido.",
    ],
    tags: ["fsanitize", "asan", "ubsan", "sanitizer", "debug", "depuração", "ub"],
    link: `${REF}language/ub`,
    when: "Use localmente para achar acesso fora do vetor, estouro com sinal e uso de memória liberada.",
    examples: [
      {
        title: "Programa correto sob os sanitizers",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<int> v(5);
  iota(v.begin(), v.end(), 1);
  long long p = 1;
  for (size_t i = 0; i < v.size(); i++) p *= v[i];
  int* bloco = new int[3]{1, 2, 3};
  int s = bloco[0] + bloco[2];
  delete[] bloco;
  cout << p << ' ' << s << '\n';
}`,
      },
    ],
    explain:
      "Com as flags, o executável para e aponta a linha se um índice passar do fim, se um int estourar ou se bloco for lido depois do delete. Um programa sem esses erros imprime o mesmo, só mais devagar.",
    visuals: [
      {
        kind: "annotated",
        title: "Flags recomendadas de sanitizer para teste local",
        lang: "cpp",
        rows: [
          {
            code: "-fsanitize=address,undefined",
            note: "ASan detecta acesso fora dos limites e use-after-free; UBSan detecta signed overflow e shifts inválidos.",
          },
          {
            code: "-fno-sanitize-recover=all",
            note: "Faz o programa abortar imediatamente no primeiro erro de UB em vez de continuar executando.",
          },
          {
            code: "-g -O2",
            note: "Inclui nomes de função e números de linha no stack trace mantendo velocidade próxima à do juiz.",
          },
        ],
      },
    ],
  },
  {
    id: "pretty_function",
    title: "__PRETTY_FUNCTION__",
    signature: "cout << __PRETTY_FUNCTION__ << '\\n';",
    example: c`auto tipo = []<class T>(T) { cout << __PRETTY_FUNCTION__ << '\n'; };
tipo(42);
tipo(3.14);`,
    pitfalls: [
      "Mostra a assinatura completa da função com os tipos deduzidos de templates e lambdas genéricas no GCC e Clang.",
      "Útil para descobrir o tipo real de um auto ou de um iterador durante a depuração.",
    ],
    tags: ["__pretty_function__", "tipo", "dedução", "auto", "debug", "depuração"],
    since: "C++20",
    link: `${REF}language/function`,
    when: "Use para descobrir que tipo um template ou um auto deduziu.",
    examples: [
      {
        title: "O que o auto virou",
        code: c`#include <bits/stdc++.h>
using namespace std;

template <class T>
void tipo() {
  string s = __PRETTY_FUNCTION__;
  size_t a = s.find("T = ") + 4;
  cout << s.substr(a, s.rfind(']') - a) << '\n';
}

int main() {
  auto x = 1u + 1;
  auto y = 'a' + 1;
  tipo<decltype(x)>();
  tipo<decltype(y)>();
  tipo<decltype(1LL * x)>();
}`,
      },
    ],
    explain:
      "O GCC inclui os argumentos de template no nome da função, e o código recorta só o tipo. Somar unsigned com int dá unsigned int, char com int dá int, e multiplicar por 1LL dá long long int.",
  },
  {
    id: "views_zip",
    title: "views::zip",
    signature: "for (auto [x, y] : views::zip(a, b))",
    example: c`vector<int> a = {1, 2}, b = {10, 20};
for (auto [x, y] : views::zip(a, b)) cout << x + y << ' ';
cout << '\n';`,
    pitfalls: [
      "Não existe na WF (C++20), então percorra os dois vetores por índice.",
      "Para no tamanho do menor intervalo quando os vetores têm tamanhos diferentes.",
    ],
    tags: ["zip", "views", "ranges", "c++23", "iterar dois vetores"],
    since: "C++23",
    judge: true,
    link: `${REF}ranges/zip_view`,
    when: "Use em juiz com C++23 para percorrer várias sequências em paralelo.",
    examples: [
      {
        title: "Produto escalar e ajuste de preços",
        code: c`#include <iostream>
#include <ranges>
#include <vector>

int main() {
  std::vector<int> qtd = {2, 1, 5}, preco = {10, 40, 3, 99};
  int total = 0;
  for (auto [q, p] : std::views::zip(qtd, preco)) total += q * p;
  std::cout << total << '\n';
  for (auto [q, p] : std::views::zip(qtd, preco)) p += q;
  for (int p : preco) std::cout << p << ' ';
  std::cout << '\n';
}`,
      },
    ],
    explain:
      "O zip para na sequência mais curta, então o quarto preço é ignorado e fica como estava. Os elementos são referências, e a segunda volta altera o vetor original.",
    visuals: [
      {
        kind: "annotated",
        title: "views::zip (C++23 — ausente na World Finals)",
        lang: "cpp",
        rows: [
          {
            code: "for (auto [q, p] : std::views::zip(qtd, preco)) p += q;",
            note: "Para automaticamente no menor tamanho entre qtd e preco; q e p são referências aos elementos.",
          },
          {
            code: "// Alternativa C++20 (WF): for (size_t i = 0; i < min(a.size(), b.size()); i++)",
            note: "Na World Finals (C++20), itere com índice até min(a.size(), b.size()).",
          },
        ],
      },
    ],
  },
];
