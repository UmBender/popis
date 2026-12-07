import type { KactlEntryNote } from "./index";

/** Portuguese notes and visuals for KACTL strings entries. */
export const STRINGS_NOTES: Readonly<Record<string, KactlEntryNote>> = {
  "strings/kmp": {
    when: "Calcular a função de prefixo pi[] para achar períodos de uma string ou buscar todas as ocorrências de um padrão p em um texto s.",
    explain:
      "Para cada posição i, p[i] guarda o tamanho da maior borda própria de s[0..i]. match(s, pat) concatena pat + '\\0' + s e verifica onde p[i] == |pat|.",
    pitfalls: [
      "Em match(s, pat), o separador '\\0' não pode ocorrer dentro de pat ou s; caso possa, itere diretamente sobre s mantendo o estado g.",
    ],
    visuals: [
      {
        kind: "steps",
        title: 'Função de prefixo pi[] em "abacaba"',
        columns: ["i", "s[i]", "pi[i]", "Maior borda própria de s[0..i]"],
        rows: [
          { cells: ["0", "a", "0", "—"] },
          { cells: ["1", "b", "0", "—"] },
          { cells: ["2", "a", "1", '"a"'] },
          { cells: ["3", "c", "0", "—"] },
          { cells: ["4", "a", "1", '"a"'] },
          { cells: ["5", "b", "2", '"ab"'] },
          { cells: ["6", "a", "3", '"aba"'] },
        ],
      },
    ],
  },
  "strings/zfunc": {
    when: "Obter para cada posição i o maior prefixo comum (LCP) entre S[i..] e S[0..], útil para pattern matching e compressão de períodos.",
    explain:
      "Mantém a Z-box [l, r) mais à direita já vista. Quando i < r, reaproveita z[i - l] limitado a r - i antes de expandir caractere a caractere.",
    pitfalls: [
      "z[0] é definido como 0 por convenção, e não |S|.",
      "Ao usar S = pat + '#' + text, garanta que '#' não apareça em pat nem em text.",
    ],
    visuals: [
      {
        kind: "diagram",
        title: 'Janela Z-box [l, r) em "abacaba"',
        caption: 'Em i = 4, z[4] = 3 porque "aba" coincide com o prefixo S[0..3).',
        diagram: {
          type: "range",
          items: ["a", "b", "a", "c", "a", "b", "a"],
          ranges: [
            { from: 0, to: 3, label: "prefixo S[0..3)", tone: "muted", position: "top" },
            { from: 4, to: 7, label: "Z-box [4, 7), z[4]=3", tone: "accent", position: "bottom" },
          ],
        },
      },
    ],
  },
  "strings/hashing": {
    when: "Comparar substrings em O(1), detectar substrings repetidas com busca binária ou checar palíndromos sem construir Suffix Array.",
    explain:
      "Calcula hashes polinomiais de prefixos usando aritmética módulo 2^64 - 1 (tipo H), permitindo extrair hashInterval(a, b) para [a, b) em tempo constante.",
    pitfalls: [
      "Se o problema tiver testes anti-hash determinísticos, randomizar a base C (em tempo de execução) evita colisões previsíveis.",
      "hashInterval(a, b) usa intervalo semiaberto [a, b).",
    ],
  },
  "strings/ahocorasick": {
    when: "Buscar simultaneamente um dicionário inteiro de padrões dentro de um texto ou montar DP sobre estados de prefixos de múltiplos padrões.",
    explain:
      "Constrói uma trie dos padrões e calcula links de falha (back) via BFS. Também mantém output links (end) para saltar diretamente para padrões que terminam no sufixo atual.",
    pitfalls: [
      "O alfabeto padrão tem 26 letras maiúsculas ('A'..'Z'); ajuste alpha e first se o texto usar minúsculas ou dígitos.",
      "Padrões vazios não são permitidos; padrões duplicados compartilham o mesmo nó final.",
    ],
  },
  "strings/suffixarray": {
    when: "Ordenar todos os sufixos de uma string e obter o vetor LCP entre sufixos adjacentes para contar substrings distintas ou achar a maior substring repetida.",
    explain:
      "Ordena sufixos por prefixos de tamanho 2^k usando counting sort em O(N log N) e calcula o array lcp[] em O(N) pelo algoritmo de Kasai.",
    pitfalls: [
      "A string de entrada não pode conter o caractere nulo '\\0' (que é usado como sentinela interno).",
      "sa tem tamanho N + 1 e sa[0] sempre é N (o sufixo vazio).",
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Contagem de substrings distintas com SuffixArray + LCP",
        lang: "cpp",
        rows: [
          {
            code: "SuffixArray sa(s);",
            note: "sa[0] = n (vazio); sa[1..n] são os sufixos não vazios em ordem.",
          },
          {
            code: "ans += n - sa.sa[i] - sa.lcp[i];",
            note: "Cada sufixo contribui com (tamanho - lcp[i]) novas substrings.",
          },
        ],
      },
    ],
  },
};
