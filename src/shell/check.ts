export { SHELL_COMMAND_TABLE } from "./check/shared";
export type {
  CheckOptions,
  CheckResult,
  ShellCommandRef,
  ShellExpected,
} from "./check/shared";
export { normalizeShell } from "./check/normalize";
export { nodesEqual } from "./check/diagnose";
export { checkShellCommand, equivalentForms } from "./check/verdict";
