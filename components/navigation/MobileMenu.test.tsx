import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import MobileMenu from "./MobileMenu";

describe("MobileMenu", () => {
  it("opens, exposes navigation, and closes after choosing a link", async () => {
    const user = userEvent.setup();
    render(<MobileMenu />);
    expect(
      screen.queryByRole("link", { name: "Leagues" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(screen.getByRole("link", { name: "Leagues" })).toHaveAttribute(
      "href",
      "/leagues",
    );
    expect(screen.getByRole("combobox")).toHaveAttribute("name", "q");
    await user.click(screen.getByRole("link", { name: "Leagues" }));
    expect(
      screen.queryByRole("link", { name: "Leagues" }),
    ).not.toBeInTheDocument();
  });

  it("closes with Escape and returns focus to the toggle", async () => {
    const user = userEvent.setup();
    render(<MobileMenu />);
    const toggle = screen.getByRole("button", { name: "Toggle menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.tab();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it.each(["suggestion", "all results"])(
    "closes when opening a search %s",
    async (destination) => {
      jest.useFakeTimers();
      const originalFetch = global.fetch;
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          players: [],
          clubs: [
            { id: "11", name: "Arsenal", slug: "arsenal-fc-11", logoUrl: null },
          ],
          leagues: [],
        }),
      } as Response);

      try {
        const user = userEvent.setup({
          advanceTimers: jest.advanceTimersByTime,
        });
        render(<MobileMenu />);
        const toggle = screen.getByRole("button", { name: "Toggle menu" });
        await user.click(toggle);
        await user.type(screen.getByRole("combobox"), "Arsenal");
        await act(async () => jest.advanceTimersByTime(250));
        const result =
          destination === "suggestion"
            ? screen.getByRole("option", { name: /Arsenal/ })
            : screen.getByRole("link", { name: "View all results" });
        await user.click(result);
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      } finally {
        global.fetch = originalFetch;
        jest.useRealTimers();
      }
    },
  );

  it("has no basic accessibility violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<MobileMenu />);
    await user.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
