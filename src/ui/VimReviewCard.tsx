import type { ReactNode } from "react";
import type { VimReviewCard as Card } from "../storage/review";
import type { Pos } from "../vim/state";
import "./VimReviewCard.css";

export interface VimReviewCardProps {
  card: Card;
  onMark?: (id: string, grade: 1 | 3) => void;
}

/** The label with every backticked stretch turned into `<code>`, without the backticks. */
function Label({ text }: { text: string }): ReactNode {
  return text
    .split("`")
    .map((part, i) => (i % 2 === 1 ? <code key={String(i)}>{part}</code> : part));
}

type Mark = { readonly col: number; readonly className: string };

/** One line of the snippet, with the marked columns wrapped in spans. */
function SnippetLine({ line, marks }: { line: string; marks: readonly Mark[] }): ReactNode {
  const parts: ReactNode[] = [];
  let pos = 0;
  for (const { col, className } of [...marks].sort((a, b) => a.col - b.col)) {
    parts.push(line.slice(pos, col));
    parts.push(
      <span key={className} className={className} data-testid={className}>
        {line[col] ?? " "}
      </span>,
    );
    pos = Math.min(col + 1, line.length);
  }
  parts.push(line.slice(pos));
  return parts;
}

function Snippet({
  lines,
  start,
  target,
}: {
  lines: readonly string[];
  start: Pos;
  target: Pos;
}): ReactNode {
  const marksOf = (index: number): Mark[] => {
    const marks: Mark[] = [];
    if (start.line === index) marks.push({ col: start.col, className: "vim-review-cursor" });
    const sameAsCursor = start.line === target.line && start.col === target.col;
    if (target.line === index && !sameAsCursor) {
      marks.push({ col: target.col, className: "vim-review-target" });
    }
    return marks;
  };
  return (
    <pre className="vim-review-text" data-testid="vim-review-text">
      {lines.map((line, index) => (
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- fixed list of lines
        <span key={String(index)}>
          {index > 0 ? "\n" : ""}
          <SnippetLine line={line} marks={marksOf(index)} />
        </span>
      ))}
    </pre>
  );
}

/** The content of one due Vim card: the text with cursor and target, and the expected keys. */
export function VimReviewCard({ card, onMark }: VimReviewCardProps): ReactNode {
  return (
    <>
      <p className="vim-review-label" data-testid="vim-review-label">
        <Label text={card.label} />
      </p>
      <Snippet lines={card.lines} start={card.start} target={card.target} />
      <p className="vim-review-answer">
        resposta: <kbd data-testid="vim-review-answer">{card.solution}</kbd>
      </p>
      {onMark !== undefined && (
        <span className="vim-review-actions">
          <button
            type="button"
            onClick={() => {
              onMark(card.id, 3);
            }}
          >
            Acertei
          </button>
          <button
            type="button"
            onClick={() => {
              onMark(card.id, 1);
            }}
          >
            Errei
          </button>
        </span>
      )}
    </>
  );
}
