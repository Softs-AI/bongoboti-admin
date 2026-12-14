import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import { ROUTES } from "@/Routes";
import { CustomerOrderRow } from "@/services/adminCustomerProfileServices";
import { Fragment, useMemo, useState } from "react";
import { FiChevronDown, FiExternalLink, FiSearch } from "react-icons/fi";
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

  if (!orders.length) return <Empty>This customer hasn&apos;t placed any orders yet.</Empty>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {BUCKETS.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setBucket(b.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                bucket === b.key
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {b.label} <span className="ml-0.5 opacity-70">{counts[b.key]}</span>
            </button>
          ))}
        </div>
        <label className="relative">
          <FiSearch className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID or product"
            className="h-8 w-56 rounded-lg border border-gray-200 pr-3 pl-8 text-xs outline-none focus:border-[#8a1538]"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="bg-gray-50 text-[11px] tracking-wide text-gray-500 uppercase">
            <tr>
              <th className="px-3 py-2.5 font-medium">Order</th>
              <th className="px-3 py-2.5 font-medium">Items</th>
              <th className="px-3 py-2.5 text-right font-medium">Total</th>
              <th className="px-3 py-2.5 text-right font-medium">Paid / Due</th>
              <th className="px-3 py-2.5 font-medium">Payment</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="w-10 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((order) => {
              const isOpen = open === order.orderId;
              const qty = order.items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
              return (
                <Fragment key={order.orderId}>
                  <tr
                    className={`cursor-pointer align-top transition hover:bg-gray-50 ${isOpen ? "bg-gray-50" : ""}`}
                    onClick={() => setOpen(isOpen ? null : order.orderId)}
                  >
                    <td className="px-3 py-3">
                      <Link
                        to={ROUTES.ORDERS.VIEW(order.orderId)}
                        target="_blank"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-semibold text-gray-900 hover:text-[#8a1538]"
                      >
                        {order.orderId}
                        <FiExternalLink className="text-[10px] text-gray-400" />
                      </Link>
                      <p className="mt-0.5 text-gray-500">{formatDateTime(order.createdAt)}</p>
                      {order.isPreOrder ? (
                        <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 text-[10px] font-semibold text-amber-700">
                          Pre-order
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item, i) => (
                            <Thumb key={`${item.productId}-${i}`} src={item.image} alt={item.name} size="h-8 w-8 ring-2 ring-white" />
                          ))}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate font-medium text-gray-800">
                            {order.items[0]?.name ?? "—"}
                          </p>
                          <p className="text-gray-500">
                            {qty} item{qty === 1 ? "" : "s"}
                            {order.items.length > 1 ? ` · ${order.items.length} products` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <p className="font-semibold text-gray-900 tabular-nums">{taka(order.totalAmount)}</p>
                      {order.discount > 0 ? (
                        <p className="text-emerald-600 tabular-nums">−{taka(order.discount)} off</p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      <p className="text-gray-700">{taka(order.paidAmount)}</p>
                      <p className={order.dueAmount > 0 ? "text-rose-600" : "text-gray-400"}>
                        {taka(order.dueAmount)} due
                      </p>
                    </td>
                    <td className="px-3 py-3 text-gray-700">{order.paymentMethod || "—"}</td>
                    <td className="px-3 py-3">
                      <StatusViewer status={order.orderStatus} />
                    </td>
                    <td className="px-3 py-3 text-gray-400">
                      <FiChevronDown className={`transition ${isOpen ? "rotate-180" : ""}`} />
                    </td>
                  </tr>
                  {isOpen ? (
                    <tr className="bg-gray-50/70">
                      <td colSpan={7} className="px-3 pb-4">
                        <div className="grid gap-4 rounded-lg border border-gray-200 bg-white p-3 md:grid-cols-[minmax(0,1fr)_260px]">
                          <ul className="divide-y divide-gray-100">
                            {order.items.map((item, i) => (
                              <li key={`${item.productId}-${i}`} className="flex items-center gap-3 py-2">
                                <Thumb src={item.image} alt={item.name} />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-medium text-gray-800">{item.name}</p>
                                  <p className="text-gray-500">
                                    {[item.brand, item.size].filter(Boolean).join(" · ")}
                                  </p>
                                </div>
                                <p className="text-gray-500 tabular-nums">
                                  {item.quantity} × {taka(item.discountPrice || item.price)}
                                </p>
                                <p className="w-20 text-right font-semibold text-gray-900 tabular-nums">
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
                            <div className="border-t border-gray-100 pt-1.5" />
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
        </table>
        {!rows.length ? <p className="px-4 py-6 text-center text-sm text-gray-400">No orders match.</p> : null}
      </div>
    </div>
  );
};

const Row = ({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) => (
  <div className="flex justify-between gap-3">
    <dt className="shrink-0 text-gray-400">{label}</dt>
    <dd className={`text-right ${strong ? "font-bold text-gray-900" : "text-gray-700"}`}>{value}</dd>
  </div>
);

export default CustomerOrdersTab;
