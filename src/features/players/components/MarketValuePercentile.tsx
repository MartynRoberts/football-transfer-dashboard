interface MarketValuePercentileProps {
  label: string;
  value: number;
  description?: string;
}

export default function MarketValuePercentile({
  label,
  value,
  description,
}: MarketValuePercentileProps) {
  const percentage = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <div>
          <div className="font-medium">{label}</div>

          {description && (
            <div className="text-sm text-secondary">{description}</div>
          )}
        </div>

        <span className="text-sm font-semibold tabular-nums">
          {percentage}%
        </span>
      </div>

      <div
        className="h-2.5 overflow-hidden rounded-full bg-track"
        aria-hidden="true"
      >
        <div
          className="bg-brand-link h-full rounded-full transition-[width]"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}
