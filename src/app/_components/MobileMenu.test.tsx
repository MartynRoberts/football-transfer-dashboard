/** @jest-environment jest-fixed-jsdom */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { installSearchApiMocks } from "@/testing/search-api-mocks";
import MobileMenu from "./MobileMenu";

installSearchApiMocks();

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
      const user = userEvent.setup();
      render(<MobileMenu />);
      const toggle = screen.getByRole("button", { name: "Toggle menu" });
      await user.click(toggle);
      await user.type(screen.getByRole("combobox"), "Kane");
      const suggestion = await screen.findByRole("option", {
        name: /Harry Kane/,
      });
      const result =
        destination === "suggestion"
          ? suggestion
          : screen.getByRole("link", { name: "View all results" });
      await user.click(result);
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    },
  );

  it("has no basic accessibility violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<MobileMenu />);
    await user.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
