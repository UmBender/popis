// Test-only helpers. The app opens on the home screen (T75); tests written
// for the screen of the remembered item leave the home through the tree.
import { fireEvent, screen } from "@testing-library/react";
import { loadSettings, type KeyValueStore } from "../../storage/history";
import { loadPrefs } from "../shell/prefs";
import { folderOf, itemById, modeOf, type ItemId } from "../shell/sections";

/** The item the app opened on before the home screen existed. */
export function rememberedItem(store: KeyValueStore): ItemId {
  const prefs = loadPrefs(store);
  const mode = loadSettings(store).mode;
  return prefs.item !== null && modeOf(prefs.item) === null ? prefs.item : mode;
}

/** Clicks the tree radio of `id`, opening its folder first when closed. */
export function pickItem(id: ItemId): void {
  // Narrow screens keep the tree in a drawer, closed until ☰ is pressed.
  if (screen.queryByRole("radiogroup", { name: "Treinos", hidden: true }) === null) {
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
  }
  const folder = folderOf(id);
  const closed = screen.queryByRole("button", { name: `▸ ${folder.label}`, hidden: true });
  if (closed !== null) fireEvent.click(closed);
  const item = itemById(id);
  fireEvent.click(screen.getByRole("radio", { name: item.ariaLabel ?? item.label, hidden: true }));
}

/** On the home screen, goes to the remembered item; elsewhere does nothing. */
export function leaveHome(store: KeyValueStore): void {
  if (screen.queryByRole("heading", { level: 1, name: "Início" }) === null) return;
  pickItem(rememberedItem(store));
}
