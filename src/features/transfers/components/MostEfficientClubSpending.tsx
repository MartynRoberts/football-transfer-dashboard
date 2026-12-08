import Link from "next/link";
import ClubName from "@/features/clubs/components/ClubName";
import { formatPounds } from "@/utils/currency";

interface EfficientClub {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  leagueName: string | null;

  netSpend: number;
  efficiencyScore: number;
  purchaseValue: number;
  saleValue: number;
  ratedDeals: number;
}

function BuyingValueComparison({ value }: { value: number }) {
  if (value === 0) {
    return <strong className="text-secondary">Worth the same as paid</strong>;
  }

  const isGood = value > 0;

  return (
    <strong className={isGood ? "text-positive" : "text-negative"}>
      Worth {formatPounds(Math.abs(value))} {isGood ? "more" : "less"} than paid
    </strong>
  );
}

function SellingValueComparison({ value }: { value: number }) {
  if (value === 0) {
    return (
      <strong className="text-secondary">Worth the same as received</strong>
    );
  }

  const isGood = value > 0;

  return (
    <strong className={isGood ? "text-positive" : "text-negative"}>
      Worth {formatPounds(Math.abs(value))} {isGood ? "less" : "more"} than
      received
    </strong>
  );
}

export default function MostEfficientClubSpending({
  clubs,
  seasons,
}: {
  clubs: EfficientClub[];
  seasons: string[];
}) {
  const maximumScore = Math.max(
    ...clubs.map((club) => Math.max(club.efficiencyScore, 0)),
    1,
  );

  return (
    <section>
      <div className="mb-4">
        <h2 className="section-title mb-0">Most efficient club spending</h2>

        <p className="mt-1 text-sm text-secondary">
          {seasons.join(", ")} — transfer fees compared with valuations.
        </p>
      </div>

      {clubs.length === 0 ? (
        <p className="text-sm text-secondary">
          No comparable transfer data available.
        </p>
      ) : (
        <div className="analytics-frame">
          {clubs.map((club, index) => {
            const barWidth =
              club.efficiencyScore > 0
                ? Math.max((club.efficiencyScore / maximumScore) * 100, 2)
                : 0;

            return (
              <div
                key={club.id}
                className="border-b border-divider p-3 last:border-b-0 sm:p-4"
              >
                <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-2 sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:gap-3">
                  <span className="text-sm font-bold text-secondary">
                    {index + 1}
                  </span>

                  <div className="min-w-0">
                    <Link
                      href={`/clubs/${club.slug}`}
                      className="text-brand-link font-semibold hover:underline"
                    >
                      <ClubName club={club} size={24} />
                    </Link>

                    <p className="text-xs text-secondary">
                      {club.leagueName ?? "Unknown league"}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-bold">
                      {club.efficiencyScore > 0 ? "+" : ""}
                      {formatPounds(club.efficiencyScore)}
                    </div>

                    <div className="text-xs text-secondary">efficiency</div>
                  </div>
                </div>

                <div className="ml-8 mt-3 h-2 overflow-hidden rounded-full bg-surface-muted sm:ml-11">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{
                      width: `${barWidth}%`,
                    }}
                  />
                </div>

                <div className="ml-8 mt-3 grid grid-cols-1 gap-2 text-xs text-secondary sm:ml-11 sm:grid-cols-2 sm:gap-3">
                  <span>
                    Buying: <BuyingValueComparison value={club.purchaseValue} />
                  </span>

                  <span>
                    Selling: <SellingValueComparison value={club.saleValue} />
                  </span>

                  {/*
                  <span>
                    Rated deals:{" "}
                    <strong className="text-secondary-strong">
                      {club.ratedDeals}
                    </strong>
                  </span>
                  */}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
