import Image, { getImageProps } from "next/image";
import { Suspense } from "react";
import TransferHistory from "@/features/players/components/TransferHistory";
import BestValueTransfers from "@/features/transfers/components/BestValueTransfers";
import MostEfficientClubSpending from "@/features/transfers/components/MostEfficientClubSpending";
import MostExpensiveTransfers from "@/features/transfers/components/MostExpensiveTransfers";
import TopClubSpenders from "@/features/transfers/components/TopClubSpenders";
import WorstValueTransfers from "@/features/transfers/components/WorstValueTransfers";
import { getHomePageData } from "@/features/dashboard/api/get-home-page-data";
import { TRANSFER_SEASON } from "@/config/seasons";
import SectionNav from "@/components/navigation/SectionNav";

const heroImageProps = {
  alt: "",
  fill: true,
  loading: "eager",
  fetchPriority: "high",
  className: "object-cover object-bottom",
} as const;

const { props: landscapeHero } = getImageProps({
  ...heroImageProps,
  src: "/hero.jpg",
  sizes: "(max-width: 639px) 920px, (max-width: 1023px) 1060px, (max-width: 1152px) 1152px, 100vw",
});

const { props: portraitHero } = getImageProps({
  ...heroImageProps,
  src: "/hero-mobile.jpg",
  // The 38rem-tall hero uses the full width of the 4:5 crop before clipping.
  sizes: "30.4rem",
});

export default function HomeDashboard() {
  return (
    <main id="main-content" tabIndex={-1} className="page-stack">
      <section
        id="overview"
        className="section-anchor relative overflow-hidden bg-slate-950 text-white"
      >
        <picture>
          <source
            media="(max-width: 479px)"
            srcSet={portraitHero.srcSet}
            sizes={portraitHero.sizes}
          />
          <img {...landscapeHero} alt={landscapeHero.alt} />
        </picture>
        <div className="absolute inset-0 bg-slate-950/60" aria-hidden="true" />
        <div className="relative mx-auto flex min-h-[38rem] max-w-5xl flex-col items-center justify-start px-4 pt-50 pb-56 text-center sm:min-h-[44rem] sm:px-6 sm:pt-60 sm:pb-64 lg:min-h-[48rem] lg:pt-64">
          <div className="mb-5 flex items-center justify-center gap-0 sm:mb-6">
            <Image
              src="/images/logo3.png"
              alt=""
              width={56}
              height={56}
              sizes="(min-width: 768px) 56px, (min-width: 640px) 48px, 36px"
              loading="eager"
              className="size-9 shrink-0 object-contain sm:size-12 md:size-14"
            />
            <h1 className="font-[family-name:var(--font-ibm-plex-mono)] text-3xl font-thin tracking-tight text-shadow-lg sm:text-4xl md:text-5xl">
              TransferDashboard
            </h1>
          </div>
          <div
            className="mb-5 h-px w-12 bg-white/80 sm:mb-6 sm:w-16"
            aria-hidden="true"
          />
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-100 text-shadow-md sm:text-lg">
            Explore football transfer activity, squad valuations, net spend
            insights and league analytics for the top 5 leagues in Europe.
          </p>
        </div>
      </section>

      <div className="home-content app-page page-stack">
        <SectionNav
          items={[
            { id: "overview", label: "Overview" },
            { id: "latest-transfers", label: "Latest transfers" },
            { id: "club-spending", label: "Club spending" },
            { id: "transfer-value", label: "Transfer value" },
            { id: "record-fees", label: "Record fees" },
          ]}
        />
        <Suspense fallback={<p role="status">Loading transfer analytics</p>}>
          <HomeTransferAnalytics />
        </Suspense>
      </div>
    </main>
  );
}

async function HomeTransferAnalytics() {
  const data = await getHomePageData();

  return (
    <>
      <div id="latest-transfers" className="section-anchor defer-offscreen">
        <TransferHistory
          transfers={data.latestTransfers}
          title="Latest transfers"
          showPlayer
          prefetch={false}
        />
      </div>
      <div
        id="club-spending"
        className="section-anchor defer-offscreen mb-8 grid gap-8 sm:mb-12 lg:grid-cols-2"
      >
        <TopClubSpenders clubs={data.topSpenders} season={TRANSFER_SEASON} />
        <MostEfficientClubSpending
          clubs={data.mostEfficientClubs}
          seasons={data.efficiencySeasons}
        />
      </div>
      <div
        id="transfer-value"
        className="section-anchor defer-offscreen page-stack"
      >
        <BestValueTransfers
          transfers={data.bestValueTransfers}
          season={TRANSFER_SEASON}
        />
        <WorstValueTransfers
          transfers={data.worstValueTransfers}
          season={TRANSFER_SEASON}
        />
      </div>
      <div id="record-fees" className="section-anchor defer-offscreen">
        <MostExpensiveTransfers
          transfers={data.expensiveTransfers}
          season={TRANSFER_SEASON}
        />
      </div>
    </>
  );
}
