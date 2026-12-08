import { useId, useState, type ReactNode } from "react";
import { challengeChecksum } from "../../challenge/checksum";
import { encodeChallenge } from "../../challenge/codec";
import { displayName, startAtFor } from "../../challenge/summary";
import type { Challenge, ChallengeDrillId, StartChoice } from "../../challenge/types";
import type { Clock } from "../../core/clock";
import type { JsonValue } from "../../core/problem";
import { Button } from "../common/Button";
import "./challenge.css";

export type ChallengePanelProps = {
  readonly drill: ChallengeDrillId;
  readonly config: JsonValue;
  readonly clock: Clock;
  /** Called once, on mount, for the challenge's seed. */
  readonly newSeed: () => number;
  /** Minutes added to UTC for local time (`startAtFor`). */
  readonly utcOffsetMin: number;
  /** Receives the `#challenge=...` hash. */
  readonly onCopy: (hash: string) => void;
  readonly onEnter: (challenge: Challenge) => void;
};

type Kind = "now" | "in2" | "in5" | "at";

const OPTIONS: readonly { readonly kind: Kind; readonly label: string }[] = [
  { kind: "now", label: "Agora" },
  { kind: "in2", label: "+2 min" },
  { kind: "in5", label: "+5 min" },
  { kind: "at", label: "Horário" },
];

function choiceOf(kind: Kind, hhmm: string): StartChoice {
  if (kind === "in2") return { kind: "in", minutes: 2 };
  if (kind === "in5") return { kind: "in", minutes: 5 };
  if (kind === "at") return { kind: "at", hhmm };
  return { kind: "now" };
}

/** Inline panel that creates a challenge next to a drill's Começar (T93). */
export function ChallengePanel({
  drill,
  config,
  clock,
  newSeed,
  utcOffsetMin,
  onCopy,
  onEnter,
}: ChallengePanelProps): ReactNode {
  const group = useId();
  const [seed] = useState(newSeed);
  const [kind, setKind] = useState<Kind>("now");
  const [hhmm, setHhmm] = useState("");
  const [nick, setNick] = useState("");

  const build = (): Challenge => {
    const startAt = startAtFor(choiceOf(kind, hhmm), clock.wallTime(), utcOffsetMin);
    const author = nick.trim();
    return {
      v: 1,
      drill,
      config,
      seed,
      checksum: challengeChecksum(drill, config, seed),
      ...(startAt === undefined ? {} : { startAt }),
      ...(author === "" ? {} : { author: displayName(author) }),
    };
  };

  return (
    <section className="challenge-panel" aria-label="Desafio">
      <fieldset>
        <legend className="challenge-muted">Início</legend>
        {OPTIONS.map((option) => (
          <label key={option.kind}>
            <input
              type="radio"
              name={group}
              checked={kind === option.kind}
              onChange={() => {
                setKind(option.kind);
              }}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      {kind === "at" ? (
        <label>
          Horário (HH:MM)
          <input
            type="text"
            inputMode="numeric"
            placeholder="20:30"
            value={hhmm}
            onChange={(e) => {
              setHhmm(e.target.value);
            }}
          />
        </label>
      ) : null}
      <label>
        Apelido (opcional)
        <input
          type="text"
          maxLength={24}
          value={nick}
          onChange={(e) => {
            setNick(e.target.value);
          }}
        />
      </label>
      <div className="challenge-actions">
        <Button
          onClick={() => {
            onCopy(encodeChallenge(build()));
          }}
        >
          Copiar link
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            onEnter(build());
          }}
        >
          Entrar no desafio
        </Button>
      </div>
    </section>
  );
}
