import type { ReactNode } from "react";
import "./Card.css";

export interface CardProps {
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Card({ title, className, children }: CardProps): ReactNode {
  return (
    <section className={["card", className].filter(Boolean).join(" ")} aria-label={title}>
      {title !== undefined && <h2 className="card-title">{title}</h2>}
      {children}
    </section>
  );
}
