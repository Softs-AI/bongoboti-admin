import { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
}

const ChartCard = ({
  title,
  subtitle,
  actions,
  children,
  bodyClassName = "p-4",
}: Props) => (
  <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
      <div>
        <p className="font-bold text-gray-800">{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-xs font-semibold text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions}
    </div>
    <div className={bodyClassName}>{children}</div>
  </div>
);

export default ChartCard;
