export function pluralizePosition(position: string): string {
  const labels: Record<string, string> = {
    "attacking midfield": "attacking midfielders",
    "central midfield": "central midfielders",
    "defensive midfield": "defensive midfielders",
    goalkeeper: "goalkeepers",
  };
  const normalized = position.toLowerCase();

  return labels[normalized] ?? `${normalized}s`;
}

export function per90(total: number, minutesPlayed: number): string {
  if (minutesPlayed <= 0) {
    return "0.00";
  }

  return ((total * 90) / minutesPlayed).toFixed(2);
}
