import { buttonClass, Panel } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAdminOrdersListApi } from "@/services/adminOrdersServices";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import RecentOrdersTable from "./RecentOrdersTable";

const RECENT_ORDERS_LIMIT = 10;

/** The newest orders store-wide, whatever day the page is showing. */
const RecentOrdersPanel = () => {
  const { api, getKey } = getAdminOrdersListApi({
    phoneNumber: "",
    orderId: "",
    name: "",
    size: RECENT_ORDERS_LIMIT,
    page: 1,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <Panel
      title="Recent orders"
      description={`Last ${RECENT_ORDERS_LIMIT}, newest first, from every channel`}
      actions={
        <Link
          to={ROUTES.ORDERS.HOME}
          className={buttonClass("secondary", "sm")}
        >
          View all orders
        </Link>
      }
      flush
      className="overflow-hidden"
    >
      <RecentOrdersTable
        orders={data?.results ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
      />
    </Panel>
  );
};

export default RecentOrdersPanel;
