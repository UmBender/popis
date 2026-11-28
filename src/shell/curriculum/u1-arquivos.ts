import { ex, type ShellUnit } from "./shared";

export const U1_ARQUIVOS: ShellUnit = {
  id: "u1-arquivos",
  number: 1,
  title: "Arquivos",
  lessons: [
    {
      id: "u1-nav",
      unitId: "u1-arquivos",
      title: "Navegar pastas com ls e cd",
      explanation:
        "Use ls -la para enxergar todos os arquivos da pasta e ls -lh para tamanhos legíveis. Com cd você troca de diretório e cd - alterna rápido para a pasta onde estava antes.",
      helpKeys: ["ls", "cd"],
      commands: ["ls -la", "ls -lh", "cd pasta", "cd -"],
      example: {
        fixture: "files",
        steps: [
          { cmd: "ls -la", note: "Mostra permissões, tamanhos e arquivos ocultos." },
          { cmd: "cd sub", note: "Entra na subpasta do problema." },
          { cmd: "cd -", note: "Volta imediatamente para a pasta anterior." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a.cpp", "in1", "sub/", ".hidden"],
          ["$ pwd", "/home/contest"],
          "Liste todos os arquivos da pasta atual, incluindo ocultos, em formato longo.",
          "ls -la",
        ),
        ex("~/contest/sub", ["a.cpp", "in1"], ["$ cd sub"], "Volte para a pasta anterior.", "cd -"),
        ex(
          "~",
          ["contest/", "notes.txt"],
          ["$ ls", "contest  notes.txt"],
          "Entre na pasta contest.",
          "cd contest",
        ),
      ],
      practiceKinds: ["arquivos"],
    },
    {
      id: "u1-files",
      unitId: "u1-arquivos",
      title: "Criar, copiar, mover e limpar arquivos",
      explanation:
        "mkdir -p cria toda a árvore de pastas sem reclamar se ela já existir. cp copia, mv renomeia ou move, cat imprime um arquivo e rm -f apaga sem pedir confirmação.",
      helpKeys: ["mkdir", "cp", "mv", "cat", "rm"],
      commands: ["mkdir -p", "cp", "mv", "cat", "rm -f"],
      example: {
        fixture: "files",
        steps: [
          { cmd: "mkdir -p work/day1", note: "-p cria pastas intermediárias de uma vez." },
          { cmd: "cp a.cpp work/day1/sol.cpp", note: "Copia o código-fonte para a nova pasta." },
          { cmd: "cat in1", note: "Confere o conteúdo da entrada de teste." },
          { cmd: "rm -f tmp.out", note: "Remove o temporário sem falhar se já sumiu." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls", "a.cpp  in1"],
          "Crie a pasta a/b/c criando diretórios intermediários se preciso.",
          "mkdir -p a/b/c",
        ),
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls", "a.cpp  in1"],
          "Copie a.cpp para backup.cpp.",
          "cp a.cpp backup.cpp",
        ),
        ex(
          "~/contest",
          ["a.cpp", "tmp.out"],
          ["$ ls", "a.cpp  tmp.out"],
          "Remova tmp.out sem pedir confirmação.",
          "rm -f tmp.out",
        ),
      ],
      unlocksKind: "arquivos",
      practiceKinds: ["arquivos"],
    },
  ],
};
