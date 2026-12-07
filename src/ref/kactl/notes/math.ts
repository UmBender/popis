import type { KactlEntryNote } from "./index";

/** Portuguese notes and visuals for KACTL number-theory and numerical entries. */
export const MATH_NOTES: Readonly<Record<string, KactlEntryNote>> = {
  "number-theory/modulararithmetic": {
    when: "Quando o problema envolve muitas operações +, -, *, / módulo um primo fixo e você quer evitar esquecer `% mod` ou lidar com restos negativos.",
    explain:
      "Encapsula o valor x em [0, mod) com sobrecarga de operadores e divisão modular via Euclides estendido (invert).",
    pitfalls: [
      "A constante `mod` é global no struct Mod: lembre de defini-la antes de construir valores.",
      "invert(a) assume que a e mod são coprimos (e falha se gcd(a, mod) != 1).",
    ],
  },
  "number-theory/modpow": {
    when: "Calcular b^e mod M em O(log e) para expoentes grandes (até 10^18).",
    explain:
      "Exponenciação binária iterativa: lê os bits do expoente e do menor para o maior, multiplicando ans por b sempre que o bit é 1 e elevando b ao quadrado a cada passo.",
    pitfalls: [
      "Como faz `b * b % mod`, exige que mod² caiba em long long (ou seja, mod <= 3e9); caso contrário use modmul (ModMulLL).",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Exponenciação binária: 3^13 mod M",
        caption:
          "13 = 1101₂: multiplicamos o acumulador pelas potências correspondentes aos bits 1 (3^1, 3^4, 3^8).",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "e = 13", bits: "1101", highlight: [0, 1, 3], tone: "accent" },
            { label: "usa", bits: "1101", highlight: [0, 1, 3], tone: "correct" },
          ],
        },
      },
    ],
  },
  "number-theory/fasteratosthenes": {
    when: "Gerar todos os primos menores que LIM (até ~10^8 ou 10^9) gastando pouca memória e tempo.",
    explain:
      "Crivo segmentado que ignora números pares e armazena um bitset compacto por blocos, mantendo o cache L1 bem aproveitado.",
    pitfalls: [
      "O limite superior LIM é exclusivo (retorna primos < LIM).",
      "isPrime[i] representa apenas ímpares; use o vetor retornado pr diretamente.",
    ],
  },
  "number-theory/euclid": {
    when: "Encontrar coeficientes inteiros (x, y) tais que a·x + b·y = gcd(a, b), ou calcular o inverso modular quando mod não é primo.",
    explain:
      "Versão estendida recursiva do algoritmo de Euclides: retorna gcd(a, b) e propaga (x, y) de volta pela relação b·y' + (a % b)·x' = gcd.",
    pitfalls: [
      "Se precisar apenas do MDC, prefira std::gcd (C++17) ou __gcd.",
      "O inverso x retornado pode ser negativo; normalize com (x % m + m) % m.",
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Inverso modular para módulo composto (coprimo)",
        lang: "cpp",
        rows: [
          { code: "ll x, y, g = euclid(a, m, x, y);", note: "Resolve a*x + m*y = g = gcd(a, m)." },
          {
            code: "ll inv = (x % m + m) % m;",
            note: "Válido somente se g == 1; garante resultado em [0, m).",
          },
        ],
      },
    ],
  },
  "number-theory/crt": {
    when: "Combinar duas congruências x ≡ a (mod m) e x ≡ b (mod n) em uma única congruência módulo lcm(m, n).",
    explain:
      "Resolve m·x + n·y = g via Euclides estendido. Quando (b - a) é divisível por g, constrói a única solução em [0, lcm(m, n)).",
    pitfalls: [
      "Assume que m·n < 2^62 para evitar overflow no produto intermediário.",
      "Se (b - a) % g != 0, o sistema não tem solução (verifique antes ou trate o assert).",
    ],
  },
  "numerical/fastfouriertransform": {
    when: "Multiplicar polinômios (convolução) com coeficientes reais ou inteiros pequenos em O(N log N).",
    explain:
      "Avalia os polinômios nas raízes da unidade complexas via Cooley-Tukey iterativo, multiplica ponto a ponto e aplica a transformada inversa.",
    pitfalls: [
      "Precisão em double: só é seguro arredondar se (Σa_i² + Σb_i²) · log₂(N) < 9·10^14; caso contrário use NTT ou FFTMod.",
      "O tamanho interno é arredondado para a próxima potência de 2 maior ou igual a |A| + |B| - 1.",
    ],
  },
  "numerical/numbertheoretictransform": {
    when: "Convolução exata módulo 998244353 (ou outro primo da forma 2^a · b + 1) sem nenhum erro de ponto flutuante.",
    explain:
      "Substitui as raízes complexas da unidade da FFT por raízes primitivas módulo `mod`, mantendo toda a aritmética inteira exata.",
    pitfalls: [
      "As entradas de a e b devem estar normalizadas em [0, mod).",
      "O tamanho da convolução |a| + |b| - 1 não pode exceder 2^a (para 998244353, 2^23).",
    ],
    visuals: [
      {
        kind: "steps",
        title: "Pipeline da convolução com NTT / FFT",
        columns: ["Passo", "Operação", "Custo"],
        rows: [
          { cells: ["1. Padding", "Estender A e B para potência de 2 >= |A|+|B|-1", "O(N)"] },
          { cells: ["2. Transformada", "ntt(A) e ntt(B) no domínio de frequência", "O(N log N)"] },
          {
            cells: [
              "3. Produto + Inversa",
              "Multiplicar ponto a ponto e aplicar NTT inversa",
              "O(N log N)",
            ],
          },
        ],
      },
    ],
  },
};
