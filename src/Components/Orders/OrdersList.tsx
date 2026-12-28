import { isBeingCalled } from "@/Components/ConfirmationCalls/callState";
import {
  Button,
  buttonClass,
  Column,
  DataTable,
  EmptyState,
  Motif,
  PageIcon,
} from "@/Components/ui";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { useMediaQuery } from "@/Layouts/useMediaQuery";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  getAdminOrderListSummaryApi,
  getAdminOrdersListApi,
} from "@/services/adminOrdersServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiCopy, FiFileText, FiInbox, FiPlus } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import OrdersFilterBar from "./OrdersFilterBar";
import OrderSummaryStrip from "./OrderSummaryStrip";
import {
  OrderAddressCell,
  OrderCourierCell,
  OrderCustomerCell,
  OrderIdCell,
  OrderItemsCell,
  OrderPhoneCell,
  OrderStatusCell,
  OrderTotalCell,
} from "./SingleOrderRowComponents/OrderCells";
import OrderDialogs, {
  OrderDialogKind,
} from "./SingleOrderRowComponents/OrderDialogs";
import OrderRowActions from "./SingleOrderRowComponents/OrderRowActions";
import OrderRowDetails from "./SingleOrderRowComponents/OrderRowDetails";
import { useOrderActions } from "./SingleOrderRowComponents/useOrderActions";

const PAGE_SIZE = 20;

const OrdersList = () => {
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();
  const isPhone = useMediaQuery("(max-width: 39.99rem)");
  // Beside the menu a tablet has no room for the columns either.
  const isCompact = useMediaQuery("(max-width: 63.99rem)");

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const createdFrom = searchParams.get("createdFrom") || "";
  const customerSource = searchParams.get("customerSource") || "";
  const page = Number(searchParams.get("page") || 1);

  // Whole orders, because a selection can span pages that are no longer loaded.
  const [selectedOrders, setSelectedOrders] = useState<
    AdminSingleOrderDetails[]
  >([]);
  const [openRows, setOpenRows] = useState<string[]>([]);
  const [recentClick, setRecentClick] = useState<string>();
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [dialog, setDialog] = useState<{
    kind: OrderDialogKind;
    order: AdminSingleOrderDetails;
  }>();

  const { api, getKey } = getAdminOrdersListApi({
    phoneNumber,
    name,
    orderStatus,
    orderId,
    createdFrom,
    customerSource,
    size: PAGE_SIZE,
    page,
  });
  const {
    data: orders,
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
    // New orders and calls show up by themselves, a running call's answer sooner.
    refetchInterval: (data) => (data?.results?.some(isBeingCalled) ? 5000 : 15_000),
  });
  const rows = orders?.results ?? [];

  const summaryQuery = getAdminOrderListSummaryApi({
    phoneNumber,
    name,
    orderId,
    createdFrom,
    customerSource,
  });
  const { data: summaryData, isError: isSummaryError } = useQuery(
    summaryQuery.getKey(),
    summaryQuery.api,
    { refetchOnWindowFocus: true, keepPreviousData: true },
  );
  const summary = summaryData?.result;

  const actions = useOrderActions(refetch);

  const handleFilter = (type: string, value: string) => {
    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: type === "phoneNumber" ? value : phoneNumber,
        name: type === "name" ? value : name,
        orderId: type === "orderId" ? value : orderId,
        orderStatus: type === "orderStatus" ? value : orderStatus,
        createdFrom: type === "createdFrom" ? value : createdFrom,
        customerSource: type === "customerSource" ? value : customerSource,
        page: type === "page" ? Number(value) : 1,
      }),
    );
  };

  const findCustomerOrders = (
    order: AdminSingleOrderDetails,
    status?: string,
  ) =>
    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: order.phoneNumber,
        name: "",
        orderId: "",
        orderStatus: status ?? "",
        page: 1,
      }),
    );

  const handleSelection = (ids: string[]) => {
    const known = new Map(
      [...selectedOrders, ...rows].map((order) => [order._id, order]),
    );
    setSelectedOrders(
      ids.flatMap((id) => {
        const order = known.get(id);
        return order ? [order] : [];
      }),
    );
  };

  const openSelectedInvoices = async () => {
    setIsPdfGenerating(true);
    try {
      await actions.openInvoices(selectedOrders);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const hasFilters = Boolean(
    phoneNumber ||
      name ||
      orderId ||
      orderStatus ||
      createdFrom ||
      customerSource,
  );

  const actionColumn: Column<AdminSingleOrderDetails> = {
    key: "actions",
    header: "",
    align: "right",
    sticky: "right",
    cell: (order) => (
      <OrderRowActions
        order={order}
        actions={actions}
        openDialog={(kind) => setDialog({ kind, order })}
        onOpen={() => setRecentClick(order.orderId)}
        onFindCustomerOrders={() => findCustomerOrders(order)}
      />
    ),
  };

  const wideColumns: Column<AdminSingleOrderDetails>[] = [
    {
      key: "order",
      header: "Order",
      sticky: "left",
      width: 124,
      cell: (order) => (
        <OrderIdCell
          order={order}
          onOpen={() => setRecentClick(order.orderId)}
        />
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (order) => <OrderCustomerCell order={order} />,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      cell: (order) => <OrderTotalCell order={order} />,
    },
    {
      key: "status",
      header: "Status",
      // Fits every status but the longest, which wraps, and the call button.
      width: 216,
      cell: (order) => <OrderStatusCell order={order} onCalled={() => void refetch()} />,
    },
    {
      key: "courier",
      header: "Courier and POS",
      cell: (order) => (
        <OrderCourierCell
          order={order}
          onOpen={() => setRecentClick(order.orderId)}
        />
      ),
    },
    {
      key: "items",
      header: "Items",
      cell: (order) => (
        <OrderItemsCell
          order={order}
          onView={() => setDialog({ kind: "items", order })}
        />
      ),
    },
    {
      key: "address",
      header: "Address and note",
      cell: (order) => <OrderAddressCell order={order} />,
    },
    actionColumn,
  ];
  const columns = isCompact
    ? [
        {
          key: "order",
          header: "Order",
          // Takes the row's width and truncates inside it.
          className: "w-full max-w-0",
          cell: (order: AdminSingleOrderDetails) => (
            <OrderPhoneCell
              order={order}
              onOpen={() => setRecentClick(order.orderId)}
              onCalled={() => void refetch()}
            />
          ),
        },
        actionColumn,
      ]
    : wideColumns;

  return (
    <div className="flex h-full min-h-0 flex-col max-sm:h-auto">
      {/* Title, statuses and the main action share one line, so the table gets the height. */}
      <header className="relative mb-3 flex shrink-0 flex-wrap items-center gap-x-5 max-sm:gap-y-1 sm:rounded-lg sm:border sm:border-line sm:bg-surface sm:px-4 sm:shadow-panel lg:flex-nowrap">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 sm:block overflow-hidden rounded-r-lg mask-l-from-10%"
        >
          <Motif size={44} className="text-brand-600/12" />
        </div>
        <div className="relative flex items-center gap-3.5 sm:h-14">
          <span className="hidden sm:contents">
            <PageIcon />
          </span>
          <h1 className="text-title font-semibold text-gray-900">Orders</h1>
        </div>
        <Link
          to={ROUTES.ORDERS.ADD_NEW}
          className={buttonClass("primary", "md", "relative ml-auto lg:order-last lg:ml-0")}
        >
          <FiPlus aria-hidden /> Add order
        </Link>
        <OrderSummaryStrip
          className="relative min-w-0 basis-full sm:max-lg:border-t sm:max-lg:border-line lg:flex-1 lg:basis-0 lg:before:h-6 lg:before:w-px lg:before:bg-line"
          summary={summary}
          isError={isSummaryError}
          activeStatus={orderStatus}
          onSelect={(status) => handleFilter("orderStatus", status)}
        />
      </header>
      <OrdersFilterBar
        values={{
          phoneNumber,
          name,
          orderId,
          orderStatus,
          createdFrom,
          customerSource,
        }}
        createdFromOptions={summary?.createdFromOptions ?? []}
        customerSourceOptions={summary?.customerSourceOptions ?? []}
        onChange={handleFilter}
        onClear={() => navigate(ROUTES.ORDERS.HOME)}
      />

      <DataTable
        label="Orders"
        fill
        rows={rows}
        rowKey={(order) => order._id}
        columns={columns}
        minWidth={isCompact ? undefined : 1060}
        loading={isLoading}
        error={isError ? "Orders could not be loaded." : undefined}
        onRetry={() => refetch()}
        rowClassName={(order) =>
          [
            recentClick === order.orderId ? "!bg-brand-50" : "",
            // An open row and its details read as one block.
            openRows.includes(order._id)
              ? "!bg-gray-50 [&>td]:border-b-transparent"
              : "",
          ].join(" ")
        }
        expanded={openRows}
        onExpandedChange={setOpenRows}
        // Selecting rows is desk work; on a phone the width goes to the order.
        selection={
          isPhone
            ? undefined
            : {
                selected: selectedOrders.map((order) => order._id),
                onChange: handleSelection,
              }
        }
        bulkActions={
          <>
            <Button
              size="sm"
              variant="ghost"
              icon={<FiFileText aria-hidden />}
              loading={isPdfGenerating}
              onClick={openSelectedInvoices}
            >
              Open invoices
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={<FiCopy aria-hidden />}
              onClick={() =>
                copyToClipboard(
                  selectedOrders.map((order) => order.phoneNumber).join("\n"),
                  "Phone Numbers",
                )
              }
            >
              Copy phone numbers
            </Button>
          </>
        }
        expandedRow={(order) => (
          <OrderRowDetails
            order={order}
            actions={actions}
            openDialog={(kind) => setDialog({ kind, order })}
            onFindCustomerOrders={(status) => findCustomerOrders(order, status)}
          />
        )}
        empty={
          <EmptyState
            icon={<FiInbox />}
            title={
              hasFilters ? "No orders match these filters" : "No orders yet"
            }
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
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: orders?.totalCount,
          totalPages: orders?.totalPage,
          onPageChange: (next) => handleFilter("page", String(next)),
        }}
      />

      <OrderDialogs
        kind={dialog?.kind}
        order={dialog?.order}
        onClose={() => setDialog(undefined)}
      />
    </div>
  );
};

export default OrdersList;
