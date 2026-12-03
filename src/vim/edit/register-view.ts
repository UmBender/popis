import { registerText } from "../registers";
import type { VimState } from "../state";

export { registerText } from "../registers";

/** The unnamed register as the Neovim oracle reports it. */
export function registerView(state: VimState): {
  reg: string;
  regtype: "" | "v" | "V" | `\x16${number}`;
} {
  const { register } = state;
  if (register === null) return { reg: "", regtype: "" };
  const reg = registerText(register);
  if (register.block !== undefined)
    return { reg, regtype: `\x16${String(register.block)}` as `\x16${number}` };
  return { reg, regtype: register.linewise ? "V" : "v" };
}
