import { useState, type ReactNode } from "react";
import { displayName, resultText } from "../../challenge/summary";
import type { Score } from "../../challenge/types";
import { Button } from "../common/Button";
import "./challenge.css";

export type ChallengeResultProps = {
  readonly score: number;
  readonly detail: string;
  readonly rival?: Score;
  readonly delayS: number;
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly onCopy: (text: string) => void;
  /** Receives the player's display name. */
  readonly onChallenge: (name: string) => void;
  readonly onAgain: () => void;
};

/** Comparison and sharing block shown with a challenge round's results (T93). */
export function ChallengeResult({
  score,
  detail,
  rival,
  delayS,
  drillLabel,
  configLabel,
  onCopy,
  onChallenge,
  onAgain,
}: ChallengeResultProps): ReactNode {
  const [nick, setNick] = useState("");
  const name = displayName(nick);
  const me: Score = { name, score, detail };
  return (
    <section className="challenge-result" aria-label="Resultado do desafio">
      {rival === undefined ? null : (
        <table aria-label="Comparação">
          <thead>
            <tr>
              <th scope="col">Jogador</th>
              <th scope="col">Placar</th>
              <th scope="col">Detalhe</th>
            </tr>
          </thead>
          <tbody>
            {[me, rival].map((row, i) => (
              <tr key={i}>
                <td>{row.name}</td>
                <td>{row.score}</td>
                <td>{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {delayS > 0 ? <p>Atraso: +{delayS}s</p> : null}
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
            onCopy(resultText({ drillLabel, configLabel, me, rival, delayS }));
          }}
        >
          Copiar resultado
        </Button>
        <Button
          onClick={() => {
            onChallenge(name);
          }}
        >
          Desafiar com meu placar
        </Button>
        <Button variant="primary" onClick={onAgain}>
          Jogar de novo
        </Button>
      </div>
    </section>
  );
}
