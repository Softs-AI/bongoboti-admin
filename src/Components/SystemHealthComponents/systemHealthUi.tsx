import { ComponentState } from "@/Types/systemHealthTypes";
import { ReactNode } from "react";
import { STATE_TONES, getUsageState } from "./systemHealthHelpers";

export const Card = ({
  title,
  subtitle,
  icon,
  action,
  children,
  bodyClassName = "p-4",
  className = "",
}: {
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
}) => (
  <section
    className={`overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}
  >
    {title ? (
      <header className="flex items-start justify-between gap-2 px-4 pt-3.5">
        <div className="flex items-start gap-2.5">
          {icon ? (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#8a1538]/10 text-[#8a1538]">
              {icon}
            </span>
          ) : null}
          <div>
            <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] text-gray-500">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {action}
      </header>
    ) : null}
    <div className={bodyClassName}>{children}</div>
  </section>
);

export const StateBadge = ({
  state,
  label,
  pulse,
}: {
  state: ComponentState;
  label?: string;
  pulse?: boolean;
}) => {
  const tone = STATE_TONES[state] ?? STATE_TONES.unknown;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${tone.badge}`}
    >
      <span className="relative flex size-2">
        {pulse ? (
          <span
            className={`absolute inline-flex size-full animate-ping rounded-full opacity-75 ${tone.dot}`}
          />
        ) : null}
        <span className={`relative inline-flex size-2 rounded-full ${tone.dot}`} />
      </span>
      {label ?? tone.label}
    </span>
  );
};

/** Compact state line used inside the component cards. */
export const StateLine = ({
  state,
  detail,
}: {
  state: ComponentState;
  detail?: string;
}) => {
  const tone = STATE_TONES[state] ?? STATE_TONES.unknown;
  return (
    <p className="flex items-center gap-1.5 text-[11px]">
      <span className={`size-1.5 rounded-full ${tone.dot}`} />
      <span className={`font-medium ${tone.text}`}>{tone.label}</span>
      {detail ? <span className="text-gray-400">· {detail}</span> : null}
    </p>
  );
};

export const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="flex items-center justify-between gap-3 py-[3px] text-[11px]">
    <span className="text-gray-500">{label}</span>
    <span className="truncate text-right font-medium text-gray-800">
      {value === undefined || value === null || value === "" ? "—" : value}
    </span>
  </div>
);

export const MeterBar = ({
  label,
  percent,
  detail,
}: {
  label: string;
  percent: number;
  detail?: string;
}) => {
  const tone = STATE_TONES[getUsageState(percent)];
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium text-gray-500">{label}</span>
        <span className={`text-xs font-bold ${tone.text}`}>
          {percent.toFixed(0)}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
          style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
        />
      </div>
      {detail ? <p className="mt-1 text-[10px] text-gray-400">{detail}</p> : null}
    </div>
  );
};

/** Large KPI used in the live-traffic strip. */
export const MetricTile = ({
  label,
  value,
  unit,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "brand" | "emerald" | "amber" | "rose" | "sky";
}) => {
  const iconTone =
    tone === "brand"
      ? "bg-[#8a1538]/10 text-[#8a1538]"
      : tone === "emerald"
        ? "bg-emerald-50 text-emerald-600"
        : tone === "amber"
          ? "bg-amber-50 text-amber-600"
          : tone === "rose"
            ? "bg-rose-50 text-rose-600"
            : tone === "sky"
              ? "bg-sky-50 text-sky-600"
              : "bg-gray-100 text-gray-500";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2">
        {icon ? (
          <span
            className={`flex size-6 items-center justify-center rounded-md ${iconTone}`}
          >
            {icon}
          </span>
        ) : null}
        <span className="text-[10px] font-semibold tracking-wide text-gray-500 uppercase">
          {label}
        </span>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl leading-none font-bold text-gray-900">
          {value}
        </span>
        {unit ? (
          <span className="text-[11px] font-medium text-gray-400">{unit}</span>
        ) : null}
      </p>
      {hint ? <p className="mt-1 text-[10px] text-gray-400">{hint}</p> : null}
    </div>
  );
};

export const UnavailableCard = ({
  title,
  message,
  icon,
}: {
  title: string;
  message: string;
  icon?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
    <span className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
      {icon}
    </span>
    <p className="text-sm font-semibold text-gray-700">{title}</p>
    <p className="max-w-md text-xs text-gray-500">{message}</p>
  </div>
);
