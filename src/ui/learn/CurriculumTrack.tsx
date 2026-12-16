import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "../common/Button";
import { isControl, isField } from "../shell/Shell";
import { LearnTrack, type LearnSectionStatus, type LearnTrackSection } from "./LearnTrack";
import "./CurriculumTrack.css";

export type CurriculumTrackUnit = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly { readonly id: string; readonly title: string }[];
};

export type CurriculumTrackProps = {
  readonly units: readonly CurriculumTrackUnit[];
  readonly completedSet: ReadonlySet<string>;
  readonly onSelectLesson: (lessonId: string) => void;
};

/** Opens the next uncompleted lesson on plain Enter while viewing the unit list. */
export function useOpenNextLessonOnEnter(
  hasOpenLesson: boolean,
  findNextId: () => string | null,
  onOpen: (id: string) => void,
): void {
  const latest = useRef({ hasOpenLesson, findNextId, onOpen });
  useEffect(() => {
    latest.current = { hasOpenLesson, findNextId, onOpen };
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cur = latest.current;
      if (cur.hasOpenLesson || e.key !== "Enter" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isField(e.target) || isControl(e.target)) return;
      const nextId = cur.findNextId();
      if (nextId !== null) {
        e.preventDefault();
        cur.onOpen(nextId);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);
}

/** Shared Aprender track of Vim, GDB, Shell and Regex: Continuar bar plus LearnTrack bands (T139). */
export function CurriculumTrack({
  units,
  completedSet,
  onSelectLesson,
}: CurriculumTrackProps): ReactNode {
  const all = units.flatMap((unit) => unit.lessons);
  const nextId = all.find((lesson) => !completedSet.has(lesson.id))?.id ?? null;
  const doneTotal = all.filter((lesson) => completedSet.has(lesson.id)).length;

  const sections: LearnTrackSection[] = units.map((unit) => {
    const doneCount = unit.lessons.filter((lesson) => completedSet.has(lesson.id)).length;
    const status: LearnSectionStatus =
      doneCount === unit.lessons.length
        ? "done"
        : unit.lessons.some((lesson) => lesson.id === nextId)
          ? "current"
          : "available";
    return {
      id: unit.id,
      title: `${String(unit.number)}. ${unit.title}`,
      progress: `${String(doneCount)}/${String(unit.lessons.length)} concluídas`,
      status,
      tasks: unit.lessons.map((lesson) => {
        const done = completedSet.has(lesson.id);
        return {
          id: lesson.id,
          title: lesson.title,
          meta: done ? "✓" : undefined,
          status: done ? "done" : lesson.id === nextId ? "current" : "available",
          ariaLabel: done ? `${lesson.title} — feito` : lesson.title,
          onSelect: () => {
            onSelectLesson(lesson.id);
          },
        };
      }),
    };
  });

  return (
    <>
      <div className="curriculum-track-bar" data-panel="options">
        <span className="muted">{`${String(doneTotal)}/${String(all.length)} lições feitas`}</span>
        {nextId !== null ? (
          <Button
            variant="primary"
            onClick={() => {
              onSelectLesson(nextId);
            }}
          >
            Continuar
          </Button>
        ) : (
          <span className="muted">Trilha completa</span>
        )}
      </div>
      <LearnTrack sections={sections} />
    </>
  );
}
