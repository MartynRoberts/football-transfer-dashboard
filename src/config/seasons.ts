export const TRANSFER_SEASON = "26/27";

const NEW_SEASON_KICKOFF = Date.parse("2026-08-21T00:00:00+01:00");

export function getCurrentSeason(now = new Date()): string {
  return now.getTime() >= NEW_SEASON_KICKOFF ? "26/27" : "25/26";
}

export const CURRENT_SEASON = getCurrentSeason();

export function getSelectedSeason(season?: string) {
  return season ?? "2025-26";
}

export function toApiSeason(season: string) {
  const [start, end] = season.split("-");

  return `${start.slice(-2)}/${end}`;
}
