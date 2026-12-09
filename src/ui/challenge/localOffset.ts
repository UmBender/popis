const OFFSET = /GMT([+-])(\d{1,2})(?::(\d{2}))?/;

/**
 * Minutes to add to UTC to get the local time at `ms` (−180 in Brasília).
 * Read through `Intl`, which formats a timestamp without building a Date.
 */
export function localOffsetMin(ms: number): number {
  const text = new Intl.DateTimeFormat("en-US", { timeZoneName: "longOffset" }).format(ms);
  const match = OFFSET.exec(text);
  if (match === null) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0);
  return match[1] === "-" ? -minutes : minutes;
}
