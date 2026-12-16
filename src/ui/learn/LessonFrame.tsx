import { createContext, useState, type ReactNode } from "react";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import "./LessonFrame.css";

// T140 (ADR-T140-1): the card shared by the Vim, GDB, Shell and Regex lessons.
// The body is the `area` panel, which Enter focuses (App.tsx): without it the
// lesson input would not take focus when the person presses Enter.

export type LessonFrameProps = {
  readonly title: string;
  /** Optional label next to the title (the dialect in Regex). */
  readonly tag?: ReactNode;
  readonly onBack: () => void;
  readonly children: ReactNode;
};

/**
 * The result card has its own Voltar à trilha (T141): it asks the frame to hide the
 * one in the head, so the page keeps a single button with that name.
 */
export const LessonFrameBack = createContext<((hidden: boolean) => void) | null>(null);

export function LessonFrame({ title, tag, onBack, children }: LessonFrameProps): ReactNode {
  const [backHidden, setBackHidden] = useState(false);
  return (
    <Card className="lesson-frame">
      <div className="lesson-frame-head">
        <h2>{title}</h2>
        {tag}
        {backHidden ? null : (
          <Button className="lesson-frame-back" onClick={onBack}>
            Voltar à trilha
          </Button>
        )}
      </div>
      <div data-panel="area">
        <LessonFrameBack.Provider value={setBackHidden}>{children}</LessonFrameBack.Provider>
      </div>
    </Card>
  );
}
