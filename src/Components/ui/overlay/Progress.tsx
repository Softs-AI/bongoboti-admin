import { ReactNode } from "react";

const TONES = {
  brand: "bg-brand-600",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  danger: "bg-red-600",
  neutral: "bg-gray-400",
};

export const Progress = ({
  value,
  max = 100,
  label,
  valueLabel,
  tone = "brand",
  hideLabel = false,
  className = "",
}: {
  value: number;
  max?: number;
  label: string;
  /** Shown right of the label, e.g. "4.2 of 10 GB". */
  valueLabel?: ReactNode;
  tone?: keyof typeof TONES;
  hideLabel?: boolean;
  className?: string;
}) => {
  const share = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={className}>
      {!hideLabel ? (
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
          <span className="text-gray-500">{label}</span>
          <span className="font-medium text-gray-900 tabular-nums">
            {valueLabel ?? `${Math.round(share)}%`}
          </span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share)}
        className="h-1.5 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          style={{ width: `${share}%` }}
          className={`h-full rounded-full transition-[width] duration-200 ease-out ${TONES[tone]}`}
        />
      </div>
    </div>
  );
};
