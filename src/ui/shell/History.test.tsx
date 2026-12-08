// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EMPTY_HISTORY, RoundHistory } from "./History";

afterEach(cleanup);

describe("RoundHistory", () => {
  it("history with no rounds invites the first one", () => {
    render(<RoundHistory scores={[]} testId="history" />);

    expect(screen.getByTestId("history").textContent).toBe(EMPTY_HISTORY);
  });

  it("history with only assisted rounds says one was left out", () => {
    render(<RoundHistory scores={[]} excluded={1} />);

    expect(screen.getByTestId("history-excluded").textContent).toBe("(1 rodada assistida fora)");
  });

  it("history with rounds counts the assisted ones in the plural", () => {
    render(<RoundHistory scores={[4, 6]} excluded={2} testId="history" />);

    expect(screen.getByTestId("history-excluded").textContent).toBe("(2 rodadas assistidas fora)");
    expect(screen.getByTestId("history").textContent).toContain("melhor 6 média 5");
  });
});
