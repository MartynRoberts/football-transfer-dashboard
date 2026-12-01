import { useId } from "react";
import Link from "next/link";
import ClubName, { type ClubNameData } from "@/components/clubs/ClubName";
import TransferValueRating from "@/components/transfers/TransferValueRating";
import { formatPounds } from "@/lib/currency";

interface ExpensiveTransfer {
  id: string;
  fee: number;
  marketValue: number | null;

  player: {
    name: string;
    slug: string;
  };

  fromClub:
    | (ClubNameData & {
        slug: string;
      })
    | null;

  toClub:
    | (ClubNameData & {
        slug: string;
      })
    | null;
}

export default function MostExpensiveTransfers({
  transfers,
  season,
}: {
  transfers: ExpensiveTransfer[];
  season: string;
}) {
  const headingId = useId();

  return (
    <section>
      <div className="mb-4">
        <h2 className="section-title mb-0" id={headingId}>Most expensive player transfers</h2>

        <p className="mt-1 text-sm text-secondary">
          {season} — highest known transfer fees involving top-five league
          clubs.
        </p>
      </div>

      {transfers.length === 0 ? (
        <p className="text-sm text-secondary">
          No current-season transfer fee data available.
        </p>
      ) : (
        <div className="mobile-card-table overflow-x-auto">
          <table className="w-full border" role="table" aria-labelledby={headingId}>
            <thead role="rowgroup">
              <tr role="row" className="border-b bg-surface-muted">
                <th role="columnheader" scope="col" className="p-3 text-left">#</th>
                <th role="columnheader" scope="col" className="p-3 text-left">Player</th>
                <th role="columnheader" scope="col" className="p-3 text-left">From</th>
                <th role="columnheader" scope="col" className="p-3 text-left">To</th>
                <th role="columnheader" scope="col" className="p-3 text-left">Fee</th>
                <th role="columnheader" scope="col" className="p-3 text-left">Valuation</th>
                <th role="columnheader" scope="col" className="min-w-44 p-4 text-left">Value rating</th>
              </tr>
            </thead>

            <tbody role="rowgroup">
              {transfers.map((transfer, index) => (
                <tr role="row" key={transfer.id} className="border-b">
                  <td role="cell"
                    className="p-3 font-semibold text-secondary"
>
                    <span className="table-card-label" aria-hidden="true">Rank</span>
                    {index + 1}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">Player</span>
                    <Link
                      href={`/players/${transfer.player.slug}`}
                      className="text-brand-link font-medium hover:underline"
                    >
                      {transfer.player.name}
                    </Link>
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">From</span>
                    {transfer.fromClub ? (
                      <Link
                        href={`/clubs/${transfer.fromClub.slug}`}
                        className="hover:underline"
                      >
                        <ClubName club={transfer.fromClub} />
                      </Link>
                    ) : (
                      "Free Agent"
                    )}
                  </td>

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">To</span>
                    {transfer.toClub ? (
                      <Link
                        href={`/clubs/${transfer.toClub.slug}`}
                        className="hover:underline"
                      >
                        <ClubName club={transfer.toClub} />
                      </Link>
                    ) : (
                      "-"
                    )}
                  </td>

                  <td role="cell"
                    className="whitespace-nowrap p-3 font-semibold"
>
                    <span className="table-card-label" aria-hidden="true">Fee</span>
                    {formatPounds(transfer.fee)}
                  </td>

                  <td role="cell" className="whitespace-nowrap p-3">
                    <span className="table-card-label" aria-hidden="true">Valuation</span>
                    {transfer.marketValue === null
                      ? "-"
                      : formatPounds(transfer.marketValue)}
                  </td>

                  <td role="cell" data-label="Rating" className="min-w-44 p-4">
                    <span className="table-card-label" aria-hidden="true">Rating</span>
                    <TransferValueRating
                      fee={transfer.fee}
                      marketValue={transfer.marketValue}
                      perspective="buyer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
