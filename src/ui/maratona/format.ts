/** Formats a round duration in seconds as "1 min", "1 min 30" or "2 min" (T96 AC-3, AC-7). */
export function formatMinutes(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (min === 0) return `${String(rest)} s`;
  return rest === 0 ? `${String(min)} min` : `${String(min)} min ${String(rest)}`;
}
