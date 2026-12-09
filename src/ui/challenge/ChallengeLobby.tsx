import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  challengeTiming,
  displayName,
  formatCountdown,
  lateMessage,
} from "../../challenge/summary";
import type { Challenge } from "../../challenge/types";
import type { Clock } from "../../core/clock";
import { Button } from "../common/Button";
import "./challenge.css";

export type ChallengeLobbyProps = {
  readonly challenge: Challenge;
  readonly clock: Clock;
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly durationMs: number;
  readonly checksumOk: boolean;
  /** Starts the round; `delayS` is how late the player started. */
  readonly onStart: (delayS: number) => void;
  readonly onCancel: () => void;
};

const POLL_MS = 250;

/** Waiting room and opening screen of a challenge link (T93). */
export function ChallengeLobby({
  challenge,
  clock,
  drillLabel,
  configLabel,
  durationMs,
  checksumOk,
  onStart,
  onCancel,
}: ChallengeLobbyProps): ReactNode {
  const [now, setNow] = useState(() => clock.wallTime());
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(clock.wallTime());
    }, POLL_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [clock]);

  const timing = challengeTiming(challenge.startAt, now, durationMs);
  // The round begins by itself when the countdown reaches the scheduled time.
  const waiting = timing.kind === "waiting";
  const wasWaiting = useRef(waiting);
  useEffect(() => {
    if (wasWaiting.current && !waiting) onStart(0);
    wasWaiting.current = waiting;
  }, [waiting, onStart]);

  const message = lateMessage(timing);
  return (
    <section className="challenge-lobby">
      <h1>Desafio</h1>
      <div>
        <p>
          <strong>{drillLabel}</strong>
        </p>
        <p className="challenge-muted">{configLabel}</p>
        <p>Desafiante: {displayName(challenge.author ?? "")}</p>
      </div>
      {checksumOk ? null : (
        <p role="alert">
          Versão diferente do app de quem desafiou: recarregue a página para garantir as mesmas
          questões.
        </p>
      )}
      {challenge.rival === undefined ? null : (
        <p>O placar de {challenge.rival.name} aparece quando você terminar.</p>
      )}
      {timing.kind === "waiting" ? (
        <p role="timer" className="challenge-countdown">
          Começa em {formatCountdown(timing.remainingMs)}
        </p>
      ) : (
        <>
          {message === "" ? null : <p>{message}</p>}
          <Button
            variant="primary"
            onClick={() => {
              onStart(timing.kind === "ready" ? 0 : timing.delayS);
            }}
          >
            Começar desafio
          </Button>
        </>
      )}
      <div className="challenge-actions">
        <Button onClick={onCancel}>Cancelar</Button>
      </div>
    </section>
  );
}
