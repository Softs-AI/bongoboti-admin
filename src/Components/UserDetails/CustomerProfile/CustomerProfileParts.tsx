import { ReactNode } from "react";
import { imageUrl } from "./customerProfileUtils";

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="py-4 text-center text-sm text-gray-500">{children}</p>
);

export const PanelLink = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="text-xs font-medium text-brand-600 hover:underline"
  >
    {children}
  </button>
);

export const Thumb = ({
  src,
  alt = "",
  size = "size-10",
}: {
  src?: string;
  alt?: string;
  size?: string;
}) => (
  <span
    className={`${size} block shrink-0 overflow-hidden rounded-md border border-line bg-gray-50`}
  >
    {src ? (
      <img
        src={imageUrl(src)}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-contain"
      />
    ) : null}
  </span>
);

/** Horizontal bars: share of the largest value. */
export const BarList = ({
  rows,
  format,
}: {
  rows: {
    key: string;
    label: ReactNode;
    value: number;
    sub?: ReactNode;
    color?: string;
  }[];
  format: (value: number) => ReactNode;
}) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="m-0 list-none p-0 flex flex-col gap-3">
      {rows.map((row) => (
        <li key={row.key} className="m-0">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-gray-700">{row.label}</span>
            <span className="shrink-0 tabular-nums">
              {row.sub ? (
                <span className="mr-2 text-xs text-gray-500">{row.sub}</span>
              ) : null}
              <span className="font-medium text-gray-900">
                {format(row.value)}
              </span>
            </span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${row.color ?? "bg-brand-600"}`}
              style={{ width: `${Math.max(3, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};
