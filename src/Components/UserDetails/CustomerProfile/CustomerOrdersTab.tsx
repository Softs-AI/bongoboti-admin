import {
  AdminTable,
  AdminTableWrap,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import { SearchField } from "@/Components/ReusableComponents/FilterControls/FilterControls";
import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import { Badge, IconButton, Panel, Segmented } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerOrderRow } from "@/services/adminCustomerProfileServices";
import { Fragment, useMemo, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Empty, Thumb } from "./CustomerProfileParts";
import { formatDateTime, OrderBucket, orderBucket, taka } from "./customerProfileUtils";

const BUCKETS: { key: OrderBucket; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "In progress" },
  { key: "delivered", label: "Delivered" },
  { key: "lost", label: "Cancelled / failed" },
];

const CustomerOrdersTab = ({ orders }: { orders: CustomerOrderRow[] }) => {
  const [bucket, setBucket] = useState<OrderBucket>("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);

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
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full overflow-x-auto">
          <Segmented
            label="Filter orders by outcome"
            value={bucket}
            onChange={setBucket}
            options={BUCKETS.map((b) => ({
              value: b.key,
              label: `${b.label} ${counts[b.key]}`,
            }))}
          />
        </div>
        <SearchField
          placeholder="Order ID or product"
          value={search}
          onSubmit={setSearch}
          className="w-full sm:w-60"
        />
      </div>

      <AdminTableWrap>
        <AdminTable minWidth="min-w-[900px]">
          <thead>
            <tr>
              <th className={adminTh}>Order</th>
              <th className={adminTh}>Items</th>
              <th className={adminThRight}>Total</th>
              <th className={adminThRight}>Paid</th>
              <th className={adminTh}>Payment</th>
              <th className={adminTh}>Status</th>
              <th className={`${adminTh} w-12`}>
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((order) => {
              const isOpen = open === order.orderId;
              const qty = order.items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
              return (
                <Fragment key={order.orderId}>
                  <tr
                    className={`${adminRowClass()} cursor-pointer`}
                    onClick={() => setOpen(isOpen ? null : order.orderId)}
                  >
                    <td className={adminTd}>
                      <Link
                        to={ROUTES.ORDERS.VIEW(order.orderId)}
                        target="_blank"
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium whitespace-nowrap text-gray-900 hover:text-brand-600 hover:underline"
                      >
                        {order.orderId}
                      </Link>
                      <p className="text-xs text-gray-500">{formatDateTime(order.createdAt)}</p>
                      {order.isPreOrder ? <Badge tone="warning">Pre-order</Badge> : null}
                    </td>
                    <td className={adminTd}>
                      <div className="flex items-center gap-2.5">
                        <Thumb src={order.items[0]?.image} alt={order.items[0]?.name} size="size-9" />
                        <div className="min-w-0">
                          <p className="max-w-[280px] truncate text-gray-900">
                            {order.items[0]?.name ?? "–"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {qty} item{qty === 1 ? "" : "s"}
                            {order.items.length > 1 ? `, ${order.items.length} products` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={adminTdRight}>
                      <p className="font-medium text-gray-900">{taka(order.totalAmount)}</p>
                      {order.discount > 0 ? (
                        <p className="text-xs text-gray-500">{taka(order.discount)} off</p>
                      ) : null}
                    </td>
                    <td className={adminTdRight}>
                      <p>{taka(order.paidAmount)}</p>
                      <p className={`text-xs ${order.dueAmount > 0 ? "text-red-700" : "text-gray-500"}`}>
                        {taka(order.dueAmount)} due
                      </p>
                    </td>
                    <td className={adminTd}>{order.paymentMethod || "–"}</td>
                    <td className={adminTd}>
                      <StatusViewer status={order.orderStatus} />
                    </td>
                    <td className={adminTdRight}>
                      <IconButton
                        label={`${isOpen ? "Hide" : "Show"} details of ${order.orderId}`}
                        aria-expanded={isOpen}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen(isOpen ? null : order.orderId);
                        }}
                      >
                        <FiChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </IconButton>
                    </td>
                  </tr>
                  {isOpen ? (
                    <tr>
                      <td colSpan={7} className={`${adminTd} bg-gray-50`}>
                        <div className="grid gap-x-8 gap-y-4 py-1 md:grid-cols-[minmax(0,1fr)_280px]">
                          <ul className="m-0 list-none p-0 divide-y divide-line">
                            {order.items.map((item, i) => (
                              <li key={`${item.productId}-${i}`} className="m-0 flex items-center gap-3 py-2">
                                <Thumb src={item.image} alt={item.name} />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium text-gray-900">{item.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {[item.brand, item.size].filter(Boolean).join(", ")}
                                  </p>
                                </div>
                                <p className="text-gray-500 tabular-nums">
                                  {item.quantity} × {taka(item.discountPrice || item.price)}
                                </p>
                                <p className="w-20 text-right font-medium text-gray-900 tabular-nums">
                                  {taka((item.discountPrice || item.price) * item.quantity)}
                                </p>
                              </li>
                            ))}
                          </ul>
                          <dl className="space-y-1.5 text-gray-600">
                            <Row label="Products" value={taka(order.productPrice)} />
                            <Row label="Delivery" value={taka(order.deliveryCharge)} />
                            {order.discount > 0 ? <Row label="Discounts" value={`−${taka(order.discount)}`} /> : null}
                            {order.pointsRedeemed > 0 ? <Row label="Points used" value={order.pointsRedeemed} /> : null}
                            <Row label="Total" value={taka(order.totalAmount)} strong />
                                                        <Row label="Ship to" value={[order.deliveryAddress, order.district].filter(Boolean).join(", ")} />
                            <Row label="Phone" value={order.phoneNumber} />
                            {order.offerLabel ? <Row label="Offer" value={order.offerLabel} /> : null}
                            {order.courierTracking ? <Row label="Tracking" value={order.courierTracking} /> : null}
                          </dl>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </AdminTable>
        {!rows.length ? <Empty>No orders match.</Empty> : null}
      </AdminTableWrap>
    </div>
  );
};

const Row = ({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) => (
  <div className="flex justify-between gap-3">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className={`text-right ${strong ? "font-semibold text-gray-900" : "text-gray-700"}`}>{value}</dd>
  </div>
);

export default CustomerOrdersTab;
