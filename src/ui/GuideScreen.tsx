import { useMemo, useState, type ReactNode } from "react";
import { GUIDE_ITEMS, GUIDE_SECTIONS, type GuideLink } from "../guide/content";
import {
  loadGuideState,
  resetGuideState,
  saveGuideState,
  toggleGuideItem,
  type GuideState,
} from "../storage/guide";
import type { KeyValueStore } from "../storage/history";
import { Card } from "./common/Card";
import { CheckLine } from "./common/CheckLine";
import { GroupTabs } from "./common/GroupTabs";
import { MARATONA_TABS, type MaratonaTabId } from "./maratona/tabs";

export type GuideScreenProps = {
  readonly store: KeyValueStore;
  readonly onOpenLink: (link: GuideLink) => void;
  readonly onSelectTab?: (tab: MaratonaTabId) => void;
  readonly autoFocusTab?: boolean;
};

/** Printable contest guide with persistent checklists and links to drills (T44 AC-2, ADR-T44-1). */
export function GuideScreen({
  store,
  onOpenLink,
  onSelectTab,
  autoFocusTab,
}: GuideScreenProps): ReactNode {
  const [state, setState] = useState<GuideState>(() => loadGuideState(store));
  const checkedSet = useMemo(() => new Set(state.checked), [state.checked]);

  const handleToggle = (id: string) => {
    const next = toggleGuideItem(state, id);
    saveGuideState(store, next);
    setState(next);
  };

  const handleReset = () => {
    setState(resetGuideState(store));
  };

  return (
    <div className="screen config guide" data-testid="guide-screen">
      <GroupTabs
        title="Maratona"
        tabs={MARATONA_TABS}
        active="guide"
        onSelect={onSelectTab}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted lead">
        Listas de checagem da maratona, imprimíveis em uma página A4 para o caderno do time.
      </p>
      <div className="guide-bar" data-panel="options">
        <span className="muted" data-testid="guide-progress">
          {`${String(state.checked.length)}/${String(GUIDE_ITEMS.length)} marcados`}
        </span>
        <button type="button" onClick={handleReset}>
          Nova prova
        </button>
        <button
          type="button"
          onClick={() => {
            window.print();
          }}
        >
          Imprimir
        </button>
      </div>
      <div className="guide-sections" data-panel="area" data-testid="guide-sections">
        {GUIDE_SECTIONS.map((section) => (
          <Card key={section.id} title={section.title} className="guide-section">
            <ul className="guide-list">
              {section.items.map((item) => {
                const { link } = item;
                return (
                  <li key={item.id} className="guide-item">
                    <CheckLine
                      className="guide-check"
                      checked={checkedSet.has(item.id)}
                      onChange={() => {
                        handleToggle(item.id);
                      }}
                    >
                      <span>{item.text}</span>
                    </CheckLine>
                    {link !== undefined && (
                      <button
                        type="button"
                        className="link guide-link"
                        onClick={() => {
                          onOpenLink(link);
                        }}
                      >
                        {link.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
