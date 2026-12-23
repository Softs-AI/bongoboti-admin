import { ReactNode } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";

/** Title row at the top of every page. Sits on the canvas, not in a card. */
export const PageHeader = ({
  title,
  count,
  description,
  back,
  actions,
}: {
  title: ReactNode;
  /** Total shown beside the title, e.g. 128. */
  count?: number | string;
  description?: ReactNode;
  back?: { to: string; label: string };
  actions?: ReactNode;
}) => (
  <header className="mb-4 flex shrink-0 flex-wrap items-start justify-between gap-x-6 gap-y-3">
    <div className="min-w-0">
      {back ? (
        <Link
          to={back.to}
          className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"
        >
          <FiArrowLeft aria-hidden /> {back.label}
        </Link>
      ) : null}
      <h1 className="flex items-baseline gap-2 text-xl leading-7 font-semibold tracking-tight text-gray-900">
        <span className="min-w-0 break-words">{title}</span>
        {count !== undefined ? (
          <span className="text-sm font-normal tracking-normal text-gray-500 tabular-nums">
            {count}
          </span>
        ) : null}
      </h1>
      {description ? (
        <p className="mt-0.5 max-w-2xl text-sm text-gray-500">{description}</p>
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
  title,
  description,
  actions,
  flush = false,
  className = "",
  children,
}: {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Drops the body padding, for tables and lists. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <section
    id={id}
    className={`min-w-0 scroll-mt-20 rounded-lg border border-line bg-surface ${className}`}
  >
    {title || actions ? (
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs text-gray-500">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </header>
    ) : null}
    <div className={flush ? "" : "p-4"}>{children}</div>
  </section>
);

/** One wrapping row for search, filters and list-level actions. */
export const Toolbar = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div className={`mb-3 flex shrink-0 flex-wrap items-center gap-2 ${className}`}>
    {children}
  </div>
);
