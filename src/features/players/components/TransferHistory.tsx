import { useId } from "react";
import Link from "next/link";
import ClubName, { type ClubNameData } from "@/features/clubs/components/ClubName";
import TransferValueRating from "@/features/transfers/components/TransferValueRating";
import {
  formatMarketValue,
  formatTransferFee,
} from "@/features/transfers/utils/formatters";

interface TransferHistoryItem {
  id: string;
  transferDate: Date | null;
  fee: number | null;
  marketValue: number | null;
  transferType: string | null;

  player?: {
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

interface TransferHistoryProps {
  transfers: TransferHistoryItem[];
  title?: string;
  showPlayer?: boolean;
  prefetch?: boolean;
  emptyMessage?: string;
}

export default function TransferHistory({
  transfers,
  title = "Transfer History",
  showPlayer = false,
  prefetch,
  emptyMessage = "No transfer history available.",
}: TransferHistoryProps) {
  const headingId = useId();

  return (
    <section>
      <h2 className="section-title" id={headingId}>{title}</h2>

      {transfers.length === 0 ? (
        <p className="text-secondary">{emptyMessage}</p>
      ) : (
        <div className="mobile-card-table overflow-x-auto">
          <table className="w-full border" role="table" aria-labelledby={headingId}>
            <thead role="rowgroup">
              <tr role="row" className="border-b bg-surface-muted">
                <th role="columnheader" scope="col" className="p-3 text-left">Date</th>

                {showPlayer && <th role="columnheader" scope="col" className="p-3 text-left">Player</th>}

                <th role="columnheader" scope="col" className="p-3 text-left">From</th>

                <th role="columnheader" scope="col" className="p-3 text-left">To</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Fee</th>

                <th role="columnheader" scope="col" className="p-3 text-left">Market Value</th>

                <th role="columnheader" scope="col" className="min-w-44 p-4 text-left">Value rating</th>
              </tr>
            </thead>

            <tbody role="rowgroup">
              {transfers.map((transfer) => (
                <tr role="row" key={transfer.id} className="border-b">
                  <td role="cell" className="whitespace-nowrap p-3">
                    <span className="table-card-label" aria-hidden="true">Date</span>
                    {transfer.transferDate?.toLocaleDateString("en-GB") ?? "-"}
                  </td>

                  {showPlayer && (
                    <td role="cell" className="p-3">
                      <span className="table-card-label" aria-hidden="true">Player</span>
                      {transfer.player ? (
                        <Link
                          href={`/players/${transfer.player.slug}`}
                          prefetch={prefetch}
                          className="text-brand-link font-medium hover:underline"
                        >
                          {transfer.player.name}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </td>
                  )}

                  <td role="cell" className="p-3">
                    <span className="table-card-label" aria-hidden="true">From</span>
                    {transfer.fromClub ? (
                      <Link
                        href={`/clubs/${transfer.fromClub.slug}`}
                        prefetch={prefetch}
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
                        prefetch={prefetch}
                        className="hover:underline"
                      >
                        <ClubName club={transfer.toClub} />
                      </Link>
                    ) : (
                      "Free Agent"
                    )}
                  </td>

                  <td role="cell" className="whitespace-nowrap p-3">
                    <span className="table-card-label" aria-hidden="true">Fee</span>
                    {formatTransferFee(transfer.fee, transfer.transferType)}
                  </td>

                  <td role="cell"
                    className="whitespace-nowrap p-3"
>
                    <span className="table-card-label" aria-hidden="true">Market value</span>
                    {formatMarketValue(transfer.marketValue)}
                  </td>

                  <td role="cell" data-label="Rating" className="min-w-44 p-4">
                    <span className="table-card-label" aria-hidden="true">Rating</span>
                    <TransferValueRating
                      fee={transfer.fee}
                      marketValue={transfer.marketValue}
                      transferType={transfer.transferType}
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
