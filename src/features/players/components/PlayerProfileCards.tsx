import type { PlayerWithPageRelations } from "@/features/players/types/types";
import { capitalise } from "@/utils/capitalise";

export default function PlayerProfileCards({
  player,
}: {
  player: PlayerWithPageRelations;
}) {
  const cards = [
    {
      label: "Preferred Foot",
      value: player.foot ? capitalise(player.foot) : "-",
    },
  ];

  return (
    <>
      {cards.map((card) => (
        <div key={card.label} className="analytics-panel">
          <div className="text-sm text-secondary">{card.label}</div>
          <div className="mt-1 text-xl font-semibold">{card.value}</div>
        </div>
      ))}
    </>
  );
}
