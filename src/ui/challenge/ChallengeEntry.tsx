import { useState, type ReactNode } from "react";
import type { Challenge, ChallengeDrillId } from "../../challenge/types";
import type { Clock } from "../../core/clock";
import type { JsonValue } from "../../core/problem";
import { Button } from "../common/Button";
import { ChallengePanel } from "./ChallengePanel";
import { localOffsetMin } from "./localOffset";

export type ChallengeEntryProps = {
  readonly drill: ChallengeDrillId;
  /** The drill's current settings, read when the panel opens. */
  readonly currentConfig: () => JsonValue;
  readonly clock: Clock;
  readonly newSeed: () => number;
  readonly onCopy: (hash: string) => void;
  readonly onEnter: (challenge: Challenge) => void;
};

/** The Desafiar button of a drill and the panel it opens (T93). */
export function ChallengeEntry({
  drill,
  currentConfig,
  clock,
  newSeed,
  onCopy,
  onEnter,
}: ChallengeEntryProps): ReactNode {
  // The config is fixed when the panel opens, with the panel's single seed.
  const [config, setConfig] = useState<JsonValue | null>(null);
  return (
    <div className="challenge-entry">
      <Button
        aria-expanded={config !== null}
        onClick={() => {
          setConfig(config === null ? currentConfig() : null);
        }}
      >
        Desafiar
      </Button>
      {config === null ? null : (
        <ChallengePanel
          drill={drill}
          config={config}
          clock={clock}
          newSeed={newSeed}
          utcOffsetMin={localOffsetMin(clock.wallTime())}
          onCopy={onCopy}
          onEnter={onEnter}
        />
      )}
    </div>
  );
}
