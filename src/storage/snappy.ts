/** Raw Snappy (no framing): a varint length, then literal and copy elements. */
export function snappyDecompress(input: Uint8Array): Uint8Array {
  let at = 0;
  const next = (): number => {
    const byte = input[at++];
    if (byte === undefined) throw new Error("snappy: truncated input");
    return byte;
  };
  /** `count` bytes, little-endian. */
  const number = (count: number): number => {
    let value = 0;
    for (let i = 0; i < count; i++) value += next() * 256 ** i;
    return value;
  };

  let length = 0;
  let byte: number;
  let scale = 1;
  do {
    byte = next();
    length += (byte & 0x7f) * scale;
    scale *= 128;
  } while (byte >= 0x80);

  // Grows as the elements come, so a corrupt length allocates nothing.
  const out: number[] = [];
  while (at < input.length) {
    const tag = next();
    const type = tag & 3;
    if (type === 0) {
      const short = tag >>> 2;
      // 60 to 63 say that the length takes the next 1 to 4 bytes.
      const size = (short < 60 ? short : number(short - 59)) + 1;
      if (at + size > input.length) throw new Error("snappy: truncated literal");
      for (const value of input.subarray(at, at + size)) out.push(value);
      at += size;
      continue;
    }
    const size = type === 1 ? ((tag >>> 2) & 7) + 4 : (tag >>> 2) + 1;
    const offset = type === 1 ? (tag >>> 5) * 256 + next() : number(type === 2 ? 2 : 4);
    if (offset === 0 || offset > out.length) throw new Error("snappy: bad copy offset");
    // One byte at a time: a copy may overlap what it is writing.
    for (let i = 0; i < size; i++) out.push(out[out.length - offset] as number);
  }
  if (out.length !== length) throw new Error("snappy: wrong output length");
  return Uint8Array.from(out);
}
