import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SectionNav from "./SectionNav";

const items = [
  { id: "overview", label: "Overview" },
  { id: "transfers", label: "Transfers" },
];

function renderNav() {
  const result = render(
    <>
      <div id="overview"><h1>Dashboard overview</h1></div>
      <SectionNav items={items} />
      <div id="transfers">
        <h2>Transfer history</h2>
        <button type="button">Browse players</button>
      </div>
    </>,
  );
  Object.defineProperty(document.getElementById("transfers"), "offsetTop", {
    configurable: true,
    value: 1000,
  });
  document.getElementById("overview")!.getBoundingClientRect = jest.fn(() => ({
    top: 0,
  }) as DOMRect);
  document.getElementById("transfers")!.getBoundingClientRect = jest.fn(() => ({
    top: 1000,
  }) as DOMRect);
  return result;
}

describe("SectionNav", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 3000 });
  });

  it("marks the first section active initially", () => {
    renderNav();
    act(() => fireEvent.scroll(window));
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "location");
  });

  it("keeps the first section active when the initial document fits in the viewport", () => {
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 800,
    });

    renderNav();
    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("link", { name: "Transfers" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("uses viewport geometry when section offset parents differ", () => {
    renderNav();
    Object.defineProperty(document.getElementById("transfers"), "offsetTop", {
      configurable: true,
      value: 0,
    });

    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("keeps the first section active at page top during transient layout", () => {
    renderNav();
    document.getElementById("transfers")!.getBoundingClientRect = jest.fn(
      () => ({ top: 0 }) as DOMRect,
    );

    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("ignores a stale restored scroll position while streamed content is loading", () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 600,
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 800,
    });

    renderNav();
    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("activates the last section at the real bottom of a scrollable page", () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 2200,
    });

    renderNav();
    Object.defineProperty(document.getElementById("transfers"), "offsetTop", {
      configurable: true,
      value: 2500,
    });
    document.getElementById("transfers")!.getBoundingClientRect = jest.fn(
      () => ({ top: 300 }) as DOMRect,
    );
    fireEvent.wheel(window);
    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Transfers" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("does not force the last section active at the bottom without user scroll intent", () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 2200,
    });

    renderNav();
    Object.defineProperty(document.getElementById("transfers"), "offsetTop", {
      configurable: true,
      value: 2500,
    });
    document.getElementById("transfers")!.getBoundingClientRect = jest.fn(
      () => ({ top: 300 }) as DOMRect,
    );
    act(() => fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("activates and scrolls to a clicked section while updating the hash", async () => {
    const user = userEvent.setup();
    renderNav();
    await user.click(screen.getByRole("link", { name: "Transfers" }));
    expect(screen.getByRole("link", { name: "Transfers" })).toHaveAttribute("aria-current", "location");
    expect(document.getElementById("transfers")?.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
    expect(window.location.hash).toBe("#transfers");
  });

  it("keeps the chosen section active through layout shifts until manual scrolling", async () => {
    const user = userEvent.setup();
    renderNav();
    const overview = screen.getByRole("link", { name: "Overview" });
    const transfers = screen.getByRole("link", { name: "Transfers" });
    await user.click(transfers);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 880 });
    const target = document.getElementById("transfers")!;
    target.getBoundingClientRect = jest.fn(() => ({ top: 120 }) as DOMRect);
    act(() => fireEvent.scroll(window));

    target.getBoundingClientRect = jest.fn(() => ({ top: 310 }) as DOMRect);
    act(() => fireEvent.scroll(window));
    expect(transfers).toHaveAttribute("aria-current", "location");

    fireEvent.wheel(window, { deltaY: -60 });
    act(() => fireEvent.scroll(window));
    expect(overview).toHaveAttribute("aria-current", "location");
  });

  it("moves focus to the destination heading after keyboard activation", async () => {
    const user = userEvent.setup();
    renderNav();
    const link = screen.getByRole("link", { name: "Transfers" });
    link.focus();

    await user.keyboard("{Enter}");

    const heading = screen.getByRole("heading", { name: "Transfer history" });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute("tabindex", "-1");
    await user.tab();
    expect(screen.getByRole("button", { name: "Browse players" })).toHaveFocus();
  });

  it("waits for a streamed section before moving focus", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SectionNav items={items} />);
    const link = screen.getByRole("link", { name: "Transfers" });
    link.focus();
    await user.keyboard("{Enter}");
    expect(link).toHaveFocus();

    rerender(<><SectionNav items={items} /><section id="transfers"><h2>Transfer history</h2></section></>);
    await act(async () => {});
    expect(screen.getByRole("heading", { name: "Transfer history" })).toHaveFocus();
  });

  it("moves focus to the overview when returning to the top", async () => {
    const user = userEvent.setup();
    renderNav();
    window.history.replaceState(null, "", "/?season=2026#transfers");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 800 });
    act(() => fireEvent.scroll(window));
    screen.getByRole("button", { name: "Back to top" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: "Dashboard overview" })).toHaveFocus();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?season=2026");
  });
});
