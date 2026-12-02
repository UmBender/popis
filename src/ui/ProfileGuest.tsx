import { Fragment, useEffect, useState, type ReactNode } from "react";
import { dayOf } from "../stats/summary";
import type { KeyValueStore } from "../storage/kv";
import {
  decodeProfile,
  fragmentPayload,
  profileStore,
  type DeflateCodec,
} from "../storage/profile";

export type ProfileGuestProps = {
  /** `location.hash` when the page opened. */
  readonly hash: string;
  readonly browser: KeyValueStore;
  readonly codec: DeflateCodec;
  /** Takes the fragment out of the address bar. */
  readonly clearHash: () => void;
  readonly children: (store: KeyValueStore) => ReactNode;
};

type State =
  | { readonly kind: "loading" }
  | { readonly kind: "browser"; readonly invalid: boolean }
  | { readonly kind: "guest"; readonly takenAt: number; readonly store: KeyValueStore };

/** The UTC date of `at` as `DD/MM/AAAA`. */
const shownDate = (at: number): string => dayOf(at).split("-").reverse().join("/");

/** Opens the app on a profile link, in memory only (T58 AC-5, ADR-T58-1). */
export function ProfileGuest(props: ProfileGuestProps): ReactNode {
  const { browser, codec, clearHash, children } = props;
  // Read once: clearing the address bar must not change what was opened.
  const [payload] = useState(() => fragmentPayload(props.hash));
  const [state, setState] = useState<State>(() =>
    payload === null ? { kind: "browser", invalid: false } : { kind: "loading" },
  );

  useEffect(() => {
    if (payload === null) return;
    clearHash();
    let live = true;
    void decodeProfile(payload, codec).then((profile) => {
      if (live) {
        setState(
          profile === null
            ? { kind: "browser", invalid: true }
            : { kind: "guest", takenAt: profile.takenAt, store: profileStore(profile) },
        );
      }
    });
    return () => {
      live = false;
    };
  }, [payload, codec, clearHash]);

  if (state.kind === "loading") return null;
  return (
    <>
      {state.kind === "guest" && (
        <div className="profile-banner" role="status" data-testid="profile-guest-banner">
          <span>
            Perfil de {shownDate(state.takenAt)}: usando métricas de outro computador. Nada será
            salvo aqui.
          </span>
          <button
            type="button"
            onClick={() => {
              setState({ kind: "browser", invalid: false });
            }}
          >
            Sair
          </button>
        </div>
      )}
      {state.kind === "browser" && state.invalid && (
        <p className="profile-banner invalid" role="alert" data-testid="profile-invalid-notice">
          Link de perfil inválido: o app abriu com os dados deste navegador.
        </p>
      )}
      {/* The key remounts the app when the store changes. */}
      <Fragment key={state.kind}>
        {children(state.kind === "guest" ? state.store : browser)}
      </Fragment>
    </>
  );
}
