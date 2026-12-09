/**
 * Groups files into ESLint batches: each folder of src/, each top-level folder and the loose
 * files stay whole, and they fill batches in order up to `maxFiles` files.
 */
export function lintBatches(files: readonly string[], maxFiles?: number): string[][];
