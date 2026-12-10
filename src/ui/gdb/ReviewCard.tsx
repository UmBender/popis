import { useState, type ReactNode } from "react";
import { checkSessionAnswer } from "../../gdb/bugs";
import { checkCommand } from "../../gdb/check";
import { checkOutput } from "../../gdb/check-output";
import type { GdbReviewCard as Card } from "../../storage/review";
import { CodeView } from "./CodeView";

type Props = {
  readonly card: Card;
  readonly onMark?: (cardId: string, rating: 1 | 3) => void;
};

type Verdict = { readonly ok: boolean; readonly expected: string };

function check(card: Card, typed: string): Verdict {
  switch (card.kind) {
    case "gdb-cmd": {
      const { expected, context, canonical } = card.item;
      return { ok: checkCommand(typed, expected, context).ok, expected: canonical };
    }
    case "gdb-out": {
      const { canonical, command, commandKind, reason } = card.item;
      const meta = { command, kind: commandKind, fallbackReason: reason };
      return { ok: checkOutput(typed, canonical, meta).ok, expected: canonical };
    }
    case "gdb-session":
      return { ok: checkSessionAnswer(card.item, typed), expected: card.item.answer };
  }
}

/** The literal program and question stored in the card. */
function Item({ card }: { readonly card: Card }): ReactNode {
  switch (card.kind) {
    case "gdb-cmd":
      return (
        <>
          <p>{card.item.prompt}</p>
          <CodeView
            file={card.item.file}
            lines={card.item.lines}
            currentLine={card.item.stop.line}
            breakpoints={card.item.stop.breakpoints}
            sessionLines={card.item.stop.sessionLines}
          />
        </>
      );
    case "gdb-out": {
      const { file, lines, stopLine, locals, command } = card.item;
      const values = locals.map((l) => `${l.name} = ${l.value}`).join(" · ");
      return (
        <CodeView
          file={file}
          lines={lines}
          currentLine={stopLine}
          breakpoints={[{ id: 1, line: stopLine, enabled: true }]}
          sessionLines={[...(values === "" ? [] : [`Locais: ${values}`]), `(gdb) ${command}`]}
        />
      );
    }
    case "gdb-session":
      return (
        <>
          <CodeView
            file="sol.cpp"
            lines={card.item.lines}
            currentLine={null}
            breakpoints={[]}
            sessionLines={[]}
          />
          {card.item.input === "" ? null : <p>{`Entrada: ${card.item.input.trim()}`}</p>}
          <p>{card.item.question}</p>
        </>
      );
  }
}

/** One due GDB card in Revisar: open it, answer, then reschedule it (T28 AC-6). */
export function GdbReviewCard({ card, onMark }: Props): ReactNode {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  const answer = () => {
    if (typed.trim() !== "") setVerdict(check(card, typed));
  };

  return (
    <>
      <p className="vim-review-label" data-testid="gdb-review-label">
        {card.label}
      </p>
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
        >
          Abrir
        </button>
      ) : (
        <>
          <Item card={card} />
          {verdict === null ? (
            <span className="vim-review-actions">
              <input
                type="text"
                aria-label="Resposta do cartão"
                value={typed}
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e) => {
                  setTyped(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  // The card lives inside the configuration form: Enter must not start a round.
                  e.preventDefault();
                  e.stopPropagation();
                  answer();
                }}
              />
              <button type="button" onClick={answer}>
                Conferir
              </button>
            </span>
          ) : (
            <span className="vim-review-actions">
              <span>
                {verdict.ok ? "Correto." : "Errado."} Resposta: <code>{verdict.expected}</code>
              </span>
              <button
                type="button"
                onClick={() => {
                  onMark?.(card.id, verdict.ok ? 3 : 1);
                }}
              >
                Concluir
              </button>
            </span>
          )}
        </>
      )}
    </>
  );
}
