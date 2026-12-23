import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

/** Path inside a page, e.g. folders. The header already shows the page's own path. */
export const Breadcrumbs = ({
  items,
  label = "Breadcrumb",
  className = "",
}: {
  items: BreadcrumbItem[];
  label?: string;
  className?: string;
}) => (
  <nav aria-label={label} className={`min-w-0 ${className}`}>
    <ol className="m-0 flex min-w-0 list-none flex-wrap items-center gap-1 text-ui">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li
            key={`${item.label}-${index}`}
            className="m-0 flex min-w-0 items-center gap-1"
          >
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="truncate rounded-sm text-gray-500 hover:text-gray-900"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={`truncate ${isLast ? "font-medium text-gray-900" : "text-gray-500"}`}
              >
                {item.label}
              </span>
            )}
            {!isLast ? (
              <FiChevronRight aria-hidden className="size-3.5 shrink-0 text-gray-400" />
            ) : null}
          </li>
        );
      })}
    </ol>
  </nav>
);
