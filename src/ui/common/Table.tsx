import type { ReactNode } from "react";
import "./Table.css";

export interface TableProps {
  caption?: string;
  className?: string;
  head: readonly ReactNode[];
  rows: readonly (readonly ReactNode[])[];
}

export function Table({ caption, className, head, rows }: TableProps): ReactNode {
  return (
    <table className={["table", className].filter(Boolean).join(" ")}>
      {caption !== undefined && <caption>{caption}</caption>}
      <thead>
        <tr>
          {head.map((cell, i) => (
            <th key={i} scope="col">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
