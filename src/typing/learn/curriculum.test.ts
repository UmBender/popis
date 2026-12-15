import { describe, expect, it } from "vitest";
import {
  LESSON_ACCURACY_TARGET,
  LESSON_STAGES,
  STAGE_LABELS,
  STAGE_LENGTHS,
  UNIT_TEST_ACCURACY_TARGET,
  UNIT_WPM_TARGETS,
  curriculum,
  evaluateStage,
  isLessonUnlocked,
  isStageUnlocked,
  lessonPassed,
  nextLesson,
  nextStage,
  stagePassed,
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
    expect(LESSON_STAGES).toEqual([1, 2, 3]);
    expect(STAGE_LABELS).toEqual({ 1: "Curta", 2: "Longa", 3: "Ritmo" });
    expect(STAGE_LENGTHS).toEqual({ 1: 65, 2: 200, 3: 150 });
    expect(UNIT_WPM_TARGETS).toEqual({
      "home-row": 12,
      index: 15,
      "top-1": 15,
      "top-2": 18,
      bottom: 18,
      shift: 20,
      numbers: 20,
      punctuation: 24,
      accents: 24,
      "cp-1": 25,
      "cp-2": 25,
      final: 30,
    });
  });

  it("curriculum for us has 11 units with 6 6 9 8 7 7 7 6 5 6 3 lessons", () => {
    const units = curriculum("us");
    expect(units.map((u) => u.id)).toEqual(UNIT_IDS);
    expect(units.map((u) => u.lessons.length)).toEqual([6, 6, 9, 8, 7, 7, 7, 6, 5, 6, 3]);
    expect(units[0]?.title).toBe("Fileira base");
    expect(units[10]?.title).toBe("Treino final");
  });

  it("curriculum for abnt2 has 12 units with the accents unit before cp-1", () => {
    const units = curriculum("abnt2");
    const ids = [...UNIT_IDS];
    ids.splice(ids.indexOf("cp-1"), 0, "accents");
    expect(units.map((u) => u.id)).toEqual(ids);
    expect(units.map((u) => u.lessons.length)).toEqual([6, 6, 9, 8, 7, 7, 7, 6, 6, 5, 6, 3]);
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
    expect(accents.lessons[5]!.wpmTarget).toBe(24);
    expect(accents.lessons[5]!.stages.map((s) => s.wpmTarget)).toEqual([null, null, 24]);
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
        const wpm = UNIT_WPM_TARGETS[unit.id];
        for (const lesson of unit.lessons) {
          if (lesson.kind === "new-keys") seen = new Set([...seen, ...lesson.focusKeys]);
          expect(new Set(lesson.keys)).toEqual(seen);
          const acc = lesson.kind === "unit-test" ? 0.97 : 0.95;
          expect(lesson.accuracyTarget).toBe(acc);
          expect(lesson.wpmTarget).toBe(wpm);
          expect(lesson.stages).toHaveLength(3);
          expect(lesson.stages[0]).toMatchObject({
            stage: 1,
            label: "Curta",
            length: STAGE_LENGTHS[1],
            accuracyTarget: acc,
            wpmTarget: null,
            maxSeconds: null,
          });
          expect(lesson.stages[1]).toMatchObject({
            stage: 2,
            label: "Longa",
            length: STAGE_LENGTHS[2],
            accuracyTarget: acc,
            wpmTarget: null,
            maxSeconds: null,
          });
          expect(lesson.stages[2]).toMatchObject({
            stage: 3,
            label: "Ritmo",
            length: STAGE_LENGTHS[3],
            accuracyTarget: acc,
            wpmTarget: wpm,
            maxSeconds: Math.ceil((STAGE_LENGTHS[3] / 5 / wpm) * 60),
          });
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
    expect(lessonPassed(home!.lessons[0]!, { accuracy: 0.95, wpm: 12 })).toBe(true);
    expect(lessonPassed(home!.lessons[0]!, { accuracy: 0.94, wpm: 99 })).toBe(false);
    expect(lessonPassed(home!.lessons[5]!, { accuracy: 0.96, wpm: 99 })).toBe(false);
    expect(lessonPassed(cp1, { accuracy: 1, wpm: 24.9 })).toBe(false);
    expect(lessonPassed(cp1, { accuracy: 1, wpm: 25 })).toBe(true);
  });

  it("each lesson defines three stages with distinct lengths and stage 3 pace targets", () => {
    const units = curriculum("abnt2");
    const first = units[0]!.lessons[0]!;
    const last = units[units.length - 1]!.lessons[2]!;
    expect(first.stages.map((s) => s.length)).toEqual([65, 200, 150]);
    expect(first.stages[0].maxSeconds).toBeNull();
    expect(first.stages[1].maxSeconds).toBeNull();
    expect(first.stages[2].wpmTarget).toBe(12);
    expect(first.stages[2].maxSeconds).toBe(150);
    expect(last.stages[2].wpmTarget).toBe(30);
    expect(last.stages[2].maxSeconds).toBe(60);
    expect(first.stages[2].maxSeconds!).toBeGreaterThan(last.stages[2].maxSeconds!);
  });

  it("evaluateStage and stagePassed enforce accuracy on all stages and both WPM and maxSeconds on stage 3", () => {
    const [home] = curriculum("abnt2");
    const stage1 = home!.lessons[0]!.stages[0];
    const stage2 = home!.lessons[0]!.stages[1];
    const stage3 = home!.lessons[0]!.stages[2];
    const unitTestStage3 = home!.lessons[5]!.stages[2];

    expect(evaluateStage(stage1, { accuracy: 0.95, wpm: 1, elapsedMs: 600000 })).toEqual({
      passed: true,
      accuracyOk: true,
      paceOk: true,
    });
    expect(stagePassed(stage2, { accuracy: 0.94, wpm: 80, elapsedMs: 30000 })).toBe(false);

    expect(evaluateStage(stage3, { accuracy: 0.95, wpm: 12, elapsedMs: 150000 })).toEqual({
      passed: true,
      accuracyOk: true,
      paceOk: true,
    });
    expect(evaluateStage(stage3, { accuracy: 0.94, wpm: 15, elapsedMs: 120000 })).toEqual({
      passed: false,
      accuracyOk: false,
      paceOk: true,
    });
    expect(evaluateStage(stage3, { accuracy: 0.98, wpm: 11.9, elapsedMs: 151000 })).toEqual({
      passed: false,
      accuracyOk: true,
      paceOk: false,
    });
    expect(evaluateStage(stage3, { accuracy: 0.98, wpm: 12.1, elapsedMs: 150001 })).toEqual({
      passed: false,
      accuracyOk: true,
      paceOk: false,
    });
    expect(evaluateStage(stage3, { accuracy: 0.9, wpm: 0, elapsedMs: 0 })).toEqual({
      passed: false,
      accuracyOk: false,
      paceOk: false,
    });
    expect(stagePassed(unitTestStage3, { accuracy: 0.96, wpm: 20, elapsedMs: 90000 })).toBe(false);
    expect(stagePassed(unitTestStage3, { accuracy: 0.97, wpm: 12, elapsedMs: 150000 })).toBe(true);
  });

  it("isStageUnlocked and nextStage advance 1 -> 2 -> 3 before unlocking the next lesson", () => {
    const units = curriculum("abnt2");
    expect(isStageUnlocked(units, "home-row-1", 1, new Set(), {})).toBe(true);
    expect(isStageUnlocked(units, "home-row-1", 2, new Set(), {})).toBe(false);
    expect(isStageUnlocked(units, "home-row-1", 3, new Set(), { "home-row-1": [1] })).toBe(false);
    expect(isStageUnlocked(units, "home-row-1", 2, new Set(), { "home-row-1": [1] })).toBe(true);
    expect(isStageUnlocked(units, "home-row-1", 3, new Set(), { "home-row-1": [1, 2] })).toBe(true);
    expect(isStageUnlocked(units, "home-row-2", 1, new Set(), { "home-row-1": [1, 2] })).toBe(
      false,
    );
    expect(
      isStageUnlocked(units, "home-row-2", 1, new Set(["home-row-1"]), {
        "home-row-1": [1, 2, 3],
      }),
    ).toBe(true);
    expect(isStageUnlocked(units, "nope-1", 1, new Set(), {})).toBe(false);

    expect(nextStage(units, new Set(), {})?.stage.stage).toBe(1);
    expect(nextStage(units, new Set(), { "home-row-1": [1] })?.lesson.id).toBe("home-row-1");
    expect(nextStage(units, new Set(), { "home-row-1": [1] })?.stage.stage).toBe(2);
    expect(nextStage(units, new Set(), { "home-row-1": [1, 2] })?.stage.stage).toBe(3);
    expect(nextStage(units, new Set(["home-row-1"]), { "home-row-1": [1, 2, 3] })?.lesson.id).toBe(
      "home-row-2",
    );
    expect(
      nextStage(units, new Set(["home-row-1"]), { "home-row-1": [1, 2, 3] })?.stage.stage,
    ).toBe(1);
    expect(nextStage(units, new Set(), { "home-row-1": [1, 2, 3] })?.stage.stage).toBe(1);

    const all = new Set(units.flatMap((u) => u.lessons.map((l) => l.id)));
    expect(nextStage(units, all, {})).toBeNull();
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
    expect(all.size).toBe(70);
    expect(nextLesson(units, all)).toBeNull();
  });

  it("exposes all seven positioning drill kinds with stable ids and full unit targets", () => {
    const expectedIds = [
      "index-homing",
      "index-split",
      "top-1-homing",
      "top-1-anchor-f",
      "top-1-anchor-j",
      "top-2-anchor-f",
      "top-2-anchor-j",
      "top-2-split",
      "bottom-isolation",
      "bottom-sfb",
      "shift-opposite",
      "numbers-homing-reset",
      "punctuation-homing-reset",
    ];
    const expectedKinds = [
      "anchor-hold",
      "homing-return",
      "finger-isolation",
      "center-split",
      "blind-homing-reset",
      "same-finger-bigram",
      "opposite-shift",
    ];
    for (const layout of KEYBOARD_LAYOUTS) {
      const units = curriculum(layout);
      const lessons = units.flatMap((u) => u.lessons);
      const byId = new Map(lessons.map((l) => [l.id, l]));
      for (const id of expectedIds) {
        expect(byId.has(id), `${layout} missing ${id}`).toBe(true);
      }
      const kinds = new Set(lessons.map((l) => l.kind));
      for (const kind of expectedKinds) {
        expect(kinds.has(kind as never), `${layout} missing kind ${kind}`).toBe(true);
      }
      expect(byId.get("top-1-anchor-f")?.anchorKey).toBe("f");
      expect(byId.get("top-1-anchor-j")?.anchorKey).toBe("j");
      expect(byId.get("top-2-anchor-f")?.anchorKey).toBe("f");
      expect(byId.get("top-2-anchor-j")?.anchorKey).toBe("j");
      expect(byId.get("shift-opposite")?.oppositeShift).toBe(true);

      for (const unit of units) {
        const testIndex = unit.lessons.findIndex((l) => l.kind === "unit-test");
        expect(testIndex).toBe(unit.lessons.length - 1);
      }
    }
  });

  it("preserves existing lesson ids across all units", () => {
    const abnt2 = curriculum("abnt2");
    const ids = new Set(abnt2.flatMap((u) => u.lessons.map((l) => l.id)));
    const preserved = [
      "home-row-1",
      "home-row-6",
      "index-1",
      "index-2",
      "index-3",
      "index-4",
      "top-1-1",
      "top-1-5",
      "top-1-6",
      "top-2-1",
      "top-2-4",
      "top-2-5",
      "bottom-1",
      "bottom-4",
      "bottom-5",
      "shift-1",
      "shift-5",
      "shift-6",
      "numbers-1",
      "numbers-5",
      "numbers-6",
      "punctuation-1",
      "punctuation-4",
      "punctuation-5",
      "accents-1",
      "accents-6",
      "cp-1-1",
      "cp-1-5",
      "cp-2-1",
      "cp-2-6",
      "final-1",
      "final-3",
    ];
    for (const id of preserved) {
      expect(ids.has(id), `missing preserved id ${id}`).toBe(true);
    }
  });

  it("technique lessons keep 3 stages and full unit accuracy and wpm targets", () => {
    const coreKinds = new Set(["new-keys", "practice", "unit-test"]);
    for (const layout of KEYBOARD_LAYOUTS) {
      for (const unit of curriculum(layout)) {
        const wpm = UNIT_WPM_TARGETS[unit.id];
        for (const lesson of unit.lessons) {
          if (coreKinds.has(lesson.kind)) continue;
          expect(lesson.accuracyTarget).toBe(LESSON_ACCURACY_TARGET);
          expect(lesson.wpmTarget).toBe(wpm);
          expect(lesson.stages).toHaveLength(3);
          expect(lesson.stages[2].wpmTarget).toBe(wpm);
          expect(lesson.stages[2].accuracyTarget).toBe(LESSON_ACCURACY_TARGET);
          expect(lesson.stages[2].maxSeconds).not.toBeNull();
        }
      }
    }
  });
});
