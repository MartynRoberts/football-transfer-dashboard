import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const searchApiUrl = "*/api/search";

export const emptySearchResults = { players: [], clubs: [], leagues: [] };

export const searchResults = {
  ...emptySearchResults,
  players: [
    {
      id: "p1",
      name: "Harry Kane",
      slug: "harry-kane-1",
      position: "Centre-Forward",
      imageUrl: null,
    },
  ],
};

export const searchServer = setupServer(
  http.get(searchApiUrl, () => HttpResponse.json(searchResults)),
);

export function installSearchApiMocks() {
  beforeAll(() => searchServer.listen({ onUnhandledRequest: "error" }));
  afterEach(() => searchServer.resetHandlers());
  afterAll(() => searchServer.close());
}
