import {
  Badge,
  CellFigure,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  formatTaka,
  StatusBadge,
  Thumb,
  formatDayTime,
  formatTimeOfDay,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import { FaFacebookF, FaGoogle, FaInstagram, FaTiktok } from "react-icons/fa";
import { FiGlobe, FiHelpCircle } from "react-icons/fi";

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

const Products = ({ order }: { order: AdminSingleOrderDetails }) => {
  const products = order.products ?? [];
  const pcs = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  const preOrder = order.isPreOrder || products.some((p) => p.isPreOrder);
  return (
    <div className="flex items-center gap-3">
      <div className="flex shrink-0 gap-1">
        {products.slice(0, 3).map((p, i) => (
          <Thumb
            key={`${p._id ?? p.productId}-${i}`}
            src={p.image || p.mainImageUrl}
            title={`${p.name} × ${p.quantity}`}
          />
        ))}
        {products.length > 3 ? (
          <span className="flex size-9 items-center justify-center rounded-sm bg-gray-100 text-xs font-medium text-gray-600">
            +{products.length - 3}
          </span>
        ) : null}
      </div>
      <div className="min-w-0">
        <p
          className="max-w-60 truncate"
          title={products.map((p) => p.name).join(", ")}
        >
          {products[0]?.name ?? "–"}
        </p>
        <p className="text-xs whitespace-nowrap text-gray-500">
          {products.length} item{products.length === 1 ? "" : "s"}, {pcs} pcs
          {preOrder ? (
            <Badge tone="warning" className="ml-1.5">
              Pre-order
            </Badge>
          ) : null}
        </p>
      </div>
    </div>
  );
};

const columns: Column<AdminSingleOrderDetails>[] = [
  {
    key: "order",
    header: "Order",
    cell: (order) => (
      <CellMain
        to={ROUTES.ORDERS.VIEW(order.orderId)}
        title={`#${order.orderId?.replace("GMK-", "")}`}
        meta={
          <span title={formatDayTime(order.createdAt)}>
            {timeAgo(order.createdAt)},{" "}
            {formatTimeOfDay(order.createdAt)}
          </span>
        }
      />
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (order) => (
      <CellMain
        className="max-w-60"
        to={
          order.userId?._id ? ROUTES.USERS.VIEW(order.userId._id) : undefined
        }
        title={order.name}
        meta={`${order.phoneNumber}, ${customerType(order).toLowerCase()} customer`}
      />
    ),
  },
  {
    key: "products",
    header: "Products",
    wideOnPhone: true,
    cell: (order) => <Products order={order} />,
  },
  {
    key: "source",
    header: "Source",
    className: "whitespace-nowrap",
    cell: (order) => {
      const key = String(order.customerSource ?? "").toLowerCase();
      const source = SOURCE[key] ?? { icon: <FiGlobe /> };
      return (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="text-xs text-gray-500">
            {source.icon}
          </span>
          <span className="capitalize">
            {source.label ?? (order.customerSource || "Unknown")}
          </span>
        </span>
      );
    },
  },
  {
    key: "status",
    header: "Status",
    cell: (order) => <StatusBadge status={order.orderStatus} />,
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (order) => (
      <CellFigure
        strong
        value={formatTaka(order.totalAmount)}
        meta={order.paymentMethod || "–"}
      />
    ),
  },
];

/** Who ordered what, from where, and where it stands. */
const RecentOrdersTable = ({
  orders,
  loading,
  error,
  onRetry,
}: {
  orders: AdminSingleOrderDetails[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
}) => (
  <DataTable
    bare
    label="Recent orders"
    rows={orders}
    rowKey={(order) => order._id}
    columns={columns}
    loading={loading}
    error={error ? "Recent orders could not be loaded." : undefined}
    onRetry={onRetry}
    minWidth={960}
    empty={
      <EmptyState
        title="No orders yet"
        message="New orders will appear here as they come in."
      />
    }
  />
);

export default RecentOrdersTable;
