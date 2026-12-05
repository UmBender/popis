import { useId, useState, type ReactNode } from "react";
import { OptionGroup } from "../common/Form";
import "./LevelPicker.css";

export type VimLevelTipItem = {
  readonly code?: string;
  readonly text: string;
};

export type VimLevelOption<T extends string | number = string | number> = {
  readonly value: T;
  readonly label: string;
  readonly tipTitle: string;
  readonly items: readonly VimLevelTipItem[];
};

export type VimLevelPickerProps<T extends string | number = string | number> = {
  readonly options: readonly VimLevelOption<T>[];
  readonly value: T;
  readonly disabled?: boolean;
  readonly hint?: string;
  readonly onChange: (value: T) => void;
};

/** Segmented level picker with hover/focus command preview tooltip (T90 AC-9). */
export function VimLevelPicker<T extends string | number>({
  options,
  value,
  disabled = false,
  hint,
  onChange,
}: VimLevelPickerProps<T>): ReactNode {
  const [active, setActive] = useState<T | null>(null);
  const tipId = useId();
  const radioName = useId();
  const activeOption = active !== null ? options.find((opt) => opt.value === active) : undefined;

  return (
    <OptionGroup legend="Nível (inclui os anteriores)">
      <div className="vim-level-picker">
        <div className={`levels${disabled ? " off" : ""}`} role="radiogroup" aria-label="Nível">
          {options.map((opt) => (
            <label
              key={String(opt.value)}
              onMouseEnter={() => {
                setActive(opt.value);
              }}
              onMouseLeave={() => {
                setActive((cur) => (cur === opt.value ? null : cur));
              }}
            >
              <input
                type="radio"
                name={radioName}
                value={String(opt.value)}
                checked={opt.value === value}
                disabled={disabled}
                aria-describedby={activeOption?.value === opt.value ? tipId : undefined}
                onFocus={() => {
                  setActive(opt.value);
                }}
                onBlur={() => {
                  setActive((cur) => (cur === opt.value ? null : cur));
                }}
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

        {activeOption !== undefined && (
          <div className="lvtip" role="tooltip" data-testid="vim-level-tip" id={tipId}>
            <b>{activeOption.tipTitle}</b>
            <ul>
              {activeOption.items.map((item, i) => (
                <li key={i}>
                  {item.code !== undefined && (
                    <>
                      <code>{item.code}</code>{" "}
                    </>
                  )}
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {hint !== undefined && hint !== "" && <p className="seg-hint muted">{hint}</p>}
    </OptionGroup>
  );
}
