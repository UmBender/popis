import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { systemClock } from "./core/clock";
import { randomSeed } from "./core/rng";
import { browserStore } from "./storage/history";
import { streamCodec } from "./storage/profile";
import { App } from "./ui/App";
import { ProfileGuest } from "./ui/ProfileGuest";
import "./ui/theme.css";
import "./ui/app.css";

const root = document.getElementById("root");
if (root === null) throw new Error("missing #root element");

/** Takes the fragment out of the address bar, so a reload opens normally. */
const clearHash = (): void => {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
};

createRoot(root).render(
  <StrictMode>
    <ProfileGuest
      hash={window.location.hash}
      browser={browserStore()}
      codec={streamCodec}
      clearHash={clearHash}
    >
      {(store) => <App clock={systemClock} store={store} newSeed={randomSeed} />}
    </ProfileGuest>
  </StrictMode>,
);
