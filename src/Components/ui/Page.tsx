import { formatNumber } from "./format";
import { Motif } from "./Motif";
import { PageIconContext } from "./pageIcon";
import { ReactNode, useContext } from "react";

/** The page's menu icon on a weave tile. */
export const PageIcon = ({ size = "md" }: { size?: "sm" | "md" }) => {
  const Icon = useContext(PageIconContext);
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-brand-600 text-white shadow-primary outline-3 outline-brand-100 ${
        size === "sm" ? "size-9 rounded-md" : "size-12 rounded-lg sm:size-14"
      }`}
    >
      <Motif size={28} className="text-white/18" />
      <Icon
        className={`relative ${size === "sm" ? "size-4.5" : "size-5.5 sm:size-6"}`}
      />
    </span>
  );
};

/** Heading band at the top of every page. The icon is the page's menu icon. */
export const PageHeader = ({
  title,
  count,
  status,
  description,
  actions,
  className = "",
}: {
  title: ReactNode;
  /** Total shown beside the title, e.g. 128. */
  count?: number | string;
  /** Badge beside the title, for one record's state. */
  status?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) => (
  <header
    className={`relative mb-5 flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-line bg-surface px-4 py-4 shadow-panel sm:min-h-22 sm:px-5 ${className}`}
  >
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-0 w-2/3 overflow-hidden rounded-r-lg mask-l-from-10% sm:w-1/2"
    >
      <Motif size={44} className="text-brand-600/12" />
    </div>
    <div className="relative flex min-w-0 items-center gap-3.5 sm:gap-4">
      <PageIcon />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h1 className="min-w-0 text-title font-semibold break-words text-gray-900">
            {title}
          </h1>
          {count !== undefined ? (
            <span className="rounded-sm bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 tabular-nums">
              {typeof count === "number" ? formatNumber(count) : count}
            </span>
          ) : null}
          {status}
        </div>
        {description ? (
          <div className="mt-0.5 max-w-[70ch] text-sm wrap-anywhere text-gray-500">
            {description}
          </div>
        ) : null}
      </div>
    </div>
    {actions ? (
      <div className="relative flex flex-wrap items-center gap-2 has-[>.w-full]:w-full sm:has-[>.w-full]:w-auto">
        {actions}
      </div>
    ) : null}
  </header>
);

/** Title for a block that sits on the canvas without a panel around it. */
export const SectionHeader = ({
  title,
  count,
  description,
  actions,
  className = "",
}: {
  title: ReactNode;
  count?: number | string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) => (
  <header
    className={`mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 ${className}`}
  >
    <div className="min-w-0">
      <h2 className="text-heading font-semibold text-gray-900">
        {title}
        {count !== undefined ? (
          <span className="ml-2 text-sm font-normal text-gray-500 tabular-nums">
            {typeof count === "number" ? formatNumber(count) : count}
          </span>
        ) : null}
      </h2>
      {description ? (
        <p className="mt-0.5 max-w-[70ch] text-xs text-gray-500">
          {description}
        </p>
      ) : null}
    </div>
    {actions ? (
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    ) : null}
  </header>
);

/** Bordered surface for a chart, form section or table. Never nest panels. */
export const Panel = ({
  id,
  icon,
  title,
  description,
  actions,
  footer,
  flush = false,
  fill = false,
  className = "",
  children,
}: {
  id?: string;
  /** Topic icon left of the title, on pages with many panels. */
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  /** Drops the body padding, for tables and lists. */
  flush?: boolean;
  /** Lets the content use the full height when a taller panel stands beside it. */
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) => {
  const hasHeader = Boolean(title || actions);
  return (
    <section
      id={id}
      className={`min-w-0 scroll-mt-5 rounded-lg border border-line bg-surface shadow-panel ${
        fill ? "flex flex-col" : ""
      } ${className}`}
    >
      {hasHeader ? (
        <header
          className={`flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 ${
            flush ? "border-b border-line py-3" : icon ? "pt-4" : "pt-3"
          }`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {icon ? (
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center self-start rounded-md bg-brand-50 text-brand-600 [&_svg]:size-4.5"
              >
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="text-heading font-semibold text-gray-900">
                {title}
              </h2>
              {description ? (
                <p className="mt-0.5 max-w-[70ch] text-xs text-gray-500">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </header>
      ) : null}
      <div
        className={`${flush ? "" : hasHeader ? "px-5 pt-3 pb-4" : "p-5"} ${
          fill ? "flex flex-1 flex-col *:flex-1" : ""
        }`}
      >
        {children}
      </div>
      {footer ? (
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3">
          {footer}
        </footer>
      ) : null}
    </section>
  );
};

/** One wrapping row for search, filters and list-level actions. */
export const Toolbar = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`mb-3 flex shrink-0 flex-wrap items-center gap-2 ${className}`}
  >
    {children}
  </div>
);
