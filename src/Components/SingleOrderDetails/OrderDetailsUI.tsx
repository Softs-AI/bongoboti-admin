import { ReactNode } from "react";
import StatusViewer from "../ReusableComponents/StatusViewer";

/** Label and value on one line; long values wrap under themselves. */
export const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className="min-w-0 text-right break-words text-gray-900">
      {value === undefined || value === null || value === "" ? (
        <span className="text-gray-500">Not given</span>
      ) : (
        value
      )}
    </dd>
  </div>
);

export const MoneyRow = ({
  label,
  value,
  sign,
  strong,
  action,
}: {
  label: string;
  value: string;
  sign?: "+" | "-";
  strong?: boolean;
  /** Small control shown beside the label, e.g. an edit button. */
  action?: ReactNode;
}) => (
  <div
    className={`flex min-h-8 items-center justify-between gap-4 text-sm ${
      strong ? "font-semibold text-gray-900" : "text-gray-700"
    }`}
  >
    <dt className="flex min-w-0 items-center gap-1">
      {label}
      {action}
    </dt>
    <dd className="whitespace-nowrap text-gray-900 tabular-nums">
      {sign === "-" ? "−" : ""}
      {value}
    </dd>
  </div>
);

export const StatusBadge = ({ status }: { status?: string }) => (
  <StatusViewer status={status || "Unknown"} />
);

export const FieldLabel = ({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: ReactNode;
}) => (
  <label
    htmlFor={htmlFor}
    className="mb-1.5 block text-xs font-medium text-gray-700"
  >
    {children}
  </label>
);

export const inputClass =
  "h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15";

export const selectClass = `${inputClass} cursor-pointer appearance-none pr-8`;
