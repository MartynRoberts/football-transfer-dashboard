import { useId } from "react";
import Link from "next/link";
import ClubName, { type ClubNameData } from "@/components/clubs/ClubName";
import TransferValueRating from "@/components/transfers/TransferValueRating";
import { formatPounds } from "@/lib/currency";

interface ClubTransfer {
  id: string;
  fee: number | null;
  transferType: string | null;
  marketValue: number | null;
  player: {
    name: string;
    slug: string;
  };
  fromClub: ClubNameData | null;
  toClub: ClubNameData | null;
}

function TransferFee({
  fee,
  transferType,
}: {
  fee: number | null;
  transferType: string | null;
}) {
  if (fee === null) {
    return transferType
      ? `${transferType.charAt(0).toUpperCase()}${transferType.slice(1)}`
      : "Undisclosed";
  }
  if (fee === 0) return "Free";
  return formatPounds(fee);
}

function MarketValue({ marketValue }: { marketValue: number | null }) {
  return marketValue === null ? "-" : formatPounds(marketValue);
}

export default function ClubTransferTable({
  direction,
  transfers,
}: {
  direction: "incoming" | "outgoing";
  transfers: ClubTransfer[];
}) {
  const headingId = useId();

  const incoming = direction === "incoming";
  const title = incoming ? "Incoming Transfers" : "Outgoing Transfers";

  return (
    <section>
      <h2 className="section-title" id={headingId}>{title}</h2>

      {transfers.length === 0 ? (
        <p className="text-secondary">No {direction} transfers.</p>
      ) : (
        <div className="mobile-card-table overflow-x-auto">
          <table className="w-full table-fixed border sm:min-w-[920px]" role="table" aria-labelledby={headingId}>
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[16%]" />
              <col className="w-[16%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead role="rowgroup">
              <tr role="row" className="border-b bg-surface-muted">
                <th role="columnheader" scope="col" className="px-4 py-3 text-left">Player</th>
                <th role="columnheader" scope="col" className="px-4 py-3 text-left">From</th>
                <th role="columnheader" scope="col" className="px-4 py-3 text-left">To</th>
                <th role="columnheader" scope="col" className="whitespace-nowrap px-5 py-3 text-left">Fee</th>
                <th role="columnheader" scope="col" className="whitespace-nowrap px-5 py-3 text-left">
                  Market Value
                </th>
                <th role="columnheader" scope="col" className="whitespace-nowrap px-5 py-3 text-left">
                  {incoming ? "Value rating" : "Sale rating"}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {transfers.map((transfer) => (
                  <tr role="row" key={transfer.id} className="border-b">
                    <td role="cell" className="min-w-0 px-4 py-3">
                      <span className="table-card-label" aria-hidden="true">Player</span>
                      <Link
                        href={`/players/${transfer.player.slug}`}
                        className="text-brand-link block truncate hover:underline"
                        title={transfer.player.name}
                      >
                        {transfer.player.name}
                      </Link>
                    </td>
                    <td role="cell"
                      className="px-4 py-3"
                      title={transfer.fromClub?.name ?? "Free Agent"}
>
                      <span className="table-card-label" aria-hidden="true">From</span>
                      {transfer.fromClub ? (
                        <ClubName club={transfer.fromClub} />
                      ) : (
                        "Free Agent"
                      )}
                    </td>
                    <td role="cell"
                      className="px-4 py-3"
                      title={transfer.toClub?.name ?? "Free Agent"}
>
                      <span className="table-card-label" aria-hidden="true">To</span>
                      {transfer.toClub ? (
                        <ClubName club={transfer.toClub} />
                      ) : (
                        "Free Agent"
                      )}
                    </td>
                    <td role="cell"
                      className="whitespace-nowrap px-5 py-3 tabular-nums"
>
                      <span className="table-card-label" aria-hidden="true">Fee</span>
                      <TransferFee
                        fee={transfer.fee}
                        transferType={transfer.transferType}
                      />
                    </td>
                    <td role="cell"
                      className="whitespace-nowrap px-5 py-3 tabular-nums"
>
                      <span className="table-card-label" aria-hidden="true">Market value</span>
                      <MarketValue marketValue={transfer.marketValue} />
                    </td>
                    <td role="cell" data-label="Rating" className="px-5 py-3">
                      <span className="table-card-label" aria-hidden="true">Rating</span>
                      <div className="min-w-[150px]">
                        <TransferValueRating
                          fee={transfer.fee}
                          marketValue={transfer.marketValue}
                          transferType={transfer.transferType}
                          perspective={incoming ? "buyer" : "seller"}
                        />
                      </div>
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
