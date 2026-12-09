// How a challenge round runs inside the app (T93), apart from React.
import {
  calcMode,
  challengeStorage,
  defaultChallengeConfig,
  parseChallengeConfig,
  type RoundScore,
} from "../../challenge/drills";
import type { ChallengeDrillId } from "../../challenge/types";
import type { JsonValue } from "../../core/problem";
import {
  effectiveModeParams,
  type KeyValueStore,
  type StoredSettings,
} from "../../storage/history";
import { loadTypingLanguages } from "../../storage/typing";

function storedJson(store: KeyValueStore, key: string | undefined): unknown {
  try {
    const text = key === undefined ? null : store.getItem(key);
    return text === null ? null : (JSON.parse(text) as unknown);
  } catch {
    return null;
  }
}

/** The drill's settings as the player has them now, in the challenge's config format. */
export function currentChallengeConfig(
  drill: ChallengeDrillId,
  settings: StoredSettings,
  store: KeyValueStore,
): JsonValue {
  const mode = calcMode(drill);
  if (mode !== null) {
    return {
      ...(effectiveModeParams(settings, mode) as unknown as Record<string, JsonValue>),
      durationS: settings.durationS,
    };
  }
  if (drill === "typing") return { languages: loadTypingLanguages(store) };
  const info = challengeStorage(drill);
  return (
    parseChallengeConfig(drill, storedJson(store, info?.settingsKey)) ??
    defaultChallengeConfig(drill)
  );
}

/**
 * A store for the screen of a challenge round: the settings key answers with
 * the challenge's config and drops writes (the saved settings stay as they
 * are), everything else passes through, and the first saved result of the
 * round is reported as the round's score.
 */
export function challengeStore(
  real: KeyValueStore,
  drill: ChallengeDrillId,
  config: JsonValue,
  onScore: (score: RoundScore) => void,
): KeyValueStore {
  const info = challengeStorage(drill);
  if (info === null) return real;
  let reported = false;
  return {
    getItem: (key) =>
      key === info.settingsKey ? JSON.stringify(info.stored(config)) : real.getItem(key),
    setItem: (key, value) => {
      if (key === info.settingsKey) return;
      real.setItem(key, value);
      if (key !== info.resultKey || reported) return;
      try {
        const records = JSON.parse(value) as unknown;
        const last = Array.isArray(records) ? (records[records.length - 1] as unknown) : null;
        const score = info.scoreOf(last);
        if (score !== null) {
          reported = true;
          onScore(score);
        }
      } catch {
        // An unreadable result is not a score.
      }
    },
  };
}
