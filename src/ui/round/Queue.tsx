import type { ReactNode } from "react";
import type { Verdict } from "../verdicts";

/**
 * The judge's verdicts, newest last with a fading outline
 * (docs/architecture/Shell.md); shown in the results since T76 (AC-3).
 */
export function Queue({ marks }: { readonly marks: readonly Verdict[] }): ReactNode {
  return (
    <ol className="verdicts" aria-label="Submissões">
      {marks.map((mark, i) => (
        <li
          // The newest mark is remounted each time, so its outline animates again.
          key={i === marks.length - 1 ? `now-${String(i)}` : i}
          className={`verdict ${mark.toLowerCase()}${i === marks.length - 1 ? " now" : ""}`}
        >
          {mark}
        </li>
      ))}
    </ol>
  );
}
