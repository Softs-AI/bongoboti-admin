import {
  AdminListFooter,
  adminTableWrapClass,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/Components/ui";
import { orderStatusList } from "@/Components/utils/filterOptionData";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  getAdminOrderListSummaryApi,
  getAdminOrdersListApi,
} from "@/services/adminOrdersServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiInbox, FiPlus } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Modal from "../ReusableComponents/Modal/Modal";
import OrdersFilterBar from "./OrdersFilterBar";
import OrderSummaryStrip from "./OrderSummaryStrip";
import SingleOrderRow from "./SingleOrderRowComponents/SingleOrderRow";

const BusyNotice = ({ text }: { text: string }) => (
  <div
    role="status"
    className="flex items-center gap-3 rounded-2xl bg-surface p-6 text-sm text-gray-700 shadow-dialog"
  >
    <span
      aria-hidden
      className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
    />
    {text}
  </div>
);

const headCell =
  "sticky top-0 z-10 border-b border-line bg-gray-50 px-3 py-2 text-left text-xs font-medium whitespace-nowrap text-gray-500";

const OrdersList = () => {
  // const { userDetails }: ContextDataType = useContext(DataContext);
  const [selectedOrders, setSelectedOrders] =
    useState<AdminSingleOrderDetails[]>();
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const createdFrom = searchParams.get("createdFrom") || "";
  const customerSource = searchParams.get("customerSource") || "";
  const page = searchParams.get("page") || 1;
  const [recentClick, setRecentClick] = useState<string>();
  const [isSyncingWithPathao, setIsSyncingWithPathao] =
    useState<boolean>(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);

  const { api, getKey } = getAdminOrdersListApi({
    phoneNumber,
    name,
    orderStatus,
    orderId,
    createdFrom,
    customerSource,
    size: 20,
    page: Number(page),
  });

  const summaryQuery = getAdminOrderListSummaryApi({
    phoneNumber,
    name,
    orderId,
    createdFrom,
    customerSource,
  });
  const { data: summaryData } = useQuery(
    summaryQuery.getKey(),
    summaryQuery.api,
    { refetchOnWindowFocus: true, keepPreviousData: true }
  );
  const summary = summaryData?.result;

  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: type === "phoneNumber" ? value : phoneNumber,
        name: type === "name" ? value : name,
        orderId: type === "orderId" ? value : orderId,
        orderStatus: type === "orderStatus" ? value : orderStatus,
        createdFrom: type === "createdFrom" ? value : createdFrom,
        customerSource: type === "customerSource" ? value : customerSource,
        page: type === "page" ? Number(value) : 1,
      })
    );
  };


  /*   const handleSyncOrders = async () => {
    setIsSyncingWithPathao(true);
    const dataArray: any = [];
    orders?.results.map((order: AdminSingleOrderDetails) => {
      if (
        order.courierTracking &&
        (order.orderStatus === "Tracking Id Added" ||
          order.orderStatus === "Parcel Sent")
      ) {
        dataArray.push({
          orderId: order.orderId,
          trackingId: order.courierTracking,
        });
      }
    });

    if (dataArray?.length) {
      try {
        await axios.post<any>(`${BASE_URL_ADMIN}/pathao/sync-orders`, {
          access_token: Cookies.get("pathao_access_token"),
          orders: dataArray,
        });
        setIsSyncingWithPathao(false);
        refetch();
      } catch (error) {
        console.log(error);
        setIsSyncingWithPathao(false);
      }
    } else {
      setIsSyncingWithPathao(false);
    }
  }; */

  const handleSelectOrUnSelect = (order: AdminSingleOrderDetails) => {
    const isExist = selectedOrders?.some(
      (singleOrder: AdminSingleOrderDetails) =>
        singleOrder?.orderId === order?.orderId
    );
    if (isExist) {
      const others = selectedOrders?.filter(
        (single: AdminSingleOrderDetails) => single.orderId !== order?.orderId
      );
      setSelectedOrders(others);
    } else {
      if (selectedOrders?.length) {
        setSelectedOrders([...selectedOrders, order]);
      } else {
        setSelectedOrders([order]);
      }
    }
  };

  /* const handleSelectOrUnselectAll = () => {
    if (selectedOrders?.length === orders?.results.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders?.results);
    }
  }; */

  /*  const handleMultiplePdf = async () => {
    const blob = await pdf(
      <Document>
        {selectedOrders?.map((order: AdminSingleOrderDetails) => (
          <SinglePage
            orderDetails={order}
            userDetails={userDetails}
            key={order?.orderId}
          />
        ))}
      </Document>
    ).toBlob();

    // Create a URL for the blob and open it in a new window
    const url = URL.createObjectURL(blob);
    window.open(url);
  }; */

  const hasFilters = Boolean(
    phoneNumber ||
      name ||
      orderId ||
      orderStatus ||
      createdFrom ||
      customerSource,
  );

  return (
    // Fills the content area so only the table scrolls; below lg the page does.
    <div className="flex h-full min-h-0 flex-col max-lg:h-auto">
      <div className="shrink-0">
        <OrdersFilterBar
          values={{
            phoneNumber,
            name,
            orderId,
            orderStatus,
            createdFrom,
            customerSource,
          }}
          statusOptions={orderStatusList}
          createdFromOptions={summary?.createdFromOptions}
          customerSourceOptions={summary?.customerSourceOptions}
          totalCount={orders?.totalCount}
          onChange={(key, value) => handleFilter(value, key)}
          onClear={() => navigate(ROUTES.ORDERS.HOME)}
          headerActions={
            <Link
              to={ROUTES.ORDERS.ADD_NEW}
              className={buttonClass("primary")}
            >
              <FiPlus aria-hidden /> Add order
            </Link>
          }
        />

        <OrderSummaryStrip
          summary={summary}
          activeStatus={orderStatus}
          onSelect={(status) => handleFilter(status, "orderStatus")}
        />
      </div>

      <div className={`@container ${adminTableWrapClass}`}>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Orders could not be loaded."
            onRetry={() => refetch()}
          />
        ) : orders?.results?.length ? (
          <table className="relative block w-full border-separate border-spacing-0 @4xl:table @4xl:table-fixed">
            <thead className="hidden @4xl:table-header-group">
              <tr>
                <th className={`${headCell} w-[18%] pl-4`}>Order</th>
                <th className={`${headCell} w-[27%]`}>Customer</th>
                <th className={`${headCell} w-[8%]`}>Items</th>
                <th className={`${headCell} w-[11%] text-right`}>Total (৳)</th>
                <th className={`${headCell} w-[14%]`}>Courier and POS</th>
                <th className={`${headCell} w-[17%]`}>Status and source</th>
                <th className={headCell}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            {orders?.results?.map((order: AdminSingleOrderDetails, index) => (
              <tbody
                key={order._id}
                className="group/order block border-b border-line last:border-b-0 @4xl:table-row-group @4xl:[&:not(:last-child)>tr:last-child>td]:border-b @4xl:[&>tr:last-child>td]:border-line"
              >
                <SingleOrderRow
                  order={order}
                  index={index}
                  selectedOrders={selectedOrders}
                  handleSelectOrUnSelect={handleSelectOrUnSelect}
                  recentClick={recentClick}
                  setRecentClick={setRecentClick}
                  refetch={refetch}
                />
              </tbody>
            ))}
          </table>
        ) : (
          <EmptyState
            icon={<FiInbox />}
            title={hasFilters ? "No orders match these filters" : "No orders yet"}
            message={
              hasFilters
                ? "Remove a filter or search for something else."
                : "New orders from the storefront appear here."
            }
            action={
              hasFilters ? (
                <Button onClick={() => navigate(ROUTES.ORDERS.HOME)}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        )}
      </div>

      <AdminListFooter
        totalCount={orders?.totalCount ?? 0}
        page={Number(page)}
        pageSize={20}
        totalPages={Number(orders?.totalPage) || 1}
        onPageChange={(page: number) => handleFilter(page.toString(), "page")}
        emptyLabel="No orders"
      />

      <Modal
        showModal={isSyncingWithPathao}
        setShowModal={setIsSyncingWithPathao}
      >
        <BusyNotice text="Updating order statuses. Please wait." />
      </Modal>
      <Modal showModal={isPdfGenerating} setShowModal={setIsPdfGenerating}>
        <BusyNotice text="Preparing the PDF. Please wait." />
      </Modal>
    </div>
  );
};

export default OrdersList;
