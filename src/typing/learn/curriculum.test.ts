import { describe, expect, it } from "vitest";
import {
  LESSON_ACCURACY_TARGET,
  LESSON_LENGTH,
  UNIT_TEST_ACCURACY_TARGET,
  UNIT_WPM_TARGETS,
  curriculum,
  isLessonUnlocked,
  lessonPassed,
  nextLesson,
} from "./curriculum";
import { ACCENTED_CHARS, composition } from "./accents";
import { KEYBOARD_LAYOUTS, keyStroke } from "./layouts";

const UNIT_IDS = [
  "home-row",
  "index",
  "top-1",
  "top-2",
  "bottom",
  "shift",
  "numbers",
  "punctuation",
  "cp-1",
  "cp-2",
  "final",
];

describe("curriculum", () => {
  it("targets live in one place with the owner's values", () => {
    expect(LESSON_ACCURACY_TARGET).toBe(0.95);
    expect(UNIT_TEST_ACCURACY_TARGET).toBe(0.97);
    expect(LESSON_LENGTH).toBe(40);
    expect(UNIT_WPM_TARGETS).toEqual({ "cp-1": 15, "cp-2": 20, final: 30 });
  });

  it("curriculum for us has 11 units with 6 4 6 5 5 6 6 5 5 6 3 lessons", () => {
    const units = curriculum("us");
    expect(units.map((u) => u.id)).toEqual(UNIT_IDS);
    expect(units.map((u) => u.lessons.length)).toEqual([6, 4, 6, 5, 5, 6, 6, 5, 5, 6, 3]);
    expect(units[0]?.title).toBe("Fileira base");
    expect(units[10]?.title).toBe("Treino final");
  });

  it("curriculum for abnt2 has 12 units with the accents unit before cp-1", () => {
    const units = curriculum("abnt2");
    const ids = [...UNIT_IDS];
    ids.splice(ids.indexOf("cp-1"), 0, "accents");
    expect(units.map((u) => u.id)).toEqual(ids);
    expect(units.map((u) => u.lessons.length)).toEqual([6, 4, 6, 5, 5, 6, 6, 5, 6, 5, 6, 3]);
    expect(units[0]?.title).toBe("Fileira base");
    expect(units[11]?.title).toBe("Treino final");
  });

  it("accents unit on abnt2 teaches the accented vowels in four new-keys lessons", () => {
    const found = curriculum("abnt2").find((u) => u.id === "accents");
    expect(found).toBeDefined();
    const accents = found!;
    expect(accents.title).toBe("Acentos");
    expect(accents.lessons.map((l) => l.kind)).toEqual([
      "new-keys",
      "new-keys",
      "new-keys",
      "new-keys",
      "practice",
      "unit-test",
    ]);
    expect(accents.lessons.map((l) => l.title)).toEqual([
      "á é í",
      "ó ú à",
      "ã õ â",
      "ê ô",
      "Prática",
      "Teste da unidade",
    ]);
    expect(accents.lessons[5]!.focusKeys).toEqual([...ACCENTED_CHARS]);
    expect(accents.lessons[5]!.wpmTarget).toBeNull();
  });

  it("home row lessons teach f j, d k, s l, a ç on abnt2 and a ; on us", () => {
    const abnt2 = curriculum("abnt2")[0]!.lessons;
    expect(abnt2.map((l) => l.kind)).toEqual([
      "new-keys",
      "new-keys",
      "new-keys",
      "new-keys",
      "practice",
      "unit-test",
    ]);
    expect(abnt2.map((l) => l.focusKeys)).toEqual([
      ["f", "j"],
      ["d", "k"],
      ["s", "l"],
      ["a", "ç"],
      ["f", "j", "d", "k", "s", "l", "a", "ç"],
      ["f", "j", "d", "k", "s", "l", "a", "ç"],
    ]);
    expect(abnt2.map((l) => l.id)).toEqual([
      "home-row-1",
      "home-row-2",
      "home-row-3",
      "home-row-4",
      "home-row-5",
      "home-row-6",
    ]);
    expect(abnt2.map((l) => l.title)).toEqual([
      "f j",
      "d k",
      "s l",
      "a ç",
      "Prática",
      "Teste da unidade",
    ]);
    expect(abnt2[1]!.keys).toEqual(["f", "j", "d", "k"]);
    expect(curriculum("us")[0]!.lessons[3]!.focusKeys).toEqual(["a", ";"]);
  });

  it("new keys come in blocks of ceil(n / 4)", () => {
    const units = curriculum("abnt2");
    expect(units[4]!.lessons[0]!.focusKeys).toEqual(["z", "x", "c"]);
    expect(units[5]!.lessons[3]!.focusKeys).toEqual(["V", "W", "X", "Y", "Z"]);
    expect(units[6]!.lessons[3]!.focusKeys).toEqual(["0"]);
    expect(units[7]!.lessons[0]!.focusKeys).toEqual([";", ":"]);
    expect(curriculum("us")[7]!.lessons[0]!.focusKeys).toEqual([":", "'"]);
    expect(units[10]!.lessons[3]!.focusKeys).toEqual(["|", "_"]);
  });

  it("final unit has two practice lessons and a test with no new keys", () => {
    const final = curriculum("us")[10]!;
    expect(final.lessons.map((l) => l.kind)).toEqual(["practice", "practice", "unit-test"]);
    expect(final.lessons[2]!.focusKeys).toEqual([]);
  });

  it.each(KEYBOARD_LAYOUTS)(
    "every lesson on %s has its targets and seen keys the layout can type",
    (layout) => {
      let seen = new Set<string>();
      for (const unit of curriculum(layout)) {
        const wpm = (UNIT_WPM_TARGETS as Record<string, number>)[unit.id] ?? null;
        for (const lesson of unit.lessons) {
          if (lesson.kind === "new-keys") seen = new Set([...seen, ...lesson.focusKeys]);
          expect(new Set(lesson.keys)).toEqual(seen);
          expect(lesson.accuracyTarget).toBe(lesson.kind === "unit-test" ? 0.97 : 0.95);
          expect(lesson.wpmTarget).toBe(wpm);
          for (const k of lesson.keys)
            expect(keyStroke(layout, k) ?? composition(layout, k), `${layout} ${k}`).not.toBeNull();
        }
      }
      expect(seen.size).toBe(
        8 + 2 + 4 + 6 + 9 + 26 + 10 + (layout === "abnt2" ? 6 + 11 : 5) + 6 + 11,
      );
    },
  );

  it("lessonPassed checks accuracy and the WPM target when there is one", () => {
    const [home] = curriculum("abnt2");
    const cp1 = curriculum("abnt2")[9]!.lessons[0]!;
    expect(lessonPassed(home!.lessons[0]!, { accuracy: 0.95, wpm: 1 })).toBe(true);
    expect(lessonPassed(home!.lessons[0]!, { accuracy: 0.94, wpm: 99 })).toBe(false);
    expect(lessonPassed(home!.lessons[5]!, { accuracy: 0.96, wpm: 99 })).toBe(false);
    expect(lessonPassed(cp1, { accuracy: 1, wpm: 14.9 })).toBe(false);
    expect(lessonPassed(cp1, { accuracy: 1, wpm: 15 })).toBe(true);
  });

  it("isLessonUnlocked opens only the first lesson or one whose predecessor passed", () => {
    const units = curriculum("abnt2");
    expect(isLessonUnlocked(units, "home-row-1", new Set())).toBe(true);
    expect(isLessonUnlocked(units, "home-row-2", new Set())).toBe(false);
    expect(isLessonUnlocked(units, "home-row-2", new Set(["home-row-1"]))).toBe(true);
    expect(isLessonUnlocked(units, "index-1", new Set(["home-row-1"]))).toBe(false);
    expect(isLessonUnlocked(units, "index-1", new Set(["home-row-6"]))).toBe(true);
    expect(isLessonUnlocked(units, "nope-1", new Set(["home-row-1"]))).toBe(false);
  });

  it("nextLesson is the first lesson not passed and null when all passed", () => {
    const units = curriculum("us");
    expect(nextLesson(units, new Set())?.id).toBe("home-row-1");
    expect(nextLesson(units, new Set(["home-row-1", "home-row-3"]))?.id).toBe("home-row-2");
    const all = new Set(units.flatMap((u) => u.lessons.map((l) => l.id)));
    expect(all.size).toBe(57);
    expect(nextLesson(units, all)).toBeNull();
  });
});
