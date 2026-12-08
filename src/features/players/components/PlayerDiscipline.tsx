import { useId } from "react";
import type { SeasonPerformance } from "@/features/players/types/types";

export default function PlayerDiscipline({
  seasons,
}: {
  seasons: SeasonPerformance[];
}) {
  const headingId = useId();

  if (seasons.length === 0) {
    return (
      <section>
        <h2 className="section-title" id={headingId}>Discipline</h2>
        <p className="text-secondary">No disciplinary statistics available.</p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="section-title" id={headingId}>Discipline</h2>

      <div className="mobile-card-table overflow-x-auto">
        <table className="w-full border" role="table" aria-labelledby={headingId}>
          <thead role="rowgroup">
            <tr role="row" className="border-b bg-surface-subtle">
              <th role="columnheader" scope="col" className="p-3 text-left">Season</th>
              <th role="columnheader" scope="col" className="p-3 text-left">Appearances</th>
              <th role="columnheader" scope="col" className="p-3 text-left">Yellow cards</th>
              <th role="columnheader" scope="col" className="p-3 text-left">Red cards</th>
              <th role="columnheader" scope="col" className="p-3 text-left">Cards / appearance</th>
              <th role="columnheader" scope="col" className="p-3 text-left">Cards / 90</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {seasons.map((season) => (
              <tr role="row" key={season.season} className="border-b">
                <td role="cell" className="p-3 font-medium">
                  <span className="table-card-label" aria-hidden="true">Season</span>
                  {season.season}
                </td>
                <td role="cell" className="p-3">
                  <span className="table-card-label" aria-hidden="true">Appearances</span>
                  {season.appearances}
                </td>
                <td role="cell" className="p-3">
                  <span className="table-card-label" aria-hidden="true">Yellow cards</span>
                  {season.yellowCards}
                </td>
                <td role="cell" className="p-3">
                  <span className="table-card-label" aria-hidden="true">Red cards</span>
                  {season.redCards}
                </td>
                <td role="cell" className="p-3">
                  <span className="table-card-label" aria-hidden="true">Cards / appearance</span>
                  {season.cardsPerAppearance?.toFixed(2) ?? "-"}
                </td>
                <td role="cell" className="p-3">
                  <span className="table-card-label" aria-hidden="true">Cards / 90</span>
                  {season.cardsPer90}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
