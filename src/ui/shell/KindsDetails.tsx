import type { ReactNode } from "react";
import { ChoiceCard, OptionGroup } from "../common/Form";

export type KindFamily<K extends string> = {
  readonly title: string;
  readonly kinds: readonly K[];
};

/** Collapsible kind-selector disclosure with count summary and ChoiceCard grid (T90 AC-2). */
export function KindsDetails<K extends string>({
  title,
  testId,
  allKinds,
  selected,
  families,
  labels,
  onChange,
}: {
  readonly title: string;
  readonly testId: string;
  readonly allKinds: readonly K[];
  readonly selected: readonly K[];
  readonly families: readonly KindFamily<K>[];
  readonly labels: Readonly<Record<K, string>>;
  readonly onChange: (next: readonly K[]) => void;
}): ReactNode {
  return (
    <details className="kinds-details" data-testid={testId}>
      <summary>
        {title} <span>{`${String(selected.length)} de ${String(allKinds.length)} marcados`}</span>
      </summary>
      {families.map((family) => (
        <OptionGroup key={family.title} legend={family.title}>
          <div className="kinds">
            {family.kinds.map((kind) => {
              const on = selected.includes(kind);
              const only = on && selected.length === 1;
              return (
                <ChoiceCard
                  key={kind}
                  label={labels[kind]}
                  checked={on}
                  disabled={only}
                  onChange={(checked) => {
                    onChange(allKinds.filter((k) => (k === kind ? checked : selected.includes(k))));
                  }}
                />
              );
            })}
          </div>
        </OptionGroup>
      ))}
    </details>
  );
}
