export const TOP_FIVE_LEAGUE_IDS = ["GB1", "L1", "ES1", "IT1", "FR1"] as const;

export const LEAGUE_META = {
  GB1: {
    logo: "/leagues/premier-league.png",
    shortName: "Premier League",
  },

  L1: {
    logo: "/leagues/bundesliga.png",
    shortName: "Bundesliga",
  },

  ES1: {
    logo: "/leagues/la-liga.png",
    shortName: "La Liga",
  },

  IT1: {
    logo: "/leagues/serie-a.png",
    shortName: "Serie A",
  },

  FR1: {
    logo: "/leagues/ligue-1.png",
    shortName: "Ligue 1",
  },
} as const;
