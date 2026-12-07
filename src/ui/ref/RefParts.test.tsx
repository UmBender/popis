// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RefTopicEditorial } from "./RefParts";

describe("RefTopicEditorial", () => {
  it("renders nothing when metadata is absent or empty", () => {
    const { container: withoutMeta } = render(<RefTopicEditorial />);
    expect(withoutMeta.firstChild).toBeNull();

    const { container: emptyMeta } = render(<RefTopicEditorial meta={{}} />);
    expect(emptyMeta.firstChild).toBeNull();
  });
});
