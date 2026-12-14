import { AWS_IMAGE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { FaFacebookF, FaGoogle, FaInstagram, FaTiktok } from "react-icons/fa";
import { FiGlobe, FiHelpCircle, FiUser } from "react-icons/fi";
import { ReactNode } from "react";
import { Link } from "react-router-dom";

/* Dashboard "Recent orders": who ordered what, from where, and where it stands. */

const imageUrl = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

const STATUS_TONE: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  "Payment Received": "bg-teal-50 text-teal-700 ring-teal-200",
  Packaging: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "Tracking Id Added": "bg-violet-50 text-violet-700 ring-violet-200",
  "Parcel Sent": "bg-cyan-50 text-cyan-700 ring-cyan-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Delivery Failed": "bg-rose-50 text-rose-700 ring-rose-200",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  "Refund Request": "bg-orange-50 text-orange-700 ring-orange-200",
  Refunded: "bg-gray-100 text-gray-600 ring-gray-200",
};

const SOURCE: Record<string, { icon: ReactNode; tone: string; label?: string }> = {
  facebook: { icon: <FaFacebookF />, tone: "bg-[#1877F2]/10 text-[#1877F2]" },
  instagram: { icon: <FaInstagram />, tone: "bg-pink-50 text-pink-600" },
  tiktok: { icon: <FaTiktok />, tone: "bg-gray-900/5 text-gray-900" },
  google: { icon: <FaGoogle />, tone: "bg-emerald-50 text-emerald-700" },
  direct: { icon: <FiGlobe />, tone: "bg-slate-100 text-slate-600" },
  "not-found": { icon: <FiHelpCircle />, tone: "bg-slate-50 text-slate-400", label: "Unknown" },
};

const customerType = (order: AdminSingleOrderDetails) => {
  const done = Number(order.userId?.totalCompletedOrderCount ?? 0);
  if (done > 5) return { label: "Regular", tone: "bg-emerald-50 text-emerald-700" };
  if (done > 1) return { label: "Repeat", tone: "bg-sky-50 text-sky-700" };
  return { label: "New", tone: "bg-violet-50 text-violet-700" };
};

const timeAgo = (value: string) => {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const RecentOrdersTable = ({ orders }: { orders: AdminSingleOrderDetails[] }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[920px] text-left text-sm">
      <thead>
        <tr className="border-b border-gray-100 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
          <th className="py-2.5 pr-3 pl-5 font-semibold">Order</th>
          <th className="px-3 py-2.5 font-semibold">Customer</th>
          <th className="px-3 py-2.5 font-semibold">Products</th>
          <th className="px-3 py-2.5 font-semibold">Source</th>
          <th className="px-3 py-2.5 font-semibold">Status</th>
          <th className="py-2.5 pr-5 pl-3 text-right font-semibold">Total</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {orders.map((order) => {
          const products = order.products ?? [];
          const pcs = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
          const type = customerType(order);
          const sourceKey = String(order.customerSource ?? "").toLowerCase();
          const source = SOURCE[sourceKey] ?? { icon: <FiGlobe />, tone: "bg-slate-100 text-slate-600" };
          const preOrder = order.isPreOrder || products.some((p) => p.isPreOrder);

          return (
            <tr key={order._id} className="group transition hover:bg-[#faf5f6]">
              {/* order */}
              <td className="py-3 pr-3 pl-5 align-middle whitespace-nowrap">
                <Link
                  to={ROUTES.ORDERS.VIEW(order.orderId)}
                  className="font-semibold text-gray-900 tabular-nums group-hover:text-[#8a1538]"
                >
                  #{order.orderId?.replace("GMK-", "")}
                </Link>
                <p className="mt-0.5 text-[11px] text-gray-400" title={new Date(order.createdAt).toLocaleString()}>
                  {timeAgo(order.createdAt)} ·{" "}
                  {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </td>

              {/* customer */}
              <td className="px-3 py-3 align-middle">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#da1849] to-[#6b1030] text-xs font-bold text-white uppercase">
                    {order.name?.trim()?.[0] ?? <FiUser />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {order.userId?._id ? (
                        <Link
                          to={ROUTES.USERS.VIEW(order.userId._id)}
                          className="max-w-[160px] truncate font-medium text-gray-800 hover:text-[#8a1538]"
                          title="Open customer profile"
                        >
                          {order.name}
                        </Link>
                      ) : (
                        <span className="max-w-[160px] truncate font-medium text-gray-800">{order.name}</span>
                      )}
                      <span className={`rounded px-1.5 text-[10px] leading-4 font-semibold ${type.tone}`}>{type.label}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 tabular-nums">{order.phoneNumber}</p>
                  </div>
                </div>
              </td>

              {/* products */}
              <td className="px-3 py-3 align-middle">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {products.slice(0, 3).map((p, i) => (
                      <span
                        key={`${p._id ?? p.productId}-${i}`}
                        className="block h-9 w-9 overflow-hidden rounded-lg border border-gray-100 bg-white ring-2 ring-white"
                        title={`${p.name} × ${p.quantity}`}
                      >
                        {p.image || p.mainImageUrl ? (
                          <img
                            src={imageUrl(p.image || p.mainImageUrl)}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : null}
                      </span>
                    ))}
                    {products.length > 3 ? (
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-[11px] font-semibold text-gray-600 ring-2 ring-white">
                        +{products.length - 3}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="max-w-[240px] truncate text-[13px] text-gray-700" title={products.map((p) => p.name).join(", ")}>
                      {products[0]?.name ?? "—"}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {products.length} item{products.length === 1 ? "" : "s"} · {pcs} pcs
                      {preOrder ? <span className="ml-1.5 font-semibold text-amber-600">Pre-order</span> : null}
                    </p>
                  </div>
                </div>
              </td>

              {/* source */}
              <td className="px-3 py-3 align-middle whitespace-nowrap">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${source.tone}`}>
                  <span className="text-[11px]">{source.icon}</span>
                  {source.label ?? (order.customerSource || "Unknown")}
                </span>
              </td>

              {/* status */}
              <td className="px-3 py-3 align-middle whitespace-nowrap">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                    STATUS_TONE[order.orderStatus] ?? "bg-gray-50 text-gray-600 ring-gray-200"
                  }`}
                >
                  {order.orderStatus === "Pending" ? (
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
                    </span>
                  ) : null}
                  {order.orderStatus}
                </span>
              </td>

              {/* total */}
              <td className="py-3 pr-5 pl-3 text-right align-middle whitespace-nowrap">
                <p className="font-semibold text-gray-900 tabular-nums">
                  ৳{Math.round(Number(order.totalAmount) || 0).toLocaleString("en-US")}
                </p>
                <p className="text-[11px] text-gray-400">{order.paymentMethod || "—"}</p>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default RecentOrdersTable;
