import { describe, expect, it } from "vitest";
import { normalizedTokens } from "./tokens";

describe("normalizedTokens", () => {
  it("normalizedTokens drops comments and whitespace", () => {
    const spaced = "int  a = 1; // one\n/* two\n lines */\n\treturn a;";

    expect(normalizedTokens(spaced)).toEqual(normalizedTokens("int a=1;return a;"));
  });

  it("normalizedTokens numbers identifiers by first appearance and keeps literals", () => {
    const code = 'll f(ll x) { return x * 31 + g("ab", x); }';

    expect(normalizedTokens(code)).toEqual(
      '$0 $1 ( $0 $2 ) { return $2 * 31 + $3 ( "ab" , $2 ) ; }'.split(" "),
    );
  });

  it("normalizedTokens keeps literals that differ apart", () => {
    expect(normalizedTokens("x = 1;")).not.toEqual(normalizedTokens("x = 2;"));
  });
});
