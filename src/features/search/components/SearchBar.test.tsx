/** @jest-environment jest-fixed-jsdom */

import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import {
  emptySearchResults,
  installSearchApiMocks,
  searchApiUrl,
  searchResults,
  searchServer,
} from "@/testing/search-api-mocks";
import SearchBar from "./SearchBar";

installSearchApiMocks();

describe("SearchBar", () => {
  it("submits searches to the search page", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("name", "q");
    expect(input.closest("form")).toHaveAttribute("action", "/search");
    expect(input).toHaveAttribute(
      "placeholder",
      "Search players, clubs and leagues",
    );
  });

  it("uses a compact mobile label", () => {
    render(<SearchBar mobile />);
    expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
  });

  it("requests suggestions for the final query after typing", async () => {
    const queries: string[] = [];
    searchServer.use(
      http.get(searchApiUrl, ({ request }) => {
        queries.push(new URL(request.url).searchParams.get("q") ?? "");
        return HttpResponse.json(searchResults);
      }),
    );

    const user = userEvent.setup();
    render(<SearchBar />);
    await user.type(screen.getByRole("combobox"), "kan");
    expect(queries).toEqual([]);

    expect(
      await screen.findByRole("option", { name: /Harry Kane/ }),
    ).toHaveAttribute("href", "/players/harry-kane-1");
    expect(queries).toEqual(["kan"]);
    expect(
      screen.getByRole("link", { name: "View all results" }),
    ).toHaveAttribute("href", "/search?q=kan");
  });

  it("clears the active option after dismissing suggestions", async () => {
    const user = userEvent.setup();
    render(<SearchBar />);
    const input = screen.getByRole("combobox", {
      name: "Search players, clubs and leagues",
    });
    await user.type(input, "kan");
    const option = await screen.findByRole("option", { name: /Harry Kane/ });

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("aria-activedescendant", option.id);
    expect(option).toHaveAttribute("tabindex", "-1");

    await user.click(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(input).not.toHaveAttribute("aria-controls");
  });

  it("does not request results for a one-character query", async () => {
    jest.useFakeTimers();
    const handler = jest.fn(() => HttpResponse.json(searchResults));
    searchServer.use(http.get(searchApiUrl, handler));

    try {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(<SearchBar />);
      await user.type(screen.getByRole("combobox"), "k");
      await act(async () => jest.advanceTimersByTimeAsync(300));
      expect(handler).not.toHaveBeenCalled();
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    } finally {
      jest.useRealTimers();
    }
  });

  it.each([
    [
      "empty results",
      () => HttpResponse.json(emptySearchResults),
      "No results found",
    ],
    [
      "a server error",
      () => HttpResponse.json(null, { status: 500 }),
      "Suggestions unavailable",
    ],
  ])("announces %s without opening a listbox", async (_, response, message) => {
    searchServer.use(http.get(searchApiUrl, response));
    const user = userEvent.setup();
    render(<SearchBar />);
    await user.type(screen.getByRole("combobox"), "kan");

    expect(
      await screen.findByText(message, { selector: '[role="status"]' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View all results" }),
    ).toBeInTheDocument();
  });

  it("aborts an old query and keeps the newer suggestions when the old handler finishes", async () => {
    let oldRequestSignal: AbortSignal | undefined;
    let oldHandlerFinished = false;
    let releaseOldResponse!: () => void;
    const oldResponseGate = new Promise<void>((resolve) => {
      releaseOldResponse = resolve;
    });

    searchServer.use(
      http.get(searchApiUrl, async ({ request }) => {
        const query = new URL(request.url).searchParams.get("q");
        if (query === "kan") {
          oldRequestSignal = request.signal;
          await oldResponseGate;
          oldHandlerFinished = true;
          return HttpResponse.json(searchResults);
        }

        return HttpResponse.json({
          ...emptySearchResults,
          clubs: [
            {
              id: "c1",
              name: "Tottenham",
              slug: "tottenham-148",
              logoUrl: null,
            },
          ],
        });
      }),
    );

    const user = userEvent.setup();
    render(<SearchBar />);
    const input = screen.getByRole("combobox");

    try {
      await user.type(input, "kan");
      await waitFor(() => expect(oldRequestSignal).toBeDefined());
      await user.clear(input);
      await user.type(input, "tot");
      expect(
        await screen.findByRole("option", { name: /Tottenham/ }),
      ).toBeInTheDocument();
      expect(oldRequestSignal?.aborted).toBe(true);

      await act(async () => releaseOldResponse());
      expect(oldHandlerFinished).toBe(true);

      expect(
        screen.getByRole("option", { name: /Tottenham/ }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("option", { name: /Harry Kane/ }),
      ).not.toBeInTheDocument();
    } finally {
      releaseOldResponse();
    }
  });
});
