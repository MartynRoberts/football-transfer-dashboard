"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { MarketValueTimeline } from "@/features/players/lib/market-value-timeline";

const MarketValuePlot = lazy(() => import("./MarketValuePlot"));

export default function DeferredMarketValuePlot({
  timeline,
}: {
  timeline: MarketValueTimeline;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showPlot, setShowPlot] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setShowPlot(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowPlot(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="h-72 w-full min-w-0 sm:h-80">
      {showPlot && (
        <Suspense fallback={null}>
          <MarketValuePlot {...timeline} />
        </Suspense>
      )}
    </div>
  );
}
