// The part of `std::cin >>` the subset needs. Once a read fails, every later
// read leaves its destination alone, as in libstdc++.
import { isSignedType, type CType } from "../memory";
import { convert, maxValue, minValue } from "./types";

const SPACE = /\s/;

export class InputReader {
  private pos = 0;
  private failed = false;

  constructor(private readonly text: string) {}

  /** Skips blanks; false when the stream has failed or has nothing left. */
  private ready(): boolean {
    if (this.failed) return false;
    while (SPACE.test(this.text.charAt(this.pos))) this.pos++;
    this.failed = this.pos >= this.text.length;
    return !this.failed;
  }

  private takeWhile(accepts: (ch: string) => boolean): string {
    const start = this.pos;
    while (this.pos < this.text.length && accepts(this.text.charAt(this.pos))) this.pos++;
    return this.text.slice(start, this.pos);
  }

  /** The next character that is not a blank, or null when the read fails. */
  char(): string | null {
    return this.ready() ? this.text.charAt(this.pos++) : null;
  }

  word(): string | null {
    return this.ready() ? this.takeWhile((ch) => !SPACE.test(ch)) : null;
  }

  /**
   * The value to store in an integer of `type`, or null to leave it alone. Text
   * that is not a number stores 0 and a value out of range stores the limit;
   * both fail the stream.
   */
  integer(type: CType): bigint | null {
    if (!this.ready()) return null;
    const sign = this.text.charAt(this.pos);
    if (sign === "-" || sign === "+") this.pos++;
    const digits = this.takeWhile((ch) => ch >= "0" && ch <= "9");
    if (digits === "") {
      this.failed = true;
      return 0n;
    }
    const magnitude = BigInt(digits);
    const value = sign === "-" ? -magnitude : magnitude;
    const max = maxValue(type);
    // Unsigned types accept a negative number and wrap it around.
    const fits = isSignedType(type) ? value >= minValue(type) && value <= max : magnitude <= max;
    if (fits) return convert(value, type);
    this.failed = true;
    return isSignedType(type) && value < 0n ? minValue(type) : max;
  }
}
