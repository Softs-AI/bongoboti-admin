import { ReactNode } from "react";
import { Panel } from "../Page";

/** Group of fields on its own white card, in pages and in dialogs. */
export const FormSection = ({
  id,
  icon,
  title,
  description,
  aside,
  className = "",
  children,
}: {
  /** Target for a section nav. */
  id?: string;
  icon?: ReactNode;
  /** Leave out when the dialog has one group: its own title says it. */
  title?: ReactNode;
  description?: ReactNode;
  /** Right of the title: a button, a switch or a status. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <Panel
    id={id}
    icon={icon}
    title={title}
    description={description}
    actions={aside}
    className={className}
  >
    <div className={`flex flex-col gap-5 ${
        !title ? "" : description || icon ? "py-1" : "-mt-1.5 pb-1"
      }`}>
      {children}
    </div>
  </Panel>
);

/** Tinted strip that closes a titled `FormSection`, edge to edge. */
export const FormBand = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`relative -mx-5 -mb-5 overflow-hidden rounded-b-lg border-t border-line ${className}`}
  >
    {children}
  </div>
);

/** Fields on the left, pictures or files in a narrow column beside them. */
export const FormColumns = ({
  aside,
  children,
}: {
  aside: ReactNode;
  children: ReactNode;
}) => (
  <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
    <div className="flex min-w-0 flex-col gap-5">{children}</div>
    <div className="flex min-w-0 flex-col gap-5">{aside}</div>
  </div>
);

const COLUMNS = {
  1: "",
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-2 @xl:grid-cols-3",
};

/**
 * Fields side by side, as many as its own width allows. Give a wide one
 * `className="sm:col-span-full"`.
 */
export const FormGrid = ({
  cols = 2,
  className = "",
  children,
}: {
  cols?: 1 | 2 | 3;
  className?: string;
  children: ReactNode;
}) => (
  <div className={`@container min-w-0 ${className}`}>
    <div
      className={`grid grid-cols-1 items-start gap-x-4 gap-y-5 ${COLUMNS[cols]}`}
    >
      {children}
    </div>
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
    className={`sticky -bottom-4 z-20 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-canvas py-3 pb-[max(0.75rem,var(--safe-bottom,env(safe-area-inset-bottom)))] max-sm:-mx-4 max-sm:bg-surface max-sm:px-4 lg:-bottom-6 ${className}`}
  >
    {status ? (
      <div role="status" className="min-w-0 text-ui text-gray-500">
        {status}
      </div>
    ) : null}
    <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-sm:grow max-sm:*:grow">
      {children}
    </div>
  </footer>
);
