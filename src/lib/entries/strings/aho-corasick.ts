import type { LibraryDraft } from "../../model";
import code from "./aho-corasick.cpp?raw";
import example from "./aho-corasick.example.cpp?raw";

export const ahoCorasick: LibraryDraft = {
  id: "aho-corasick",
  group: "strings",
  title: "Aho-Corasick",
  archetype: "structure",
  origin: "strings/aho-corasick.cpp",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "Muitos padrões procurados num texto de uma vez: contar ocorrências de cada um, saber quantos terminam em cada posição ou fazer DP sobre os estados do autômato.",
  whenNot: "Com um padrão só, use KMP; para consultar só prefixos de palavras, use trie.",
  io: "Entrada: padrões não vazios com letras em `[Base, Base + A)`, e o texto no mesmo alfabeto; `build` vem depois do último `add` e antes de `next` e `count`.\nSaída: `add` devolve o id; `count(text)[id]` é o número de ocorrências, com sobreposições; `t[v].out` é quantos padrões terminam na posição atual, contando repetidos.\nBordas: o texto vazio vale; padrão vazio não é aceito.\nEfeitos: `build` completa as transições e acumula `out` pelos links de sufixo; chame-o uma vez só.",
  complexity: {
    time: "O(soma dos |padrões| · A) para montar, O(1) por letra, O(|texto| + nós) em `count`",
    memory: "O(soma dos |padrões| · A)",
  },
  example: { title: "Padrões que se sobrepõem", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Autômato de he, she, hers e his",
      caption:
        "link: o nó do maior sufixo próprio que também é prefixo; fim: um padrão termina no nó.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "root", label: "·" },
          { id: "h", label: "h", parent: "root", note: "link ·" },
          { id: "he", label: "e", parent: "h", note: "fim he" },
          { id: "her", label: "r", parent: "he", note: "link ·" },
          { id: "hers", label: "s", parent: "her", note: "fim, link s" },
          { id: "hi", label: "i", parent: "h", note: "link ·" },
          { id: "his", label: "s", parent: "hi", note: "fim, link s" },
          { id: "s", label: "s", parent: "root", note: "link ·" },
          { id: "sh", label: "h", parent: "s", note: "link h" },
          { id: "she", label: "e", parent: "sh", note: "out 2, link he" },
        ],
      },
    },
  ],
  pitfalls: [
    "contagens zeradas ou acesso a `-1` → `next` ou `count` antes de `build`, ou `add` depois dele → insira todos os padrões e só então chame `build`",
    "posições contadas a mais → padrão vazio inserido na raiz → filtre os padrões vazios antes do `add`",
    "acesso fora do vetor → letra fora de `[Base, Base + A)` → ajuste `A` e `Base` ou filtre a entrada",
    "resposta maior que o número de padrões distintos → `out` conta padrões repetidos → remova os repetidos se quiser contar distintos",
    "memória estourada → soma dos tamanhos grande com alfabeto grande, pois cada nó guarda `A` transições → reduza o alfabeto",
  ],
  stress: "strings/aho-corasick.cpp",
};
