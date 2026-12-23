import type { ReactNode } from "react";

export const SectionTitle = ({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) => (
  <header className="mb-1 flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      <h3 className="m-0 text-base font-semibold text-gray-900">{title}</h3>
      {description ? <p className="m-0 mt-0.5 max-w-[60ch] text-ui text-gray-500">{description}</p> : null}
    </div>
    {action}
  </header>
);

/** One setting: what it is on the left, its control on the right, a hairline below. */
export const SettingRow = ({
  label,
  description,
  stacked = false,
  children,
}: {
  label: ReactNode;
  description?: ReactNode;
  /** Puts the control under the text, for wide fields. */
  stacked?: boolean;
  children: ReactNode;
}) => (
  <div
    className={`border-b border-line py-4 last:border-b-0 ${
      stacked ? "" : "flex flex-wrap items-center justify-between gap-x-8 gap-y-2.5"
    }`}
  >
    <div className={`min-w-0 ${stacked ? "mb-2.5" : "flex-1 basis-56"}`}>
      <p className="m-0 text-sm font-medium text-gray-900">{label}</p>
      {description ? <p className="m-0 mt-0.5 text-xs text-gray-500">{description}</p> : null}
    </div>
    <div className={stacked ? "" : "min-w-0"}>{children}</div>
  </div>
);
