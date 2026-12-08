import { render, screen, within } from "@testing-library/react";
import LeagueTransferRankings from "./LeagueTransferRankings";

describe("LeagueTransferRankings", () => {
  it("exposes named tables with native column headers", () => {
    const league = {
      id: "1",
      name: "Premier League",
      slug: "premier-league",
      country: "England",
      transfermarktId: "GB1",
      totalSpend: 100,
      totalIncome: 50,
      netSpend: 50,
      efficiencyScore: 25,
    };
    render(<LeagueTransferRankings finances={[league]} seasons={["26/27"]} />);
    const leagueCells = screen.getAllByRole("cell", { name: /Premier League/ });
    expect(leagueCells).toHaveLength(2);
    const spending = screen.getByRole("table", { name: "Biggest spenders by league" });
    const efficiency = screen.getByRole("table", { name: "Most efficient spenders by league" });
    expect(within(spending).getByRole("columnheader", { name: "Income" })).toHaveAttribute("scope", "col");
    expect(within(efficiency).getByRole("columnheader", { name: "Efficiency" })).toHaveAttribute("scope", "col");
  });
});
