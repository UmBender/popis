import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;
const REF = "https://en.cppreference.com/w/cpp/";

/** Editorial metadata for Section 5 (`strings`). */
export const STRINGS_META: SectionMeta = {
  summary:
    "Manipulação de std::string, fatiamento O(1) com string_view, parsing e algoritmos lineares.",
  intro:
    "Strings em C++ são mutáveis e têm tamanho dinâmico, mas cópias repetidas com substr ou concatenação com + em laços podem custar caro. Use append/+= ou string_view para evitar cópias, stringstream ou from_chars para parsing e KMP ou função Z para casamentos em O(n + m).",
  comparison: {
    caption: "Ferramentas para texto e busca de padrões em C++",
    head: ["Ferramenta", "Cópia / memória", "Complexidade", "Quando usar"],
    rows: [
      ["string", "Dona do buffer", "substr O(k), += O(1) amort.", "Construir e modificar texto"],
      [
        "string_view (C++17)",
        "Sem cópia (visão)",
        "substr / remove_prefix O(1)",
        "Fatiar e ler sem alocar",
      ],
      ["stringstream", "Buffer interno", "O(n) por linha", "Quebrar linha por espaços"],
      [
        "KMP / função Z",
        "Vetor pi / z O(n)",
        "O(n + m) garantido",
        "Todas as ocorrências e bordas",
      ],
    ],
  },
};

/** Section 5: std::string and characters. */
export const STRINGS: readonly EntryDraft[] = [
  {
    id: "substr",
    title: "substr",
    signature: "s.substr(início, tamanho)",
    complexity: "O(tamanho)",
    example: c`string s = "maratona";
cout << s.substr(2, 3) << ' ' << s.substr(5) << '\n';`,
    pitfalls: [
      "O segundo argumento é o tamanho, não a posição final.",
      "Cada substr copia, então dentro de um laço pode virar O(n²).",
    ],
    tags: ["substring", "pedaço", "fatiar"],
    pair: "py/slicing",
    link: `${REF}string/basic_string/substr`,
    when: "Use para copiar um pedaço da string a partir de uma posição e um comprimento.",
    examples: [
      {
        title: "Quebrar uma data em campos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string data = "2026-12-04";
  string ano = data.substr(0, 4);
  string mes = data.substr(5, 2);
  string dia = data.substr(8);
  cout << dia << '/' << mes << '/' << ano << '\n';
  cout << data.substr(8, 100) << ' ' << data.substr(10).size() << '\n';
}`,
      },
    ],
    explain:
      "O segundo argumento é um comprimento, não o fim, e sem ele a cópia vai até o final. Pedir mais do que existe só corta no fim, e começar exatamente em size() dá uma string vazia.",
  },
  {
    id: "find",
    title: "find e npos",
    signature: "s.find(t, início)  // string::npos se não achar",
    complexity: "O(n · m) no pior caso",
    example: c`string s = "abcabc";
cout << s.find("ca") << ' ' << s.find('c', 3) << '\n';
if (s.find("x") == string::npos) cout << "não achou\n";`,
    pitfalls: [
      "Compare com string::npos, nunca com -1 guardado num int.",
      "Não é KMP, então para muitas buscas em textos grandes use um algoritmo linear.",
    ],
    tags: ["buscar", "procurar", "npos", "substring"],
    pair: "py/str_find_index",
    link: `${REF}string/basic_string/find`,
    when: "Use para localizar um caractere ou trecho e para contar ocorrências.",
    examples: [
      {
        title: "Todas as ocorrências, com sobreposição",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "aaaa-banana";
  for (size_t p = s.find("ana"); p != string::npos; p = s.find("ana", p + 1)) cout << p << ' ';
  cout << '\n';
  size_t traco = s.find('-');
  cout << s.substr(0, traco) << ' ' << s.rfind('a') << '\n';
  cout << (s.find("xyz") == string::npos) << '\n';
}`,
      },
    ],
    explain:
      'Recomeçar em p + 1 permite sobreposição, e "ana" aparece nas posições 6 e 8. rfind procura de trás para frente e acha o último a no índice 10.',
  },
  {
    id: "stoi_stoll",
    title: "stoi e stoll",
    signature: "stoi(s);  stoll(s);  stoi(s, nullptr, base);",
    complexity: "O(tamanho)",
    example: c`cout << stoi("42") + 1 << ' ';
cout << stoll("9000000000") << ' ';
cout << stoi("101", nullptr, 2) << '\n';`,
    pitfalls: [
      "O stoi lança exceção se o número não cabe em int, então use stoll para valores grandes.",
      "Espaços no início são ignorados, mas texto sem número lança invalid_argument.",
    ],
    tags: ["converter", "string para número", "parse", "base 2"],
    since: "C++11",
    pair: "py/int_base_bin_hex",
    link: `${REF}string/basic_string/stol`,
    when: "Use para converter o texto de um número já isolado, inclusive em outra base.",
    examples: [
      {
        title: "Somar uma expressão com mais e menos",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string e = "+120-45+7";
  long long total = 0;
  for (size_t i = 0; i < e.size();) {
    size_t usados;
    total += stoll(e.substr(i), &usados);
    i += usados;
  }
  cout << total << '\n';
  cout << stoi("ff", nullptr, 16) << ' ' << stoi("0012") << '\n';
}`,
      },
    ],
    explain:
      'stoll lê o sinal e os dígitos e informa em usados quantos caracteres consumiu, o que permite continuar dali. A expressão dá 82, "ff" em base 16 é 255 e os zeros à esquerda são ignorados.',
  },
  {
    id: "to_string",
    title: "to_string",
    signature: "to_string(x)",
    complexity: "O(dígitos)",
    example: c`string s = to_string(1234);
cout << s.size() << ' ' << s[0] << ' ' << to_string(2.5) << '\n';`,
    pitfalls: ["Com double ele usa seis casas fixas, então formate reais com setprecision."],
    tags: ["número para string", "converter", "dígitos"],
    since: "C++11",
    link: `${REF}string/basic_string/to_string`,
    when: "Use para transformar um número em texto e manipular os dígitos.",
    examples: [
      {
        title: "Soma dos dígitos e palíndromo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  long long x = 9876543210LL;
  string s = to_string(x);
  int soma = 0;
  for (char c : s) soma += c - '0';
  cout << s.size() << ' ' << soma << '\n';
  string t = to_string(12321);
  cout << (t == string(t.rbegin(), t.rend())) << '\n';
  cout << to_string(-7) + "|" + to_string(0.5) << '\n';
}`,
      },
    ],
    explain:
      "Cada caractere menos '0' é o dígito: são 10 dígitos que somam 45, e 12321 lido ao contrário é igual. Para double, to_string sempre escreve 6 casas.",
  },
  {
    id: "string_fill",
    title: "string(n, c)",
    signature: "string s(n, c);",
    complexity: "O(n)",
    example: c`string s(5, '.');
s[2] = '#';
cout << s << '\n' << string(3, 'a') + "b" << '\n';`,
    pitfalls: [
      "O segundo argumento é um char entre aspas simples, como '.', não uma string.",
      "É a forma rápida de montar uma linha de grid para imprimir.",
    ],
    tags: ["repetir", "preencher", "grid", "linha"],
    link: `${REF}string/basic_string/basic_string`,
    when: "Use para criar uma string de tamanho fixo já preenchida: grades, separadores, preenchimento à esquerda.",
    examples: [
      {
        title: "Binário com zeros à esquerda e uma moldura",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string b = "1011";
  cout << string(8 - b.size(), '0') + b << '\n';
  vector<string> g(3, string(5, '.'));
  g[1][2] = '@';
  cout << '+' << string(5, '-') << "+\n";
  for (const string& l : g) cout << '|' << l << "|\n";
}`,
      },
    ],
    explain:
      "O primeiro argumento é a quantidade e o segundo o caractere. Completar até 8 dá 00001011, e o vector repete a mesma linha de pontos, que depois pode ser alterada célula a célula.",
  },
  {
    id: "string_append",
    title: "+= contra +",
    signature: "s += t;  // O(|t|)    s = s + t;  // O(|s| + |t|)",
    complexity: "+= custa O(|t|) amortizado, e s = s + t copia tudo",
    example: c`string s;
for (int i = 0; i < 5; i++) s += char('a' + i);
s += "!";
cout << s << ' ' << s.size() << '\n';`,
    pitfalls: [
      "s = s + c num laço copia a string toda a cada passo e vira O(n²).",
      "O push_back(c) e o += c fazem a mesma coisa.",
    ],
    tags: ["concatenar", "juntar", "append", "push_back"],
    pair: "py/avoid_str_plus",
    link: `${REF}string/basic_string/operator%2B%3D`,
    when: "Use += para construir uma string em laço.",
    examples: [
      {
        title: "Compressão por repetição",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "aaabccccd", r;
  for (size_t i = 0, j; i < s.size(); i = j) {
    for (j = i; j < s.size() && s[j] == s[i]; j++) {}
    r += s[i];
    if (j - i > 1) r += to_string(j - i);
  }
  cout << r << ' ' << r.size() << '\n';
  r.insert(0, ">");
  r.pop_back();
  cout << r << '\n';
}`,
      },
    ],
    explain:
      "Cada += acrescenta no fim sem copiar o que já existe. A cadeia de 9 caracteres vira a3bc4d, de tamanho 6. Depois o sinal entra no começo, em O(n), e o último caractere sai em O(1).",
  },
  {
    id: "stringstream",
    title: "stringstream",
    signature: "stringstream ss(linha);  while (ss >> x)",
    complexity: "O(tamanho)",
    example: c`string line;
getline(cin, line);
stringstream ss(line);
int x, s = 0;
while (ss >> x) s += x;
cout << s << '\n';`,
    input: "3 4 5\n",
    pitfalls: [
      "É lento, então use só para quebrar linhas de tamanho desconhecido, não a entrada toda.",
      "Para reaproveitar o mesmo objeto chame ss.clear() e ss.str(nova).",
    ],
    tags: ["ler linha", "separar", "split", "istringstream"],
    pair: "py/str_split",
    link: `${REF}io/basic_stringstream`,
    when: "Use para separar uma linha em palavras ou números quando não se sabe quantos são.",
    examples: [
      {
        title: "Várias linhas, cada uma com uma quantidade diferente",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string linha;
  while (getline(cin, linha)) {
    stringstream ss(linha);
    string nome;
    ss >> nome;
    int x, soma = 0, n = 0;
    while (ss >> x) soma += x, n++;
    cout << nome << ' ' << n << ' ' << soma << '\n';
  }
}`,
        input: "ana 10 9 8\nbia 7\ncaio\n",
      },
    ],
    explain:
      "O getline separa as linhas e cada stringstream percorre uma delas, como um cin próprio. A primeira palavra é o nome e o resto são notas: 3, 1 e nenhuma.",
  },
  {
    id: "char_classes",
    title: "isdigit, tolower e afins",
    signature: "isdigit(c);  isalpha(c);  tolower(c);  toupper(c);",
    complexity: "O(1)",
    example: c`string s = "Ab3";
int d = 0;
for (char& ch : s) ch = tolower(ch), d += isdigit(ch) != 0;
cout << s << ' ' << d << '\n';`,
    pitfalls: [
      "O isdigit devolve um int diferente de zero, não necessariamente 1.",
      "Com char negativo (acentos em UTF-8) o comportamento é indefinido, então converta para unsigned char.",
    ],
    tags: ["caractere", "char", "maiúscula", "minúscula", "dígito"],
    pair: "py/ord_chr",
    link: `${REF}string/byte/isdigit`,
    when: "Use para classificar e converter caracteres sem decorar intervalos da tabela ASCII.",
    examples: [
      {
        title: "Cifra de César que preserva o resto",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "Ola, Mundo 42!";
  for (char& c : s)
    if (isalpha(c)) {
      char base = isupper(c) ? 'A' : 'a';
      c = base + (c - base + 3) % 26;
    }
  cout << s << '\n';
  cout << count_if(s.begin(), s.end(), [](char c) { return isalnum(c); }) << ' ';
  cout << char(toupper('q')) << '\n';
}`,
      },
    ],
    explain:
      "Só as letras andam 3 posições, mantendo a caixa; vírgula, espaço, dígitos e ! ficam. toupper devolve int, por isso o char() antes de imprimir. São 10 caracteres alfanuméricos.",
  },
  {
    id: "starts_with",
    title: "starts_with e ends_with",
    signature: "s.starts_with(t);  s.ends_with(t);",
    complexity: "O(|t|)",
    example: c`string s = "solucao.cpp";
cout << s.starts_with("sol") << s.ends_with(".py") << '\n';`,
    pitfalls: ["Existe na WF (C++20), mas não em juízes presos ao C++17."],
    tags: ["prefixo", "sufixo", "c++20"],
    since: "C++20",
    pair: "py/str_prefix_suffix",
    link: `${REF}string/basic_string/starts_with`,
    when: "Use em C++20 para testar prefixo ou sufixo sem calcular posições.",
    examples: [
      {
        title: "Filtrar nomes de arquivo",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  vector<string> arqs = {"test_a.py", "a.cpp", "test_b.cpp", "te"};
  for (const string& a : arqs)
    if (a.starts_with("test_") && a.ends_with(".cpp")) cout << a << '\n';
  cout << count_if(arqs.begin(), arqs.end(), [](const string& a) { return a.ends_with('p'); });
  cout << '\n';
}`,
      },
    ],
    explain:
      "Os dois testes aceitam string ou caractere e são seguros quando o texto é mais curto que o padrão. Só test_b.cpp atende aos dois, e dois nomes terminam em p.",
  },
  {
    id: "string_contains",
    title: "string::contains",
    signature: "s.contains(t)",
    complexity: "O(n · m) no pior caso",
    example: c`string s = "maratona";
cout << s.contains("ton") << s.contains('z') << '\n';`,
    pitfalls: ["Não existe na WF (C++20), então use s.find(t) != string::npos."],
    tags: ["contém", "buscar", "c++23"],
    since: "C++23",
    judge: true,
    link: `${REF}string/basic_string/contains`,
    when: "Use em juiz com C++23 para perguntar se um trecho existe, sem comparar com npos.",
    examples: [
      {
        title: "Filtrar linhas por palavra",
        code: c`#include <iostream>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> log = {"ok: build", "erro: link", "ok: teste"};
  for (const auto& l : log)
    if (l.contains("erro")) std::cout << l << '\n';
  int ok = 0;
  for (const auto& l : log) ok += l.contains("ok");
  std::cout << ok << ' ' << log[0].contains(':') << '\n';
}`,
      },
    ],
    explain:
      'contains devolve um booleano, com string ou caractere. Só a segunda linha tem "erro", duas têm "ok" e a primeira tem dois-pontos.',
  },
  {
    id: "boyer_moore_searcher",
    title: "std::search com boyer_moore_searcher",
    signature: "search(t.begin(), t.end(), boyer_moore_searcher(p.begin(), p.end()))",
    complexity: "linear em média, O(n·m) no pior caso",
    example: c`string t = "abracadabra", p = "cada";
auto it = search(t.begin(), t.end(), boyer_moore_searcher(p.begin(), p.end()));
auto it2 = search(t.begin(), t.end(), boyer_moore_horspool_searcher(p.begin(), p.end()));
cout << (it - t.begin()) << ' ' << (it2 - t.begin()) << '\n';`,
    pitfalls: [
      "Tanto boyer_moore_searcher quanto boyer_moore_horspool_searcher podem degradar para O(n·m) em entradas repetitivas, então use KMP ou função Z para garantir O(n + m).",
      "Reaproveite o mesmo objeto searcher ao buscar o mesmo padrão em vários textos para não refazer a tabela.",
    ],
    tags: [
      "boyer",
      "horspool",
      "boyer_moore_horspool_searcher",
      "busca de padrão",
      "search",
      "padrão",
    ],
    since: "C++17",
    link: `${REF}utility/functional/boyer_moore_searcher`,
    when: "Use para procurar um padrão longo num texto grande sem escrever KMP.",
    examples: [
      {
        title: "Todas as ocorrências com um buscador reaproveitado",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string t = "to be or not to be, to bee", p = "to be";
  boyer_moore_searcher busca(p.begin(), p.end());
  for (auto it = search(t.begin(), t.end(), busca); it != t.end();
       it = search(next(it), t.end(), busca))
    cout << it - t.begin() << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "O buscador prepara as tabelas do padrão uma vez e é usado em várias chamadas. Recomeçando depois de cada achado, aparecem as posições 0, 13 e 20.",
  },
  {
    id: "kmp",
    title: "KMP — busca de padrão (função prefixo)",
    signature: "pi[i] = maior borda própria de s[0..i]  // O(n + m) garantido",
    complexity: "O(n + m) no pior caso",
    example: c`string p = "aba", t = "ababa", s = p + '#' + t;
int n = s.size(); vector<int> pi(n);
for (int i = 1, j = 0; i < n; i++) {
  while (j && s[i] != s[j]) j = pi[j - 1];
  pi[i] = j += (s[i] == s[j]); }
for (int i = 4; i < n; i++) if (pi[i] == 3) cout << i - 6 << '\n';`,
    pitfalls: [
      "O separador '#' não pode aparecer no padrão nem no texto, senão um casamento pode atravessar a fronteira.",
      "Para um casamento terminado em i na string p + '#' + t, o início no texto t é i - 2 * |p|.",
    ],
    tags: [
      "kmp",
      "prefix function",
      "função prefixo",
      "busca de padrão",
      "padrão",
      "linear",
      "borda",
    ],
    link: `${REF}algorithm/search`,
    when: "Use quando precisa de todas as ocorrências em tempo linear garantido, ou das bordas de uma string.",
    examples: [
      {
        title: "Menor período de uma string",
        code: c`#include <bits/stdc++.h>
using namespace std;

vector<int> prefixo(const string& s) {
  vector<int> pi(s.size());
  for (int i = 1, j = 0; i < (int)s.size(); i++) {
    while (j && s[i] != s[j]) j = pi[j - 1];
    pi[i] = j += s[i] == s[j];
  }
  return pi;
}

int main() {
  for (string s : {"abcabcabc", "aabaa", "abcd"}) {
    int n = s.size(), p = n - prefixo(s).back();
    cout << s << ' ' << p << ' ' << (n % p == 0 ? n / p : 1) << '\n';
  }
}`,
        explain:
          "O valor pi.back() dá a maior borda própria de s; se n - pi.back() divide n, esse bloco se repete exatamente n / p vezes.",
        annotations: [
          {
            code: "while (j && s[i] != s[j]) j = pi[j - 1];",
            note: "Recua pela maior borda anterior quando há falha.",
          },
          {
            code: "int n = s.size(), p = n - prefixo(s).back();",
            note: "Comprimento candidato a menor período.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "steps",
        title: 'Evolução da função prefixo pi[i] em "aabaa"',
        caption: "Cada pi[i] mede a maior borda própria (prefixo = sufixo) de s[0..i].",
        columns: ["i", "s[i]", "Prefixo s[0..i]", "pi[i]"],
        rows: [
          { cells: ["0", { text: "'a'", code: true }, { text: '"a"', code: true }, "0"] },
          {
            cells: [
              "1",
              { text: "'a'", code: true },
              { text: '"aa"', code: true },
              { text: "1", tone: "correct" },
            ],
          },
          { cells: ["2", { text: "'b'", code: true }, { text: '"aab"', code: true }, "0"] },
          {
            cells: [
              "3",
              { text: "'a'", code: true },
              { text: '"aaba"', code: true },
              { text: "1", tone: "correct" },
            ],
          },
          {
            cells: [
              "4",
              { text: "'a'", code: true },
              { text: '"aabaa"', code: true },
              { text: "2", tone: "accent" },
            ],
          },
        ],
      },
    ],
    explain:
      "n menos a maior borda é o menor período. Em abcabcabc ele é 3 e o bloco se repete 3 vezes; em aabaa o período 3 não divide 5, e em abcd a string não se repete.",
  },
  {
    id: "z_function",
    title: "Função Z",
    signature: "z[i] = LCP de s com o sufixo s[i..]  // O(n + m) garantido",
    complexity: "O(n + m) no pior caso",
    example: c`string s = "ana#anana"; int n = s.size(); vector<int> z(n);
for (int i = 1, l = 0, r = 0; i < n; i++) {
  if (i < r) z[i] = min(r - i, z[i - l]);
  while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
  if (i + z[i] > r) l = i, r = i + z[i]; }
for (int i = 4; i < n; i++) if (z[i] == 3) cout << i - 4 << '\n';`,
    pitfalls: [
      "z[0] fica 0 nesta forma, então comece o laço em i = 1 e trate o prefixo inteiro à parte se precisar.",
      "Ao concatenar p + '#' + t, cada posição i > |p| com z[i] == |p| marca o início de um casamento em i - |p| - 1.",
    ],
    tags: ["função z", "z algorithm", "z_function", "busca de padrão", "padrão", "lcp", "linear"],
    link: `${REF}algorithm/search`,
    when: "Use para saber, em cada posição, quanto do começo da string se repete ali.",
    examples: [
      {
        title: "Posições onde o padrão ocorre no texto",
        code: c`#include <bits/stdc++.h>
using namespace std;

vector<int> zf(const string& s) {
  int n = s.size();
  vector<int> z(n);
  for (int i = 1, l = 0, r = 0; i < n; i++) {
    if (i < r) z[i] = min(r - i, z[i - l]);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
    if (i + z[i] > r) l = i, r = i + z[i];
  }
  return z;
}

int main() {
  string p = "aa", t = "aaabaa";
  vector<int> z = zf(p + '#' + t);
  for (int i = 0; i < (int)t.size(); i++)
    if (z[i + p.size() + 1] == (int)p.size()) cout << i << ' ';
  cout << '\n';
}`,
      },
    ],
    explain:
      "Concatenando padrão, separador e texto, um valor z igual ao tamanho do padrão marca uma ocorrência. O separador impede que o casamento ultrapasse o padrão, e saem as posições 0, 1 e 4.",
  },
  {
    id: "string_view",
    title: "string_view",
    signature: "string_view sv(s);  sv.substr(pos, len);",
    complexity: "O(1) para criar e para substr",
    example: c`string s = "maratona";
string_view sv(s);
string_view sub = sv.substr(2, 3);
cout << sub << ' ' << sub.size() << '\n';`,
    pitfalls: [
      "Não é dona dos caracteres, então nunca guarde uma string_view apontando para uma string temporária ou que será realocada.",
      "sv.data() não garante terminador nulo '\\0', então nunca passe direto para funções de C como printf(\"%s\").",
    ],
    tags: ["string_view", "fatia", "substr o(1)", "sem cópia", "c++17"],
    since: "C++17",
    link: `${REF}string/basic_string_view`,
    when: "Use para passar ou fatiar texto sem copiar, em funções que só leem.",
    examples: [
      {
        title: "Separar campos sem alocar",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string linha = "ana;27;recife";
  string_view resto = linha;
  while (true) {
    size_t p = resto.find(';');
    cout << '[' << resto.substr(0, p) << ']';
    if (p == string_view::npos) break;
    resto.remove_prefix(p + 1);
  }
  cout << '\n' << linha.size() << ' ' << resto.size() << '\n';
}`,
        explain:
          "resto aponta para dentro do buffer de linha; cada remove_prefix apenas avança o ponteiro inicial e reduz o tamanho em O(1).",
        annotations: [
          { code: "resto.substr(0, p)", note: "Cria uma nova view em O(1) sem alocar memória." },
          {
            code: "resto.remove_prefix(p + 1);",
            note: "Desloca o início da view para depois do ';'.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "string_view fatiando sem copiar caracteres",
        caption:
          'sv.substr(2, 3) sobre "maratona" apenas ajusta início e comprimento para a janela [2, 5).',
        diagram: {
          type: "range",
          items: ["m", "a", "r", "a", "t", "o", "n", "a"],
          ranges: [
            {
              from: 0,
              to: 8,
              label: "s (dona do buffer)",
              halfOpen: true,
              tone: "muted",
              position: "bottom",
            },
            {
              from: 2,
              to: 5,
              label: 'sv.substr(2, 3) = "rat"',
              halfOpen: true,
              tone: "accent",
              position: "top",
            },
          ],
          markers: [{ index: 2, label: "início", tone: "correct", position: "bottom" }],
        },
      },
    ],
    explain:
      "substr e remove_prefix de uma string_view só ajustam ponteiro e tamanho, em O(1). A string original não muda e continua com 13 caracteres, enquanto a view termina no último campo, de 6.",
  },
  {
    id: "from_chars_to_chars",
    title: "from_chars e to_chars",
    signature: "from_chars(ini, fim, x);  to_chars(buf, buf + N, x);",
    complexity: "O(dígitos), sem alocação nem locale",
    example: c`char buf[32];
auto [p, e1] = to_chars(buf, buf + 32, 123456789LL);
long long x = 0;
auto [q, e2] = from_chars(buf, p, x);
bool ok = e1 == errc{} && e2 == errc{} && q == p;
cout << string(buf, p) << ' ' << x << ' ' << ok << '\n';`,
    pitfalls: [
      "Não pula espaços iniciais nem aceita '+' na frente, e devolve erro em ec em vez de lançar exceção.",
      "to_chars não coloca '\\0' no final do buffer, então use o ponteiro p devolvido como limite.",
    ],
    tags: ["from_chars", "to_chars", "charconv", "parse rápido", "converter", "c++17"],
    since: "C++17",
    link: `${REF}utility/from_chars`,
    when: "Use para converter números muito rápido e sem exceções, informando onde a leitura parou.",
    examples: [
      {
        title: "Ler uma lista separada por vírgulas",
        code: c`#include <bits/stdc++.h>
using namespace std;

int main() {
  string s = "10,200,-3,x";
  const char* p = s.data();
  const char* fim = p + s.size();
  long long soma = 0;
  while (p < fim) {
    int v;
    auto [q, erro] = from_chars(p, fim, v);
    if (erro != errc{}) break;
    soma += v;
    p = q + 1;
  }
  cout << soma << ' ' << p - s.data() << '\n';
  char buf[40];
  auto r = to_chars(buf, buf + 40, 255, 2);
  cout << string_view(buf, r.ptr - buf) << '\n';
}`,
      },
    ],
    explain:
      "from_chars devolve onde parou e um código de erro, sem lançar exceção. Os três números somam 207, e a leitura falha no x, na posição 10. to_chars aceita a base e escreve 255 em binário.",
  },
];
