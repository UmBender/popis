import type { ReactNode } from "react";
import type { Site } from "../../contests/model";
import { Button } from "./Button";
import "./Form.css";

export interface FieldProps {
  label: string;
  children: ReactNode;
}

/** A labelled control: the label text above the select or input. */
export function Field({ label, children }: FieldProps): ReactNode {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export interface OptionGroupProps {
  legend: string;
  children: ReactNode;
}

/** A named set of checkboxes or radios. */
export function OptionGroup({ legend, children }: OptionGroupProps): ReactNode {
  return (
    <div role="group" aria-label={legend} className="option-group">
      <span className="option-group-legend">{legend}</span>
      {children}
    </div>
  );
}

export interface StartButtonProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** The "Começar" button of every setup screen; submits its form unless given `onClick`. */
export function StartButton({ label = "Começar", disabled, onClick }: StartButtonProps): ReactNode {
  return (
    <div className="actions start-row">
      <Button
        variant="primary"
        className="primary start"
        aria-label={label}
        disabled={disabled}
        type={onClick === undefined ? "submit" : "button"}
        onClick={onClick}
      >
        {onClick === undefined ? (
          <>
            {label} <kbd>Enter</kbd>
          </>
        ) : (
          label
        )}
      </Button>
    </div>
  );
}

export interface ChoiceCardProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly example?: string;
  readonly site?: Site;
  readonly count?: number;
  readonly disabled?: boolean;
  readonly testId?: string;
}

/** Checkable card wrapping an accessible checkbox with an optional example formula, site accent or count pill. */
export function ChoiceCard({
  label,
  checked,
  onChange,
  example,
  site,
  count,
  disabled = false,
  testId,
}: ChoiceCardProps): ReactNode {
  return (
    <label className="choice-card" data-site={site} data-testid={testId}>
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.target.checked);
        }}
      />
      <span className="choice-card-head">
        <strong className="choice-card-title">{label}</strong>
        {count !== undefined && <span className="choice-card-count">{count}</span>}
      </span>
      {example !== undefined && <code className="choice-card-example">{example}</code>}
    </label>
  );
}

export interface SwitchProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly detail?: string;
  readonly hint?: string;
  readonly disabled?: boolean;
}

/** Accessible toggle switch backed by a checkbox input. */
export function Switch({
  label,
  checked,
  onChange,
  detail,
  hint,
  disabled = false,
}: SwitchProps): ReactNode {
  return (
    <div className="switch-row">
      <div className="switch-copy">
        <p className="switch-heading">
          <strong>{label}</strong>
          {detail !== undefined && detail !== "" && (
            <>
              {" "}
              <span className="muted">{detail}</span>
            </>
          )}
        </p>
        {hint !== undefined && hint !== "" && <p className="switch-hint muted">{hint}</p>}
      </div>
      <label className="switch">
        <input
          type="checkbox"
          aria-label={label}
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            onChange(e.target.checked);
          }}
        />
      </label>
    </div>
  );
}

export interface SegmentedOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedProps<T extends string = string> {
  readonly legend: string;
  readonly ariaLabel?: string;
  readonly name: string;
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly hint?: string;
}

/** Segmented pill radio group with keyboard arrow navigation. */
export function Segmented<T extends string>({
  legend,
  ariaLabel,
  name,
  options,
  value,
  onChange,
  hint,
}: SegmentedProps<T>): ReactNode {
  return (
    <div className="seg-field">
      <div className="seg-row">
        <span className="seg-legend">{legend}</span>
        <div className="seg" role="radiogroup" aria-label={ariaLabel ?? legend}>
          {options.map((opt) => (
            <label key={opt.value}>
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={opt.value === value}
                onChange={() => {
                  onChange(opt.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    e.preventDefault();
                  }
                }}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>
      {hint !== undefined && hint !== "" && <p className="seg-hint muted">{hint}</p>}
    </div>
  );
}
