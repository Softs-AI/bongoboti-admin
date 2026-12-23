import { useMediaQuery } from "@/Layouts/useMediaQuery";
import {
  Button,
  buttonClass,
  CellFigure,
  Column,
  DataTable,
  EmptyState,
  PageHeader,
  formatAmount,
} from "@/Components/ui";
import { orderStatusList } from "@/Components/utils/filterOptionData";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import {
  CouponOrderDetails,
  getAdminCouponOrdersListApi,
} from "@/services/couponServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import { FiCopy, FiTag } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import OrdersFilterBar from "./OrdersFilterBar";
import {
  OrderAddressCell,
  OrderBalance,
  OrderPhoneCell,
  OrderStatusCell,
  OrderCustomerCell,
  OrderIdCell,
  OrderItemsCell,
} from "./SingleOrderRowComponents/OrderCells";
import {
  formatListDate,
  getOrderProfit,
} from "./SingleOrderRowComponents/orderRowHelpers";
import ViewOrderItemsModal from "./ViewOrderItemsModal";

const PAGE_SIZE = 20;

const includesText = (value: unknown, search: string) =>
  String(value ?? "")
    .toLowerCase()
    .includes(search.trim().toLowerCase());

const CouponOrdersList = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();
  const isCompact = useMediaQuery("(max-width: 63.99rem)");

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const name = searchParams.get("name") || "";
  const orderStatus = searchParams.get("orderStatus") || "";
  const orderId = searchParams.get("orderId") || "";
  const [recentClick, setRecentClick] = useState<string>();
  const [selected, setSelected] = useState<string[]>([]);
  const [viewedOrder, setViewedOrder] = useState<AdminSingleOrderDetails>();

  const { api: couponOrdersApi, getKey: couponOrdersKey } =
    getAdminCouponOrdersListApi({
      couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
    });
  const { data, isLoading, isError, refetch } = useQuery(
    couponOrdersKey(),
    couponOrdersApi,
    { refetchOnWindowFocus: true },
  );

  // The API returns every coupon order at once, so filters and pages apply here.
  const filteredOrders: CouponOrderDetails[] = (data?.results ?? []).filter(
    ({ orderDetails }: CouponOrderDetails) =>
      orderDetails &&
      includesText(orderDetails.phoneNumber, phoneNumber) &&
      includesText(orderDetails.name, name) &&
      includesText(orderDetails.orderId, orderId) &&
      (!orderStatus || orderDetails.orderStatus === orderStatus),
  );
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Number(searchParams.get("page")) || 1),
    totalPages,
  );
  const firstIndex = (page - 1) * PAGE_SIZE;
  const visibleOrders = filteredOrders.slice(
    firstIndex,
    firstIndex + PAGE_SIZE,
  );
  const hasFilters = Boolean(phoneNumber || name || orderId || orderStatus);

  const handleFilter = (type: string, value: string) => {
    navigate(
      ROUTES.COUPON_ORDERS_FILTER({
        phoneNumber: type === "phoneNumber" ? value : phoneNumber,
        name: type === "name" ? value : name,
        orderId: type === "orderId" ? value : orderId,
        orderStatus: type === "orderStatus" ? value : orderStatus,
        page: type === "page" ? Number(value) : 1,
      }),
    );
  };

  const canSeeCoupon = userDetails?.role !== "biller";
  const canSeeCost = canSeeCoupon && userDetails?.role !== "collaborator";

  const orderColumns: Column<CouponOrderDetails>[] = [
    {
      key: "order",
      header: "Order",
      sticky: "left",
      width: 132,
      cell: ({ orderDetails }) => (
        <OrderIdCell
          order={orderDetails}
          onOpen={() => setRecentClick(orderDetails.orderId)}
        />
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: ({ orderDetails }) => <OrderCustomerCell order={orderDetails} />,
    },
    {
      key: "total",
      header: "Total (৳)",
      align: "right",
      cell: ({ orderDetails }) => (
        <CellFigure
          strong
          value={formatAmount(orderDetails.totalAmount, 2)}
          meta={
            <span
              title={`Delivery ${formatAmount(orderDetails.deliveryCharge, 2)}, paid ${formatAmount(orderDetails.paidAmount, 2)}`}
            >
              <OrderBalance order={orderDetails} />, delivery{" "}
              {formatAmount(orderDetails.deliveryCharge, 2)}
            </span>
          }
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      width: 160,
      cell: ({ orderDetails }) => (
        <div title={`Updated ${formatListDate(orderDetails.updatedAt)}`}>
          <OrderStatusCell order={orderDetails} />
        </div>
      ),
    },
  ];

  // On narrow screens these four share one cell; the rest scrolls beside it.
  const compactColumn: Column<CouponOrderDetails> = {
    key: "order",
    header: "Order",
    width: "min(74vw, 22rem)",
    className: "max-w-0",
    cell: ({ orderDetails }) => (
      <OrderPhoneCell
        order={orderDetails}
        onOpen={() => setRecentClick(orderDetails.orderId)}
      />
    ),
  };

  const columns: Column<CouponOrderDetails>[] = [
    ...(isCompact ? [compactColumn] : orderColumns),
    ...(canSeeCoupon
      ? [
          {
            key: "coupon",
            header: "Coupon",
            cell: (row: CouponOrderDetails) => (
              <div className="max-w-44 min-w-0">
                <p className="truncate font-medium text-gray-900">
                  {row.couponDetails?.couponCode}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {[row.couponCreatorDetails?.name, row.paymentStatus]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            ),
          },
          {
            key: "affiliate",
            header: "Affiliate profit (৳)",
            align: "right" as const,
            cell: (row: CouponOrderDetails) => (
              <CellFigure
                value={formatAmount(
                  Number(row.generatedProfitOnAffiliate) - Number(row.discount),
                  2,
                )}
                meta={`Discount ${formatAmount(row.orderDetails.couponDiscount ?? 0, 2)}`}
              />
            ),
          },
        ]
      : []),
    ...(canSeeCost
      ? [
          {
            key: "profit",
            header: "Profit (৳)",
            align: "right" as const,
            cell: ({ orderDetails }: CouponOrderDetails) => {
              const { profit, tradePrice } = getOrderProfit(orderDetails);
              return (
                <CellFigure
                  value={
                    <span
                      className={
                        profit >= 0 ? "text-emerald-700" : "text-red-700"
                      }
                    >
                      {formatAmount(profit, 2)}
                    </span>
                  }
                  meta={
                    <span
                      title={`Trade price ${tradePrice}, courier cost ${orderDetails.deliveryCost?.toFixed(2)}, admin discount ${orderDetails.adminDiscount ?? 0}`}
                    >
                      TP {formatAmount(tradePrice, 2)}, courier{" "}
                      {formatAmount(orderDetails.deliveryCost ?? 0, 2)}
                    </span>
                  }
                />
              );
            },
          },
          {
            key: "adminDiscount",
            header: "Admin discount (৳)",
            align: "right" as const,
            cell: ({ orderDetails }: CouponOrderDetails) =>
              formatAmount(orderDetails.adminDiscount ?? 0, 2),
          },
        ]
      : []),
    {
      key: "items",
      header: "Items",
      cell: ({ orderDetails }) => (
        <OrderItemsCell
          order={orderDetails}
          onView={() => setViewedOrder(orderDetails)}
        />
      ),
    },
    {
      key: "address",
      header: "Address and note",
      cell: ({ orderDetails }) => <OrderAddressCell order={orderDetails} />,
    },
    {
      key: "source",
      header: "Source",
      cell: ({ orderDetails }) => (
        <span
          title={
            orderDetails.userIpAddress
              ? `IP ${orderDetails.userIpAddress}`
              : undefined
          }
        >
          {orderDetails.createdFrom || "–"}
        </span>
      ),
    },
    {
      key: "tracking",
      header: "Tracking",
      cell: ({ orderDetails }) =>
        orderDetails.courierTracking ? (
          <Link
            to={`https://merchant.pathao.com/tracking?consignment_id=${orderDetails.courierTracking}&phone=${orderDetails.phoneNumber}`}
            target="_blank"
            onClick={() => setRecentClick(orderDetails.orderId)}
            className="rounded-sm text-gray-900 tabular-nums underline decoration-gray-300 underline-offset-4 hover:text-brand-600"
          >
            {orderDetails.courierTracking}
          </Link>
        ) : (
          <span className="text-gray-500">Not booked</span>
        ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col max-sm:h-auto">
      <PageHeader
        title="Coupon orders"
        count={data ? filteredOrders.length : undefined}
        description="Orders placed with an affiliate or staff coupon."
      />
      <OrdersFilterBar
        values={{ phoneNumber, name, orderId, orderStatus }}
        statusOptions={orderStatusList}
        onChange={handleFilter}
        onClear={() => navigate(ROUTES.COUPON_ORDERS)}
      />

      <DataTable
        label="Coupon orders"
        fill
        rows={visibleOrders}
        rowKey={(row) => row._id}
        columns={columns}
        minWidth={1360}
        loading={isLoading}
        error={isError ? "Coupon orders could not be loaded." : undefined}
        onRetry={() => refetch()}
        rowClassName={(row) =>
          recentClick === row.orderDetails.orderId ? "!bg-brand-50" : ""
        }
        selection={{ selected, onChange: setSelected }}
        bulkActions={
          <Button
            size="sm"
            variant="ghost"
            icon={<FiCopy aria-hidden />}
            onClick={() =>
              copyToClipboard(
                (data?.results ?? [])
                  .filter((row: CouponOrderDetails) =>
                    selected.includes(row._id),
                  )
                  .map((row: CouponOrderDetails) => row.orderDetails?.phoneNumber)
                  .join("\n"),
                "Phone Numbers",
              )
            }
          >
            Copy phone numbers
          </Button>
        }
        empty={
          <EmptyState
            icon={<FiTag />}
            title={
              hasFilters ? "No orders match these filters" : "No coupon orders"
            }
            message={
              hasFilters
                ? "Remove a filter or search for something else."
                : "Orders that use a coupon code appear here."
            }
            action={
              hasFilters ? (
                <Link to={ROUTES.COUPON_ORDERS} className={buttonClass()}>
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: filteredOrders.length,
          onPageChange: (next) => handleFilter("page", String(next)),
        }}
      />

      {viewedOrder ? (
        <ViewOrderItemsModal
          orderDetails={viewedOrder}
          handleClose={() => setViewedOrder(undefined)}
        />
      ) : null}
    </div>
  );
};

export default CouponOrdersList;
