import { useId } from "react";
import Link from "next/link";
import ClubName, { type ClubNameData } from "@/components/clubs/ClubName";
import TransferValueRating from "@/components/transfers/TransferValueRating";
import { formatPounds } from "@/lib/currency";

interface WorstValueTransfer {
  id: string;
  fee: number;
  marketValue: number;
  valueDifference: number;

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

function formatFee(fee: number): string {
  return fee === 0 ? "Free" : formatPounds(fee);
}

export default function WorstValueTransfers({
  transfers,
  season,
}: {
  transfers: WorstValueTransfer[];
  season: string;
}) {
  const headingId = useId();

  return (
    <section>
      <div className="mb-4">
        <h2 className="section-title mb-0" id={headingId}>
          Worst value individual player transfers
        </h2>

        <p className="mt-1 text-sm text-secondary">
          {season} — biggest difference between fee paid and valuation.
        </p>
      </div>

      {transfers.length === 0 ? (
        <p className="text-sm text-secondary">
          No overpriced current-season transfers available.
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
                <th role="columnheader" scope="col" className="p-3 text-left">Value lost</th>
                <th role="columnheader" scope="col" className="min-w-44 p-4 text-left">Rating</th>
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

                  <td role="cell" className="whitespace-nowrap p-3">
                    <span className="table-card-label" aria-hidden="true">Fee</span>
                    {formatFee(transfer.fee)}
                  </td>

                  <td role="cell" className="whitespace-nowrap p-3">
                    <span className="table-card-label" aria-hidden="true">Valuation</span>
                    {formatPounds(transfer.marketValue)}
                  </td>

                  <td role="cell"
                    className="whitespace-nowrap p-3 font-semibold text-negative"
>
                    <span className="table-card-label" aria-hidden="true">Value lost</span>
                    Worth {formatPounds(transfer.valueDifference)} less than paid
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
