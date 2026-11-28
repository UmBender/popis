import { t16Lesson, type Unit } from "./shared";

// Unit 14: Registradores (the 4 register lessons from T16)
export const U14_REGISTERS: Unit = {
  id: "u14-registers",
  number: 14,
  title: "Registradores",
  lessons: [
    t16Lesson("u14-registers", "copy-block", ['"a', '"A']),
    t16Lesson("u14-registers", "delete-debug-line", ['"_', '"0']),
    t16Lesson("u14-registers", "paste-saved-text", ['"1', '"-', '""']),
    t16Lesson("u14-registers", "swap-columns", ["i_<C-r>"]),
  ],
};
