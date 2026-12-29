"use client";

import { useCurrentDate } from "@/lib/use-current-date";

export function CurrentAverageAge({
  age,
  measuredAt,
}: {
  age: number;
  measuredAt: number;
}) {
  const today = useCurrentDate(measuredAt);
  // Every player ages at the same rate, so the existing ranking stays valid.
  const elapsedYears = (today.getTime() - measuredAt) / (365.2425 * 86400000);
  return <>{(age + elapsedYears).toFixed(1)} years</>;
}
