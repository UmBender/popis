import { useEffect, useRef, type ReactNode } from "react";
import { unitStatus, type UnitStatus } from "../../learn/curriculum";
import { isControl, isField } from "./Shell";

const STATUS_LABELS: Readonly<Record<UnitStatus, string>> = {
  new: "nova",
  "in-progress": "em andamento",
  done: "concluída",
};

export type UnitListItem = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly { readonly id: string; readonly title: string }[];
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

/** Shared curriculum unit and lesson card list for Aprender screens (T90 AC-4). */
export function UnitList({
  units,
  completedSet,
  openLessonId,
  onSelectLesson,
}: {
  readonly units: readonly UnitListItem[];
  readonly completedSet: ReadonlySet<string>;
  readonly openLessonId: string | null;
  readonly onSelectLesson: (lessonId: string) => void;
}): ReactNode {
  return (
    <ol className="vim-units" data-panel="options" aria-label="Unidades">
      {units.map((unit) => {
        const status = unitStatus(unit, completedSet);
        return (
          <li key={unit.id} className="card unit-card vim-unit">
            <div className="vim-unit-header">
              <span className="vim-unit-title">{`${String(unit.number)}. ${unit.title}`}</span>
              <span
                className="vim-unit-status"
                data-status={status}
                data-testid={`unit-status-${unit.id}`}
              >
                {STATUS_LABELS[status]}
              </span>
            </div>
            <ul className="vim-lessons" aria-label={`Lições de ${unit.title}`}>
              {unit.lessons.map((lesson) => {
                const done = completedSet.has(lesson.id);
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      className="lesson-card"
                      aria-current={openLessonId === lesson.id}
                      aria-label={done ? `${lesson.title} — feito` : lesson.title}
                      onClick={() => {
                        onSelectLesson(lesson.id);
                      }}
                    >
                      <span>{lesson.title}</span>
                      <em>{done ? "✓ feito" : "→"}</em>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
