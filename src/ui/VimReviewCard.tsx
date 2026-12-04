import type { ReactNode } from "react";
import type { VimReviewCard as Card } from "../storage/review";

export interface VimReviewCardProps {
  card: Card;
  onMark?: (id: string, grade: 1 | 3) => void;
}

export function VimReviewCard(props: VimReviewCardProps): ReactNode {
  void props;
  throw new Error("todo");
}
