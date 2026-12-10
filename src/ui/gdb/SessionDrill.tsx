import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Clock } from "../../core/clock";
import {
  checkSessionAnswer,
  scoreSession,
  sessionItemForSeed,
  sessionKc,
  sessionSource,
  type SessionScore,
} from "../../gdb/bugs";
import { createGdbSession, type GdbSession } from "../../gdb/session";
import type { TrainingEvent } from "../../stats/event";
import { recordEvents } from "../../storage/events";
import type { KeyValueStore } from "../../storage/history";
import { recordGdbSessionReview } from "../../storage/review";
import { Card } from "../common/Card";
import { GroupTabs } from "../common/GroupTabs";
import { GDB_TABS, type GdbDrill } from "../GdbScreen";
import { CodeView } from "./CodeView";

export type SessionDrillProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onSelectTab?: (tab: GdbDrill) => void;
  readonly autoFocusTab?: boolean;
};

type Entry = { readonly command: string; readonly output: string };
type Phase = "idle" | "play" | "done";

/** The Sessão drill (T53 AC-3, AC-5): debug a buggy program and answer its question. */
export function SessionDrill(props: SessionDrillProps): ReactNode {
  const { clock, store, newSeed, onBack, onRunning, onSelectTab, autoFocusTab } = props;
  const [seed, setSeed] = useState(() => newSeed());
  const [phase, setPhase] = useState<Phase>("idle");
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const [command, setCommand] = useState("");
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState<SessionScore | null>(null);
  const session = useRef<GdbSession | null>(null);
  const startedAt = useRef(0);
  const item = sessionItemForSeed(seed);

  useEffect(() => {
    onRunning?.(phase === "play");
    return () => onRunning?.(false);
  }, [phase, onRunning]);

  const start = (): void => {
    session.current = createGdbSession(sessionSource(item), item.input);
    startedAt.current = clock.now();
    setEntries([]);
    setCommand("");
    setAnswer("");
    setScore(null);
    setPhase("play");
  };

  const runCommand = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key !== "Enter" || command.trim() === "") return;
    const output = session.current!.exec(command);
    setEntries((list) => [...list, { command, output }]);
    setCommand("");
  };

  const submit = (): void => {
    const wallTime = clock.wallTime();
    const correct = checkSessionAnswer(item, answer);
    const result = scoreSession(item, {
      correct,
      commands: session.current!.commandCount,
      ms: clock.now() - startedAt.current,
    });
    const event: TrainingEvent = {
      at: wallTime,
      drill: "gdb.session",
      config: "session",
      kc: sessionKc(item.bug),
      ok: correct,
      timeMs: result.ms,
      extra: { seed, i: 0, item: item.id, bug: item.bug, commands: result.commands },
    };
    recordEvents(store, [event], wallTime);
    recordGdbSessionReview(store, item, correct, result.ms, wallTime);
    setScore(result);
    setPhase("done");
  };

  const answerKey = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") submit();
  };

  if (phase === "idle") {
    return (
      <section className="screen config gdb">
        <GroupTabs
          title="GDB"
          tabs={GDB_TABS}
          active="session"
          onSelect={onSelectTab}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted lead">Depure o programa até achar a resposta da pergunta.</p>
        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            <button type="button" onClick={start}>
              Começar
            </button>
            <button type="button" onClick={onBack}>
              Voltar
            </button>
          </div>
        </Card>
      </section>
    );
  }

  if (phase === "done" && score !== null) {
    return (
      <section>
        <h2>{score.correct ? "Acertou" : "Errou"}</h2>
        <p>
          Resposta certa: <code>{item.answer}</code>
        </p>
        <p>{`${String(score.commands)} comandos (referência: ${String(score.reference)})`}</p>
        <button
          type="button"
          onClick={() => {
            setSeed(newSeed());
            setPhase("idle");
          }}
        >
          Próxima sessão
        </button>
        <button type="button" onClick={onBack}>
          Voltar
        </button>
      </section>
    );
  }

  return (
    <section className="gdb-area" data-panel="area">
      <CodeView
        file="sol.cpp"
        lines={item.lines}
        currentLine={null}
        breakpoints={[]}
        sessionLines={[]}
      />
      {item.input === "" ? null : <p>{`Entrada: ${item.input.trim()}`}</p>}
      <p>{item.question}</p>
      <div className="gdb-session-transcript" data-testid="gdb-session-transcript">
        {entries.map((entry, i) => (
          <div key={i}>
            <div>{`(gdb) ${entry.command}`}</div>
            {entry.output === "" ? null : <pre>{entry.output}</pre>}
          </div>
        ))}
      </div>
      <input
        type="text"
        aria-label="Comando gdb"
        value={command}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setCommand(e.target.value)}
        onKeyDown={runCommand}
      />
      <input
        type="text"
        aria-label="Resposta"
        value={answer}
        autoComplete="off"
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={answerKey}
      />
      <button type="button" onClick={submit}>
        Responder
      </button>
    </section>
  );
}
