import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import { Badge } from "@/Components/ui";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import { FaFacebookF, FaGoogle, FaInstagram, FaTiktok } from "react-icons/fa";
import { FiGlobe, FiHelpCircle } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  reportRowClass,
  reportThClass,
} from "../ReusableComponents/ReportsUI/reportStyles";

/* Dashboard "Recent orders": who ordered what, from where, and where it stands. */

const imageUrl = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

const SOURCE: Record<string, { icon: ReactNode; label?: string }> = {
  facebook: { icon: <FaFacebookF /> },
  instagram: { icon: <FaInstagram /> },
  tiktok: { icon: <FaTiktok /> },
  google: { icon: <FaGoogle /> },
  direct: { icon: <FiGlobe /> },
  "not-found": { icon: <FiHelpCircle />, label: "Unknown" },
};

const customerType = (order: AdminSingleOrderDetails) => {
  const done = Number(order.userId?.totalCompletedOrderCount ?? 0);
  if (done > 5) return "Regular";
  if (done > 1) return "Repeat";
  return "New";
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
    <table className="w-full min-w-[900px] text-left text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className={reportThClass}>Order</th>
          <th className={reportThClass}>Customer</th>
          <th className={reportThClass}>Products</th>
          <th className={reportThClass}>Source</th>
          <th className={reportThClass}>Status</th>
          <th className={`${reportThClass} text-right`}>Total</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => {
          const products = order.products ?? [];
          const pcs = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
          const sourceKey = String(order.customerSource ?? "").toLowerCase();
          const source = SOURCE[sourceKey] ?? { icon: <FiGlobe /> };
          const preOrder = order.isPreOrder || products.some((p) => p.isPreOrder);

          return (
            <tr key={order._id} className={reportRowClass}>
              <td className="px-4 py-2.5 whitespace-nowrap">
                <Link
                  to={ROUTES.ORDERS.VIEW(order.orderId)}
                  className="font-medium text-gray-900 tabular-nums hover:text-brand-600 hover:underline"
                >
                  #{order.orderId?.replace("GMK-", "")}
                </Link>
                <p
                  className="text-xs text-gray-500"
                  title={new Date(order.createdAt).toLocaleString()}
                >
                  {timeAgo(order.createdAt)},{" "}
                  {new Date(order.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </td>

              <td className="px-4 py-2.5">
                {order.userId?._id ? (
                  <Link
                    to={ROUTES.USERS.VIEW(order.userId._id)}
                    className="block max-w-[180px] truncate text-gray-900 hover:text-brand-600 hover:underline"
                    title={order.name}
                  >
                    {order.name}
                  </Link>
                ) : (
                  <span
                    className="block max-w-[180px] truncate text-gray-900"
                    title={order.name}
                  >
                    {order.name}
                  </span>
                )}
                <p className="text-xs text-gray-500 tabular-nums">
                  {order.phoneNumber}, {customerType(order).toLowerCase()} customer
                </p>
              </td>

              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex shrink-0 gap-1">
                    {products.slice(0, 3).map((p, i) => (
                      <span
                        key={`${p._id ?? p.productId}-${i}`}
                        className="block size-9 overflow-hidden rounded-md border border-line bg-white"
                        title={`${p.name} × ${p.quantity}`}
                      >
                        {p.image || p.mainImageUrl ? (
                          <img
                            src={imageUrl(p.image || p.mainImageUrl)}
                            alt=""
                            loading="lazy"
                            className="size-full object-contain"
                          />
                        ) : null}
                      </span>
                    ))}
                    {products.length > 3 ? (
                      <span className="flex size-9 items-center justify-center rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                        +{products.length - 3}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="max-w-[240px] truncate text-gray-700"
                      title={products.map((p) => p.name).join(", ")}
                    >
                      {products[0]?.name ?? "–"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {products.length} item{products.length === 1 ? "" : "s"}, {pcs} pcs
                      {preOrder ? (
                        <Badge tone="warning" className="ml-1.5">
                          Pre-order
                        </Badge>
                      ) : null}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-2.5 whitespace-nowrap text-gray-700">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="text-xs text-gray-400">
                    {source.icon}
                  </span>
                  <span className="capitalize">
                    {source.label ?? (order.customerSource || "Unknown")}
                  </span>
                </span>
              </td>

              <td className="px-4 py-2.5 whitespace-nowrap">
                <StatusViewer status={order.orderStatus} />
              </td>

              <td className="px-4 py-2.5 text-right whitespace-nowrap">
                <p className="font-medium text-gray-900 tabular-nums">
                  ৳{Math.round(Number(order.totalAmount) || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-gray-500">{order.paymentMethod || "–"}</p>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default RecentOrdersTable;
