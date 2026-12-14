import { ReactNode } from "react";
import { BiTrendingDown, BiTrendingUp } from "react-icons/bi";
import { FaEquals } from "react-icons/fa6";

export type StatTone = "blue" | "green" | "amber" | "red" | "violet" | "slate";

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: StatTone;
  /** Percentage change against a comparison period, when one exists. */
  delta?: number;
  deltaLabel?: string;
}

const TONES: Record<StatTone, string> = {
  blue: "bg-blue-50 text-blue-600 border-blue-100",
  green: "bg-green-50 text-green-600 border-green-100",
  amber: "bg-amber-50 text-amber-600 border-amber-100",
  red: "bg-red-50 text-red-600 border-red-100",
  violet: "bg-violet-50 text-violet-600 border-violet-100",
  slate: "bg-slate-100 text-slate-600 border-slate-200",
};

const StatCard = ({
  label,
  value,
  hint,
  icon,
  tone = "blue",
  delta,
  deltaLabel,
}: Props) => {
  const hasDelta = typeof delta === "number" && Number.isFinite(delta);
  const DeltaIcon =
    !hasDelta || delta === 0
      ? FaEquals
      : delta > 0
        ? BiTrendingUp
        : BiTrendingDown;

  const deltaTone =
    !hasDelta || delta === 0
      ? "bg-gray-100 text-gray-600"
      : delta > 0
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-600";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-gray-500">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-bold text-gray-800">
            {value}
          </p>
          {hint && (
            <p className="mt-1 truncate text-xs font-semibold text-gray-400">
              {hint}
            </p>
          )}
        </div>
        {icon && (
          <span className={`shrink-0 rounded-xl border p-2.5 ${TONES[tone]}`}>
            {icon}
          </span>
        )}
      </div>

      {hasDelta && (
        <div className="mt-3 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${deltaTone}`}
          >
            <DeltaIcon size={12} />
            {delta > 0 ? "+" : ""}
            {delta}%
          </span>
          {deltaLabel && (
            <span className="truncate text-xs font-semibold text-gray-400">
              {deltaLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
