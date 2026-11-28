import { t16Lesson, type Unit } from "./shared";

// Unit 15: Macros e números (the 4 macro & <C-a> lessons from T16)
export const U15_MACROS: Unit = {
  id: "u15-macros",
  number: 15,
  title: "Macros e números",
  lessons: [
    t16Lesson("u15-macros", "number-lines", ["q", "@a"]),
    t16Lesson("u15-macros", "declarations-to-cin", ["@@", "9@a"]),
    t16Lesson("u15-macros", "array-initializer", []),
    t16Lesson("u15-macros", "increment-indexes", ["<C-a>", "<C-x>"]),
  ],
};
