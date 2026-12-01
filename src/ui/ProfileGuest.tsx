import type { ReactNode } from "react";
import type { KeyValueStore } from "../storage/kv";
import type { DeflateCodec } from "../storage/profile";

export type ProfileGuestProps = {
  /** `location.hash` when the page opened. */
  readonly hash: string;
  readonly browser: KeyValueStore;
  readonly codec: DeflateCodec;
  /** Takes the fragment out of the address bar. */
  readonly clearHash: () => void;
  readonly children: (store: KeyValueStore) => ReactNode;
};

/** Opens the app on a profile link, in memory only (T58 AC-5, ADR-T58-1). */
export function ProfileGuest(_props: ProfileGuestProps): ReactNode {
  throw new Error("todo");
}
