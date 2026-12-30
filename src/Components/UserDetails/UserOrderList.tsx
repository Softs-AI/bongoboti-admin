import {
  CellMain,
  Column,
  DataTable,
  EmptyState,
  formatTaka,
  StatusBadge,
  formatDayTime,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { UserSingleOrder } from "@/Types/adminUserTypes";

interface Props {
  orders?: UserSingleOrder[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const money = (value?: number) => formatTaka(value, 2);


const columns: Column<UserSingleOrder>[] = [
  {
    key: "order",
    header: "Order",
    sticky: "left",
    cell: (order) => (
      <CellMain
        to={ROUTES.ORDERS.VIEW(order.orderId)}
        title={order.orderId}
        meta={formatDayTime(order.createdAt)}
      />
    ),
  },
  {
    key: "customer",
    header: "Name and phone",
    cell: (order) => (
      <CellMain className="max-w-48" title={order.name} meta={order.phone} />
    ),
  },
  {
    key: "address",
    header: "Address",
    wideOnPhone: true,
    cell: (order) => {
      const address = [order.deliveryAddress, order.district, order.division]
        .filter(Boolean)
        .join(", ");
      return address ? (
        <p className="line-clamp-2 max-w-75" title={address}>
          {address}
        </p>
      ) : null;
    },
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    className: "font-medium text-gray-900!",
    cell: (order) => money(order.totalAmount),
  },
  {
    key: "paid",
    header: "Paid",
    align: "right",
    cell: (order) => money(order.paidAmount),
  },
  {
    key: "due",
    header: "Due",
    align: "right",
    cell: (order) => money(order.dueAmount),
  },
  {
    key: "status",
    header: "Status",
    cell: (order) => <StatusBadge status={order.orderStatus} />,
  },
];

/** Every order of one customer, for a dialog. */
const UserOrderList = ({ orders, isLoading, isError, onRetry }: Props) => (
  <DataTable
    bare
    label="Orders"
    rows={orders ?? []}
    rowKey={(order) => order.orderId}
    columns={columns}
    loading={isLoading}
    error={isError ? "Orders could not be loaded." : undefined}
    onRetry={onRetry}
    minWidth={920}
    empty={
      <EmptyState
        title="No orders"
        message="This customer has not placed an order yet."
      />
    }
  />
);

export default UserOrderList;
