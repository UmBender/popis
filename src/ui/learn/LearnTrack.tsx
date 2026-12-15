import type { ReactNode } from "react";
import { Button } from "../common/Button";
import "./LearnTrack.css";

export type LearnSectionStatus = "current" | "done" | "available" | "locked";

export type LearnTaskStatus = "current" | "done" | "available" | "locked";

export type LearnTrackTask = {
  readonly id: string;
  readonly title: string;
  readonly meta?: string;
  readonly ctaLabel?: string;
  readonly status: LearnTaskStatus;
  readonly ariaLabel?: string;
  readonly onSelect: () => void;
};

export type LearnTrackSection = {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly progress?: string;
  readonly status: LearnSectionStatus;
  readonly collapsible?: boolean;
  readonly defaultOpen?: boolean;
  readonly lockedReason?: string;
  readonly tasks: readonly LearnTrackTask[];
};

export type LearnTrackProps = {
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly sections: readonly LearnTrackSection[];
};

const DEFAULT_CTA: Readonly<Record<LearnTaskStatus, string>> = {
  current: "Praticar",
  done: "Refazer",
  available: "Abrir",
  locked: "Bloqueada",
};

function TaskCards({
  tasks,
  sectionLocked,
}: {
  readonly tasks: readonly LearnTrackTask[];
  readonly sectionLocked: boolean;
}): ReactNode {
  if (tasks.length === 0) return null;
  return (
    <div className="learn-band-tasks">
      {tasks.map((task) => {
        const disabled = sectionLocked || task.status === "locked";
        const cta = task.ctaLabel ?? DEFAULT_CTA[task.status];
        return (
          <div key={task.id} className="learn-task" data-status={task.status}>
            <div className="learn-task-info">
              <span className="learn-task-title">{task.title}</span>
              {task.meta ? <span className="learn-task-meta muted">{task.meta}</span> : null}
            </div>
            <Button
              variant={task.status === "current" ? "primary" : "default"}
              className={["learn-task-cta", task.status === "done" ? "done" : undefined]
                .filter(Boolean)
                .join(" ")}
              disabled={disabled}
              aria-label={task.ariaLabel ?? task.title}
              onClick={task.onSelect}
            >
              {cta}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

/** Generic horizontal-band curriculum track with responsive dark task sub-cards. */
export function LearnTrack({
  ariaLabel = "Trilha",
  className,
  sections,
}: LearnTrackProps): ReactNode {
  const classes = ["learn-track", className].filter(Boolean).join(" ");
  return (
    <section role="region" aria-label={ariaLabel} className={classes}>
      <ol className="learn-track-sections">
        {sections.map((section) => {
          const sectionLocked = section.status === "locked";
          const isCollapsible =
            !sectionLocked &&
            (section.collapsible === true ||
              (section.status === "done" && section.collapsible !== false));

          return (
            <li
              key={section.id}
              aria-label={section.title}
              className="learn-band"
              data-status={section.status}
            >
              {isCollapsible ? (
                <details className="learn-band-details" open={section.defaultOpen ?? false}>
                  <summary className="learn-band-summary">
                    <div className="learn-band-summary-head">
                      <strong className="learn-band-title">{section.title}</strong>
                      {section.subtitle ? (
                        <span className="learn-band-subtitle muted">{section.subtitle}</span>
                      ) : null}
                    </div>
                    {section.progress ? (
                      <span className="learn-band-progress muted">{section.progress}</span>
                    ) : null}
                  </summary>
                  <TaskCards tasks={section.tasks} sectionLocked={sectionLocked} />
                </details>
              ) : (
                <div className="learn-band-grid">
                  <div className="learn-band-head">
                    <strong className="learn-band-title">{section.title}</strong>
                    {section.subtitle ? (
                      <span className="learn-band-subtitle muted">{section.subtitle}</span>
                    ) : null}
                    {section.progress ? (
                      <span className="learn-band-progress muted">{section.progress}</span>
                    ) : null}
                    {section.lockedReason ? (
                      <span className="learn-band-lock muted">{section.lockedReason}</span>
                    ) : null}
                  </div>
                  <TaskCards tasks={section.tasks} sectionLocked={sectionLocked} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
