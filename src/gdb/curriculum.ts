import { COMMAND_TABLE } from "./commands";
import type { GdbLesson, GdbUnit, OutputRefEntry } from "./curriculum/shared";
import { U1_PREPARAR } from "./curriculum/u1-preparar";
import { U10_FORMATOS } from "./curriculum/u10-formatos";
import { U11_EXPRESSOES } from "./curriculum/u11-expressoes";
import { U12_ARRAYS } from "./curriculum/u12-arrays";
import { U13_STRUCTS } from "./curriculum/u13-structs";
import { U14_MEMORIA } from "./curriculum/u14-memoria";
import { U15_CACAR } from "./curriculum/u15-cacar";
import { U2_BREAKPOINTS } from "./curriculum/u2-breakpoints";
import { U3_ANDAR } from "./curriculum/u3-andar";
import { U4_OLHAR } from "./curriculum/u4-olhar";
import { U5_PILHA } from "./curriculum/u5-pilha";
import { U6_CONDICOES } from "./curriculum/u6-condicoes";
import { U7_VIGIAS } from "./curriculum/u7-vigias";
import { U8_MUDAR } from "./curriculum/u8-mudar";
import { U9_CRASH } from "./curriculum/u9-crash";

export type {
  GdbCommandExercise,
  GdbExampleStep,
  GdbLesson,
  GdbLessonExample,
  GdbLessonExercise,
  GdbOutputExercise,
  GdbUnit,
  OutputRefEntry,
} from "./curriculum/shared";

export const GDB_UNITS: readonly GdbUnit[] = [
  U1_PREPARAR,
  U2_BREAKPOINTS,
  U3_ANDAR,
  U4_OLHAR,
  U5_PILHA,
  U6_CONDICOES,
  U7_VIGIAS,
  U8_MUDAR,
  U9_CRASH,
  U10_FORMATOS,
  U11_EXPRESSOES,
  U12_ARRAYS,
  U13_STRUCTS,
  U14_MEMORIA,
  U15_CACAR,
];

export const GDB_LESSONS: readonly GdbLesson[] = GDB_UNITS.flatMap((u) => u.lessons);

const LESSON_BY_ID: ReadonlyMap<string, GdbLesson> = new Map(GDB_LESSONS.map((l) => [l.id, l]));

const LESSON_BY_KEY: ReadonlyMap<string, GdbLesson> = new Map(
  GDB_LESSONS.flatMap((lesson) => lesson.helpKeys.map((key) => [key, lesson] as const)),
);

const COMMAND_DESCRIPTIONS: ReadonlyMap<string, string> = new Map(
  COMMAND_TABLE.map((c) => [c.key, c.text] as const),
);

export function gdbLessonById(id: string): GdbLesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function gdbLessonForCommand(key: string): GdbLesson | undefined {
  return LESSON_BY_KEY.get(key);
}

export function gdbCommandDescription(key: string): string | undefined {
  return COMMAND_DESCRIPTIONS.get(key);
}

export const OUTPUT_FORMAT_TABLE: readonly OutputRefEntry[] = [
  { key: "p/x", syntax: "p/x expr", text: "hexadecimal em complemento de dois na largura do tipo" },
  { key: "p/u", syntax: "p/u expr", text: "decimal sem sinal na largura do tipo" },
  { key: "p/t", syntax: "p/t expr", text: "binário sem zeros à esquerda" },
  { key: "p/o", syntax: "p/o expr", text: "octal com prefixo 0" },
  { key: "p/c", syntax: "p/c expr", text: "byte baixo como código numérico + caractere" },
  {
    key: "div-c",
    syntax: "p -7 / 2",
    text: "divisão inteira truncada para zero e resto com sinal do dividendo",
  },
  { key: "casts", syntax: "p (unsigned)-1", text: "casts modulares e promoções inteiras de C" },
  { key: "@", syntax: "p a[1]@3 / *ptr@3", text: "fatia artificial de N elementos consecutivos" },
  {
    key: "repeats",
    syntax: "<repeats N times>",
    text: "compactação automática acima de 10 itens iguais",
  },
  { key: "char[]", syntax: "p str", text: "string com \\000 (descarta só o último '\\0')" },
  { key: "struct-ptr", syntax: "p *h->next", text: "campos nomeados e navegação com * e ->" },
  { key: "whatis", syntax: "whatis expr", text: "mostra type = ... resumido" },
  { key: "nullptr", syntax: "p *np", text: "0x0 e erro Cannot access memory at address 0x0" },
  {
    key: "sizeof",
    syntax: "p sizeof(T)",
    text: "tamanho em bytes com alinhamento e padding x86-64",
  },
  { key: "x/Nxb", syntax: "x/4xb &n", text: "bytes em hex preenchido (ordem little-endian)" },
  { key: "x/Ndw", syntax: "x/4dw arr", text: "N words de 4 bytes em decimal com sinal" },
  { key: "x/s", syntax: "x/s str", text: "string C lida até o primeiro byte nulo" },
];

const LESSON_BY_OUTPUT_KEY: ReadonlyMap<string, GdbLesson> = new Map(
  GDB_LESSONS.flatMap((lesson) =>
    (lesson.outputHelpKeys ?? []).map((key) => [key, lesson] as const),
  ),
);

export function isOutputLesson(lesson: GdbLesson): boolean {
  return lesson.practiceOutputKinds !== undefined && lesson.practiceOutputKinds.length > 0;
}

export function gdbLessonForOutputKey(key: string): GdbLesson | undefined {
  return LESSON_BY_OUTPUT_KEY.get(key);
}
