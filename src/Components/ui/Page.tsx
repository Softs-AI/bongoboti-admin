import { formatNumber } from "./format";
import { Motif } from "./Motif";
import { PageIconContext } from "./pageIcon";
import { ReactNode, useContext } from "react";

/** The page's menu icon on a weave tile. */
export const PageIcon = () => {
  const Icon = useContext(PageIconContext);
  return (
    <span
      aria-hidden
      className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-brand-600 text-white shadow-primary outline-3 outline-brand-100"
    >
      <Motif size={28} className="text-white/18" />
      <Icon className="relative size-4.5" />
    </span>
  );
};

/**
 * Heading at the top of every page. From `sm` a band with the page's menu icon, one line on a
 * wide screen; on a phone a plain title on the canvas, like an app screen.
 */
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
    className={`relative mb-3 flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:min-h-14 sm:gap-x-5 sm:rounded-lg sm:border sm:border-line sm:bg-surface sm:px-4 sm:py-1.5 sm:shadow-panel lg:flex-nowrap ${className}`}
  >
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden rounded-r-lg mask-l-from-10% sm:block"
    >
      <Motif size={44} className="text-brand-600/12" />
    </div>
    <div className="relative flex min-w-0 flex-1 basis-48 items-center gap-3.5 max-sm:contents">
      <span className="hidden sm:contents">
        <PageIcon />
      </span>
      <div className="min-w-0 flex-1 max-sm:contents 2xl:flex 2xl:items-center 2xl:gap-4">
        <div className="flex min-w-0 flex-wrap max-sm:min-h-(--control-md) max-sm:flex-1 items-center gap-x-2 gap-y-1 sm:gap-x-2.5 2xl:max-w-2/3 2xl:shrink-0">
          <h1 className="min-w-0 text-title font-semibold break-words text-gray-900">
            {title}
          </h1>
          {count !== undefined ? (
            <span className="rounded-sm bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600 tabular-nums max-sm:bg-brand-100 max-sm:px-1.5">
              {typeof count === "number" ? formatNumber(count) : count}
            </span>
          ) : null}
          {status}
        </div>
        {description ? (
          <div
            title={typeof description === "string" ? description : undefined}
            className="line-clamp-2 text-xs wrap-anywhere text-gray-500 max-sm:order-2 max-sm:-mt-1.5 max-sm:basis-full lg:line-clamp-1 2xl:min-w-0 2xl:flex-1 2xl:border-l 2xl:border-line 2xl:py-1 2xl:pl-4 2xl:text-ui"
          >
            {description}
          </div>
        ) : null}
      </div>
    </div>
    {actions ? (
      // On a phone one action sits beside the title; several share a row under it.
      <div className="relative flex flex-wrap items-center gap-2 max-sm:order-1 max-sm:not-has-[>:nth-child(2)]:*:px-3 max-sm:has-[>:nth-child(2)]:order-3 max-sm:has-[>:nth-child(2)]:w-full max-sm:has-[>:nth-child(2)]:*:grow max-sm:has-[>.w-full]:order-3 max-sm:has-[>.w-full]:w-full lg:shrink-0">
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
