import { ex, type ShellUnit } from "./shared";

export const U2_COMPILAR: ShellUnit = {
  id: "u2-compilar",
  number: 2,
  title: "Compilar",
  lessons: [
    {
      id: "u2-judge",
      unitId: "u2-compilar",
      title: "Flags do juiz e avisos do g++",
      explanation:
        "Na prova, compile com -O2 -std=gnu++20 para espelhar o ambiente do ICPC e use -o para escolher o nome do executável. Ligue -Wall -Wextra -Wshadow para pegar variáveis sombreadas, comparações com sinal trocado e retornos esquecidos antes de submeter.",
      helpKeys: ["g++"],
      commands: ["g++ -O2 -std=gnu++20 a.cpp -o a", "-Wall -Wextra -Wshadow"],
      example: {
        fixture: "compile",
        steps: [
          {
            cmd: "g++ -O2 -std=gnu++20 -Wall -Wextra -Wshadow a.cpp -o a",
            note: "Compila com otimização do juiz e avisos ligados.",
          },
          { cmd: "./a < in1", note: "Executa o binário gerado na entrada de exemplo." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls", "a.cpp  in1"],
          "Compile a.cpp para o executável a com -O2 e -std=gnu++20.",
          "g++ -O2 -std=gnu++20 a.cpp -o a",
        ),
        ex(
          "~/contest",
          ["sol.cpp", "in1"],
          ["$ ls", "sol.cpp  in1"],
          "Compile sol.cpp para sol com os avisos -Wall, -Wextra e -Wshadow.",
          "g++ -Wall -Wextra -Wshadow sol.cpp -o sol",
        ),
        ex(
          "~/contest",
          ["b.cpp", "in1"],
          ["$ ls", "b.cpp  in1"],
          "Compile b.cpp para b com -O2, -std=gnu++20, -Wall e -Wextra.",
          "g++ -O2 -std=gnu++20 -Wall -Wextra b.cpp -o b",
        ),
      ],
      practiceKinds: ["compilar"],
    },
    {
      id: "u2-sanitizers",
      unitId: "u2-compilar",
      title: "Debug da STL e sanitizers",
      explanation:
        "-D_GLIBCXX_DEBUG verifica índices fora do vetor e iteradores inválidos dentro da STL, enquanto -fsanitize=address,undefined detecta estouros de memória e overflow de inteiros com sinal. Como essas checagens deixam o programa bem mais lento, desligue-as quando for medir tempo de execução.",
      helpKeys: [],
      commands: ["-D_GLIBCXX_DEBUG", "-g -fsanitize=address,undefined"],
      example: {
        fixture: "compile",
        steps: [
          {
            cmd: "g++ -g -fsanitize=address,undefined a.cpp -o a",
            note: "Instrumenta o binário para pegar acessos inválidos e UB.",
          },
          {
            cmd: "g++ -std=gnu++20 -D_GLIBCXX_DEBUG a.cpp -o a",
            note: "Ativa verificações internas nos contêineres da STL.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls", "a.cpp  in1"],
          "Compile a.cpp para a com -std=gnu++20 e -D_GLIBCXX_DEBUG.",
          "g++ -std=gnu++20 -D_GLIBCXX_DEBUG a.cpp -o a",
        ),
        ex(
          "~/contest",
          ["sol.cpp", "in1"],
          ["$ ls", "sol.cpp  in1"],
          "Compile sol.cpp para sol com -g e -fsanitize=address,undefined.",
          "g++ -g -fsanitize=address,undefined sol.cpp -o sol",
        ),
        ex(
          "~/contest",
          ["b.cpp", "in1"],
          ["$ ls", "b.cpp  in1"],
          "Compile b.cpp para b com -g, -Wall e -fsanitize=address,undefined.",
          "g++ -g -Wall -fsanitize=address,undefined b.cpp -o b",
        ),
      ],
      unlocksKind: "compilar",
      practiceKinds: ["compilar"],
    },
  ],
};
