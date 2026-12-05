import type { ReactNode } from "react";
import "./CommandList.css";

export type CommandEntry = {
  readonly keys: string;
  readonly text: string;
  readonly aliases?: readonly string[];
  readonly lessonId?: string;
  readonly example?: string;
};

export type CommandListProps = {
  readonly entries: readonly CommandEntry[];
  readonly onLearn?: (lessonId: string) => void;
};

function EntryBody({ entry }: { readonly entry: CommandEntry }): ReactNode {
  return (
    <>
      <kbd>{entry.keys}</kbd>
      <span>
        {entry.text}
        {entry.aliases !== undefined && entry.aliases.length > 0 && (
          <span className="muted">{` (${entry.aliases.join(", ")})`}</span>
        )}
        {entry.example !== undefined && (
          <>
            <br />
            <span className="muted">{entry.example}</span>
          </>
        )}
      </span>
    </>
  );
}

/** Reference list of commands rendered as clickable lesson buttons when a lesson exists (T90 AC-10). */
export function CommandList({ entries, onLearn }: CommandListProps): ReactNode {
  return (
    <ul className="cmds">
      {entries.map((entry) => {
        const lessonId = entry.lessonId;
        return (
          <li key={entry.keys}>
            {lessonId !== undefined && onLearn !== undefined ? (
              <button
                type="button"
                className="cmd"
                title={`Abrir a lição de ${entry.keys}`}
                onClick={() => {
                  onLearn(lessonId);
                }}
              >
                <EntryBody entry={entry} />
                <em>lição →</em>
              </button>
            ) : (
              <div className="cmd cmd-plain">
                <EntryBody entry={entry} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
