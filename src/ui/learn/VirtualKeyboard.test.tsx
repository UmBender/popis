// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { VirtualKeyboard } from "./VirtualKeyboard";

afterEach(cleanup);

const marked = (attr: string): string[] =>
  Array.from(screen.getByTestId("virtual-keyboard").querySelectorAll(`[${attr}="true"]`)).map(
    (el) => el.getAttribute("data-key") ?? "",
  );

describe("VirtualKeyboard", () => {
  it("virtual keyboard marks the next key", () => {
    render(<VirtualKeyboard layout="abnt2" next="F" wrong={null} />);
    expect(marked("data-next")).toEqual(["f"]);
    expect(marked("data-wrong")).toEqual([]);
  });

  it("virtual keyboard marks the wrong key", () => {
    render(<VirtualKeyboard layout="abnt2" next=" " wrong="ç" />);
    expect(marked("data-next")).toEqual([" "]);
    expect(marked("data-wrong")).toEqual(["ç"]);
  });

  it("virtual keyboard marks nothing without keys", () => {
    render(<VirtualKeyboard layout="abnt2" next={null} wrong={null} />);
    expect(marked("data-next")).toEqual([]);
    expect(marked("data-wrong")).toEqual([]);
    expect(screen.getByTestId("virtual-keyboard").querySelector('[data-key="ç"]')).not.toBeNull();
  });

  it("us layout draws its own keys", () => {
    render(<VirtualKeyboard layout="us" next=";" wrong={null} />);
    const kb = screen.getByTestId("virtual-keyboard");
    expect(kb.querySelector('[data-key="ç"]')).toBeNull();
    expect(marked("data-next")).toEqual([";"]);
  });

  it("virtual keyboard marks anchor key as released or held", () => {
    const { rerender } = render(
      <VirtualKeyboard layout="abnt2" next="j" wrong={null} anchor="f" anchorHeld={false} />,
    );
    const kb = screen.getByTestId("virtual-keyboard");
    const fKey = kb.querySelector('[data-key="f"]')!;
    expect(fKey.getAttribute("data-anchor")).toBe("true");
    expect(fKey.getAttribute("data-anchor-held")).toBe("false");
    expect(marked("data-next")).toEqual(["j"]);

    rerender(<VirtualKeyboard layout="abnt2" next="j" wrong={null} anchor="f" anchorHeld={true} />);
    expect(fKey.getAttribute("data-anchor")).toBe("true");
    expect(fKey.getAttribute("data-anchor-held")).toBe("true");
  });
});
