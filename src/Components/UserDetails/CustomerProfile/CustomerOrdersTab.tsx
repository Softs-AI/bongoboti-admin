import {
  Badge,
  CellFigure,
  Column,
  DataTable,
  DescriptionList,
  EmptyState,
  FilterBar,
  Panel,
  Segmented,
  StatusBadge,
  Thumb,
  formatTaka,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerOrderRow } from "@/services/adminCustomerProfileServices";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Empty } from "./CustomerProfileParts";
import {
  formatDateTime,
  imageUrl,
  OrderBucket,
  orderBucket,
} from "./customerProfileUtils";

const BUCKETS: { key: OrderBucket; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "In progress" },
  { key: "delivered", label: "Delivered" },
  { key: "lost", label: "Cancelled or failed" },
];

const columns: Column<CustomerOrderRow>[] = [
  {
    key: "order",
    header: "Order",
    cell: (order) => (
      <>
        <Link
          to={ROUTES.ORDERS.VIEW(order.orderId)}
          target="_blank"
          className="rounded-sm font-medium whitespace-nowrap text-gray-900 underline-offset-2 hover:text-brand-600 hover:underline"
        >
          {order.orderId}
        </Link>
        <p className="text-xs whitespace-nowrap text-gray-500">
          {formatDateTime(order.createdAt)}
        </p>
        {order.isPreOrder ? <Badge tone="warning">Pre-order</Badge> : null}
      </>
    ),
  },
  {
    key: "items",
    header: "Items",
    cell: ({ items }) => {
      const quantity = items.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0),
        0,
      );
      return (
        <div className="flex items-center gap-2.5">
          <Thumb src={imageUrl(items[0]?.image)} title={items[0]?.name} />
          <div className="min-w-0">
            <p className="max-w-70 truncate text-gray-900">
              {items[0]?.name ?? "–"}
            </p>
            <p className="text-xs text-gray-500">
              {quantity} item{quantity === 1 ? "" : "s"}
              {items.length > 1 ? `, ${items.length} products` : ""}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (order) => (
      <CellFigure
        strong
        value={formatTaka(order.totalAmount)}
        meta={order.discount > 0 ? `${formatTaka(order.discount)} off` : undefined}
      />
    ),
  },
  {
    key: "paid",
    header: "Paid",
    align: "right",
    cell: (order) => (
      <CellFigure
        value={formatTaka(order.paidAmount)}
        meta={
          <span className={order.dueAmount > 0 ? "text-red-700" : ""}>
            {formatTaka(order.dueAmount)} due
          </span>
        }
      />
    ),
  },
  {
    key: "payment",
    header: "Payment",
    cell: (order) => order.paymentMethod,
  },
  {
    key: "status",
    header: "Status",
    cell: (order) => <StatusBadge status={order.orderStatus} />,
  },
];

/** Items and amounts of one order, under its row. */
const OrderDetail = ({ order }: { order: CustomerOrderRow }) => (
  <div className="grid gap-x-10 gap-y-4 md:grid-cols-[minmax(0,1fr)_20rem]">
    <ul className="divide-y divide-line">
      {order.items.map((item, index) => (
        <li
          key={`${item.productId}-${index}`}
          className="flex items-center gap-3 py-2 first:pt-0"
        >
          <Thumb src={imageUrl(item.image)} title={item.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-gray-900">{item.name}</p>
            <p className="text-xs text-gray-500">
              {[item.brand, item.variantLabel].filter(Boolean).join(", ")}
            </p>
          </div>
          <p className="text-gray-500 tabular-nums">
            {item.quantity} × {formatTaka(item.discountPrice || item.price)}
          </p>
          <p className="w-20 text-right font-medium text-gray-900 tabular-nums">
            {formatTaka((item.discountPrice || item.price) * item.quantity)}
          </p>
        </li>
      ))}
    </ul>
    <DescriptionList
      layout="inline"
      items={[
        { label: "Products", value: formatTaka(order.productPrice) },
        { label: "Delivery", value: formatTaka(order.deliveryCharge) },
        {
          label: "Discounts",
          value: `−${formatTaka(order.discount)}`,
          hidden: !(order.discount > 0),
        },
        {
          label: "Points used",
          value: order.pointsRedeemed,
          hidden: !(order.pointsRedeemed > 0),
        },
        { label: "Total", value: formatTaka(order.totalAmount) },
        {
          label: "Ship to",
          value: [order.deliveryAddress, order.district]
            .filter(Boolean)
            .join(", "),
        },
        { label: "Phone", value: order.phoneNumber },
        { label: "Offer", value: order.offerLabel, hidden: !order.offerLabel },
        {
          label: "Tracking",
          value: order.courierTracking,
          hidden: !order.courierTracking,
        },
      ]}
    />
  </div>
);

const CustomerOrdersTab = ({ orders }: { orders: CustomerOrderRow[] }) => {
  const [bucket, setBucket] = useState<OrderBucket>("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string[]>([]);

  const counts = useMemo(() => {
    const c: Record<OrderBucket, number> = { all: orders.length, open: 0, delivered: 0, lost: 0 };
    orders.forEach((o) => (c[orderBucket(o.orderStatus)] += 1));
    return c;
  }, [orders]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (bucket === "all" || orderBucket(o.orderStatus) === bucket) &&
        (!q ||
          o.orderId.toLowerCase().includes(q) ||
          o.items.some((item) => item.name?.toLowerCase().includes(q))),
    );
  }, [orders, bucket, search]);

  if (!orders.length)
    return (
      <Panel>
        <Empty>This customer hasn&apos;t placed any orders yet.</Empty>
      </Panel>
    );

  return (
    <div>
      <FilterBar
        search={{
          placeholder: "Order ID or product",
          value: search,
          onSubmit: setSearch,
          live: true,
        }}
      >
        <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
          <Segmented
            label="Filter orders by outcome"
            value={bucket}
            onChange={setBucket}
            className="max-w-none"
            options={BUCKETS.map(({ key, label }) => ({
              value: key,
              label,
              count: counts[key],
            }))}
          />
        </div>
      </FilterBar>

      <DataTable
        label="Orders"
        rows={rows}
        rowKey={(order) => order.orderId}
        columns={columns}
        expandedRow={(order) => <OrderDetail order={order} />}
        expanded={open}
        // One at a time, so the list stays readable.
        onExpandedChange={(keys) => setOpen(keys.slice(-1))}
        onRowClick={({ orderId }) =>
          setOpen(open.includes(orderId) ? [] : [orderId])
        }
        minWidth={900}
        empty={<EmptyState title="No orders match" />}
      />
    </div>
  );
};

export default CustomerOrdersTab;
