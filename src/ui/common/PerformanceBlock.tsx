import type { ReactNode } from "react";
import type { Plateau, RoundPoint } from "../../stats/learning";
import type { Recommendation } from "../../stats/recommend";
import "./PerformanceBlock.css";

export interface PerformanceBlockProps {
  readonly rounds: readonly RoundPoint[];
  readonly now: number;
  readonly subtitle?: string;
  readonly plateau?: Plateau | null;
  readonly plateauHint?: string;
  readonly recommendations?: readonly Recommendation[];
  readonly onProgress?: () => void;
  readonly testId?: string;
}

/** Performance summary card with metric tiles, 30-round SVG chart, plateau notice, recommendations and progress link. */
export function PerformanceBlock(props: PerformanceBlockProps): ReactNode {
  void props;
  throw new Error("todo");
}
