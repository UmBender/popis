import { useEffect, useRef, type ReactNode } from "react";
import "./GroupTabs.css";

export interface GroupTab<T extends string = string> {
  readonly id: T;
  readonly label: string;
}

export interface GroupTabsProps<T extends string = string> {
  readonly title: string;
  readonly tabs: readonly GroupTab<T>[];
  readonly active: T;
  readonly onSelect: (id: T) => void;
  readonly autoFocusActive?: boolean;
}

/** Group heading paired with a joined bar of screen-switching buttons. */
export function GroupTabs<T extends string = string>({
  title,
  tabs,
  active,
  onSelect,
  autoFocusActive = false,
}: GroupTabsProps<T>): ReactNode {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!autoFocusActive) return;
    const activeIndex = tabs.findIndex((t) => t.id === active);
    if (activeIndex >= 0) buttonRefs.current[activeIndex]?.focus();
  }, [autoFocusActive, active, tabs]);

  const moveTo = (nextIndex: number) => {
    const tab = tabs[nextIndex];
    if (tab === undefined) return;
    buttonRefs.current[nextIndex]?.focus();
    onSelect(tab.id);
  };

  return (
    <div className="group-tabs-header" data-panel="title">
      <h1>{title}</h1>
      <nav className="group-tabs" aria-label={title}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            aria-pressed={tab.id === active}
            onClick={() => {
              onSelect(tab.id);
            }}
            onKeyDown={(e) => {
              if (tabs.length === 0) return;
              switch (e.key) {
                case "Enter":
                case " ":
                  e.preventDefault();
                  onSelect(tab.id);
                  break;
                case "ArrowRight":
                  e.preventDefault();
                  moveTo((index + 1) % tabs.length);
                  break;
                case "ArrowLeft":
                  e.preventDefault();
                  moveTo((index - 1 + tabs.length) % tabs.length);
                  break;
                case "Home":
                  e.preventDefault();
                  moveTo(0);
                  break;
                case "End":
                  e.preventDefault();
                  moveTo(tabs.length - 1);
                  break;
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
