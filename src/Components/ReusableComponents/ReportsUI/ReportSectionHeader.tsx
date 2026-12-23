import { ReactNode } from "react";

/** Names the period being reported, with the control that changes it. */
const ReportSectionHeader = ({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <div className="min-w-0">
      <h2 className="text-heading font-semibold text-gray-900">{title}</h2>
      {description ? (
        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
      ) : null}
    </div>
    {actions ? (
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    ) : null}
  </div>
);

export default ReportSectionHeader;
