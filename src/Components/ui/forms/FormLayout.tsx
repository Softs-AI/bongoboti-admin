import { ReactNode } from "react";

/**
 * Group of fields with its title. The title sits beside the fields when there is
 * room and above them in dialogs and on phones. Sections split by a hairline.
 */
export const FormSection = ({
  id,
  title,
  description,
  aside,
  className = "",
  children,
}: {
  /** Target for a section nav. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Under the title: a link, a switch or a status. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section
    id={id}
    className={`@container scroll-mt-5 border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0 ${className}`}
  >
    <div className="grid gap-x-10 gap-y-4 @3xl:grid-cols-[14rem_minmax(0,1fr)]">
      <header className="min-w-0">
        <h2 className="text-heading font-semibold text-gray-900">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-[70ch] text-xs text-gray-500">
            {description}
          </p>
        ) : null}
        {aside ? <div className="mt-3">{aside}</div> : null}
      </header>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </div>
  </section>
);

const COLUMNS = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
};

/** Fields side by side. Give a wide one `className="sm:col-span-full"`. */
export const FormGrid = ({
  cols = 2,
  className = "",
  children,
}: {
  cols?: 1 | 2 | 3;
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`grid grid-cols-1 items-start gap-x-4 gap-y-5 ${COLUMNS[cols]} ${className}`}
  >
    {children}
  </div>
);

/**
 * Actions that stay at the bottom of a form page, primary last. The negative
 * offset reaches over the padding of the shell, so no content shows below it.
 */
export const FormFooter = ({
  status,
  className = "",
  children,
}: {
  /** Left side, e.g. "Unsaved changes". */
  status?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <footer
    className={`sticky -bottom-4 z-20 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-canvas py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:-bottom-6 ${className}`}
  >
    {status ? (
      <div role="status" className="min-w-0 text-ui text-gray-500">
        {status}
      </div>
    ) : null}
    <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
      {children}
    </div>
  </footer>
);
