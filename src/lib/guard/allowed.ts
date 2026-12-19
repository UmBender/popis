// Borderline cases released by the owner, one by one (ADR-T145-1). Only the
// owner adds one.

export type AllowedCase = {
  /** The entry id. */
  readonly id: string;
  readonly reason: string;
};

export const ALLOWED: readonly AllowedCase[] = [];
