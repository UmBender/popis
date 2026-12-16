import type { ReactNode } from "react";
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

export function LessonFrame({ title, tag, onBack, children }: LessonFrameProps): ReactNode {
  return (
    <Card className="lesson-frame">
      <div className="lesson-frame-head">
        <h2>{title}</h2>
        {tag}
        <Button className="lesson-frame-back" onClick={onBack}>
          Voltar à trilha
        </Button>
      </div>
      <div data-panel="area">{children}</div>
    </Card>
  );
}
