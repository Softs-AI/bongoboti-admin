import { Panel, Skeleton } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getOverallCountApi } from "@/services/dashboardServices";
import { useQuery } from "@tanstack/react-query";
import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import { formatNumber } from "../ReusableComponents/ReportsUI/reportFormatters";

/** Open work across all dates, each line opening its filtered list. */
const NeedsAttention = () => {
  // Same query the layout keeps for its menu counts, so this adds no request.
  const { api, getKey } = getOverallCountApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
  const counts = data?.result;

  const rows = [
    {
      label: "Pending orders",
      count: counts?.pendingOrderCount,
      to: ROUTES.ORDERS.FILTER({ orderStatus: "Pending", page: 1 }),
    },
    {
      label: "Incomplete orders",
      count: counts?.incompleteOrderCount,
      to: ROUTES.ORDERS.INCOMPLETE({ page: 1 }),
    },
    {
      label: "Reviews to approve",
      count: counts?.pendingReviewsCount,
      to: ROUTES.PRODUCTS.REVIEWS({}),
    },
  ];

  return (
    <Panel title="Needs action" description={
        !data && !isLoading
          ? "Counts could not be loaded"
          : "Open right now, any date"
      } flush>
      <ul className="m-0 list-none divide-y divide-line p-0">
        {rows.map(({ label, count, to }) => (
          <li key={label} className="m-0">
            <Link
              to={to}
              className="group flex min-h-11 items-center gap-3 px-5 py-2.5 text-ui text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus-visible:-outline-offset-2"
            >
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {isLoading ? (
                <Skeleton className="h-5 w-8" />
              ) : (
                <span
                  className={`text-base tabular-nums ${
                    count ? "font-semibold text-gray-900" : "text-gray-500"
                  }`}
                >
                  {count === undefined ? "–" : formatNumber(count)}
                </span>
              )}
              <FiChevronRight
                aria-hidden
                className="size-4 text-gray-400 transition-colors group-hover:text-gray-900"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

export default NeedsAttention;
