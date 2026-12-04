import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { HELP_HINTS, type Hint } from "../keys";
import "./menu.css";
import { GROUPS, groupOf, ITEMS, itemByShortcut, type GroupId, type ItemId } from "./sections";

/** The mode block of the status line, as in Neovim. */
export type StatusMode = "NORMAL" | "JOGANDO" | "RESULTADO";

export type { Hint };

/** The tree and what its keys do; null while a round is played. */
export type TreeState = {
  /** The marked item; null on the home screen (no radio marked). */
  readonly item: ItemId | null;
  /** Ids of the closed folders (no longer read since T79: one group is open at a time). */
  readonly closed: readonly string[];
  readonly reviewCount: number;
  /** The note under a closed group; without one, its description (T79). */
  readonly notes?: Readonly<Partial<Record<GroupId, string>>>;
  /** Code typing and Vim are left out on touch screens. */
  readonly touch: boolean;
  readonly onChoose: (id: ItemId) => void;
  readonly onFolder: (folder: string, open: boolean) => void;
  /** Enter on the menu. */
  readonly onStart: () => void;
  /** Esc on the menu. */
  readonly onBack: () => void;
};

type Props = {
  /** Segments after "popis/". */
  readonly path: readonly string[];
  readonly right: ReactNode;
  readonly mode: StatusMode;
  readonly hints: readonly Hint[];
  readonly tree: TreeState | null;
  /** Below 48rem the tree is a drawer. */
  readonly narrow: boolean;
  /** The brand in the top bar goes to the home screen. */
  readonly onHome: () => void;
  readonly collapsed: boolean;
  readonly onCollapsed: (collapsed: boolean) => void;
  /** The keys of a screen without the tree (the results). */
  readonly onKey?: (event: KeyboardEvent) => void;
  readonly children: ReactNode;
};

const HELP = HELP_HINTS;

const TEXT_INPUTS = new Set(["checkbox", "radio", "button", "submit", "reset", "file"]);

/** Keys typed here belong to the field, not to the window. */
export function isField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  return target instanceof HTMLInputElement && !TEXT_INPUTS.has(target.type);
}

/** Enter on these already does something. */
export function isControl(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLButtonElement ||
    target instanceof HTMLAnchorElement ||
    (target instanceof HTMLElement && target.tagName === "SUMMARY")
  );
}

const FOCUSABLE =
  'button, [href], input:not([type="radio"]), input[type="radio"]:checked, select, textarea';

const isTreeRadio = (el: Element | null): boolean =>
  el instanceof HTMLInputElement && el.name === "shell-item";

/** The editor window around every screen (ADR-T18-1, docs/architecture/Shell.md). */
export function Shell(props: Props): ReactNode {
  const { path, right, mode, hints, tree, narrow, collapsed, children } = props;
  const [drawer, setDrawer] = useState(false);
  const [help, setHelp] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Focus follows the checked item when the keys moved it from a tree radio.
  const follow = useRef(false);

  const open = tree !== null && (narrow ? drawer : !collapsed);

  // One group open at a time; it follows the marked item (T79).
  const item = tree?.item ?? null;
  const [openGroup, setOpenGroup] = useState<GroupId | null>(
    item === null ? null : groupOf(item).id,
  );
  const [seenItem, setSeenItem] = useState<ItemId | null>(item);
  if (item !== seenItem) {
    setSeenItem(item);
    if (item !== null && groupOf(item).id !== openGroup) setOpenGroup(groupOf(item).id);
  }

  /** Opens or closes a group, closing the other one first. */
  const setGroup = (id: GroupId, wantOpen: boolean) => {
    const t = props.tree;
    if (wantOpen) {
      if (openGroup === id) return;
      if (openGroup !== null) t?.onFolder(openGroup, false);
      t?.onFolder(id, true);
      setOpenGroup(id);
    } else {
      if (openGroup !== id) return;
      t?.onFolder(id, false);
      setOpenGroup(null);
    }
  };

  const closeDrawer = () => {
    setDrawer(false);
    burger.current?.focus();
  };

  const toggleMenu = () => {
    if (narrow) {
      if (drawer) closeDrawer();
      else setDrawer(true);
    } else {
      props.onCollapsed(!collapsed);
    }
  };

  const pick = (id: ItemId) => {
    tree?.onChoose(id);
    if (narrow && drawer) closeDrawer();
  };

  // The latest values, read by the window's key listener.
  const latest = useRef({ props, drawer, help, toggleMenu, closeDrawer, setGroup });
  useEffect(() => {
    latest.current = { props, drawer, help, toggleMenu, closeDrawer, setGroup };
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const now = latest.current;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (now.help) {
        if (e.key === "Escape") {
          e.preventDefault();
          setHelp(false);
        }
        return;
      }
      if (now.drawer && e.key === "Escape") {
        e.preventDefault();
        now.closeDrawer();
        return;
      }
      if (now.drawer && e.key === "Tab" && dialog.current !== null) {
        trapTab(e, dialog.current);
        return;
      }
      if (isField(e.target)) return;
      const t = now.props.tree;
      if (t === null) {
        now.props.onKey?.(e);
        return;
      }
      const choose = (id: ItemId) => {
        follow.current = isTreeRadio(document.activeElement);
        t.onChoose(id);
      };
      const move = (delta: number) => {
        const shown = ITEMS.filter((i) => !t.touch || i.touch || i.id === t.item);
        const next = shown[shown.findIndex((i) => i.id === t.item) + delta];
        if (next !== undefined) choose(next.id);
      };
      switch (e.key) {
        case "j":
        case "ArrowDown":
          move(1);
          break;
        case "k":
        case "ArrowUp":
          move(-1);
          break;
        case "h":
        case "ArrowLeft":
          if (t.item !== null) now.setGroup(groupOf(t.item).id, false);
          break;
        case "l":
        case "ArrowRight":
          if (t.item !== null) now.setGroup(groupOf(t.item).id, true);
          break;
        case "m":
          now.toggleMenu();
          break;
        case "?":
          setHelp(true);
          break;
        case "Escape":
          t.onBack();
          break;
        case "Enter":
          if (isControl(e.target)) return;
          t.onStart();
          break;
        default: {
          const item = /^[1-9]$/.test(e.key) ? itemByShortcut(Number(e.key)) : undefined;
          if (item === undefined) return;
          choose(item.id);
        }
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    root.current?.querySelector<HTMLInputElement>('input[name="shell-item"]:checked')?.focus();
  }, [item]);

  useEffect(() => {
    if (!drawer) return;
    dialog.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    dialog.current?.querySelector<HTMLInputElement>('input[name="shell-item"]:checked')?.focus();
  }, [drawer]);

  const list =
    tree === null ? null : (
      <Tree tree={tree} openGroup={openGroup} onGroup={setGroup} onPick={pick} />
    );

  return (
    <div ref={root} className={`shell${open ? "" : " shell-closed"}`}>
      <header className="shell-bar" data-testid="shell-bar">
        <span className="where">
          {tree !== null && (
            <button
              ref={burger}
              type="button"
              className="burger"
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="shell-tree"
              onClick={toggleMenu}
            >
              ☰
            </button>
          )}
          <span className="path" data-testid="shell-path">
            <a
              className="brand"
              href="./"
              onClick={(e) => {
                e.preventDefault();
                props.onHome();
              }}
            >
              popis
            </a>
            {path.map((segment) => `/${segment}`).join("")}
          </span>
        </span>
        <span className="shell-right">{right}</span>
      </header>
      <div className="shell-body">
        {list !== null && !narrow && (
          <nav id="shell-tree" className="tree" aria-label="Treinos" hidden={collapsed}>
            {list}
          </nav>
        )}
        <main className="shell-main">{children}</main>
      </div>
      <footer className="shell-status" data-testid="shell-status">
        <span className={`status-mode ${mode.toLowerCase()}`}>{mode}</span>
        {hints.map(([keys, text]) => (
          <span key={keys} className="status-hint">
            <kbd>{keys}</kbd> {text}
          </span>
        ))}
      </footer>
      {list !== null && narrow && drawer && (
        <>
          <div className="shell-backdrop" data-testid="shell-backdrop" onClick={closeDrawer} />
          <div
            ref={dialog}
            id="shell-tree"
            className="tree drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Treinos"
          >
            {list}
          </div>
        </>
      )}
      {help && (
        <Help
          onClose={() => {
            setHelp(false);
          }}
        />
      )}
    </div>
  );
}

/** Keeps Tab and Shift+Tab inside an open dialog. */
function trapTab(e: KeyboardEvent, container: HTMLElement): void {
  const stops = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
  const first = stops[0];
  const last = stops.at(-1);
  if (first !== undefined && last !== undefined) {
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !container.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !container.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }
}

function Tree({
  tree,
  openGroup,
  onGroup,
  onPick,
}: {
  readonly tree: TreeState;
  readonly openGroup: GroupId | null;
  readonly onGroup: (id: GroupId, open: boolean) => void;
  readonly onPick: (id: ItemId) => void;
}): ReactNode {
  return (
    <div role="radiogroup" aria-label="Treinos" className="tree-list">
      {GROUPS.map((group) => {
        const open = openGroup === group.id;
        const reviewing = group.id === "hoje" && tree.reviewCount > 0;
        const note = reviewing
          ? `${tree.reviewCount} para revisar`
          : (tree.notes?.[group.id] ?? group.description);
        return (
          <div key={group.id} className="tree-folder">
            <button
              type="button"
              className="folder"
              aria-expanded={open}
              onClick={() => {
                onGroup(group.id, !open);
              }}
            >
              {`${open ? "▾" : "▸"} ${group.label}`}
            </button>
            {!open && <p className="group-note">{note}</p>}
            <div className="group-body" data-open={open} inert={!open}>
              <div>
                {group.folders.map((folder) => {
                  const items = folder.items.filter((i) => !tree.touch || i.touch);
                  if (items.length === 0) return null;
                  return (
                    <Fragment key={folder.id}>
                      {group.id === "codigo" && <p className="group-topic">{folder.label}</p>}
                      {items.map((item) => (
                        <label key={item.id} className="tree-item">
                          <input
                            type="radio"
                            name="shell-item"
                            aria-label={item.ariaLabel ?? item.label}
                            checked={tree.item === item.id}
                            // A click, not a change: choosing the checked item still closes the drawer.
                            onClick={() => {
                              onPick(item.id);
                            }}
                            onChange={() => undefined}
                          />
                          <span className="tree-name">{item.label}</span>
                          {item.id === "review" && tree.reviewCount > 0 && (
                            <span className="count" data-testid="tree-review-count">
                              {tree.reviewCount}
                            </span>
                          )}
                          {item.shortcut !== null && <kbd aria-hidden="true">{item.shortcut}</kbd>}
                        </label>
                      ))}
                    </Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Help({ onClose }: { readonly onClose: () => void }): ReactNode {
  return (
    <div className="shell-help" role="dialog" aria-modal="true" aria-label="Atalhos">
      <h2>Atalhos</h2>
      <dl>
        {HELP.map(([keys, text]) => (
          <div key={`${keys} ${text}`}>
            <dt>
              <kbd>{keys}</kbd>
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <button type="button" autoFocus onClick={onClose}>
        Fechar <kbd>Esc</kbd>
      </button>
    </div>
  );
}
