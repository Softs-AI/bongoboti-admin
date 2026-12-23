import { EmptyState, TableSkeleton } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { UserSingleOrder } from "@/Types/adminUserTypes";
import { Link } from "react-router-dom";
import {
  AdminTable,
  AdminTableWrap,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import StatusViewer from "../ReusableComponents/StatusViewer";

interface Props {
  orders?: UserSingleOrder[];
  isLoading: boolean;
}

const money = (value?: number) => `৳${Number(value ?? 0).toFixed(2)}`;

const UserOrderList = ({ orders, isLoading }: Props) => {
  if (isLoading) return <TableSkeleton rows={5} />;
  if (!orders?.length) {
    return (
      <EmptyState
        title="No orders"
        message="This customer has not placed an order yet."
      />
    );
  }

  return (
    <AdminTableWrap>
      <AdminTable minWidth="min-w-[1000px]">
        <thead>
          <tr>
            <th className={adminTh}>Order</th>
            <th className={adminTh}>Date</th>
            <th className={adminTh}>Name and phone</th>
            <th className={adminTh}>Address</th>
            <th className={adminThRight}>Total</th>
            <th className={adminThRight}>Paid</th>
            <th className={adminThRight}>Due</th>
            <th className={adminTh}>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order: UserSingleOrder) => {
            const address = [
              order.deliveryAddress,
              order.district,
              order.division,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <tr key={order.orderId} className={adminRowClass()}>
                <td className={adminTd}>
                  <Link
                    to={ROUTES.ORDERS.VIEW(order.orderId)}
                    className="font-medium whitespace-nowrap text-gray-900 hover:text-brand-600 hover:underline"
                  >
                    {order.orderId}
                  </Link>
                </td>
                <td className={`${adminTd} whitespace-nowrap`}>
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(order.createdAt))}
                  <p className="text-xs text-gray-500">
                    {new Intl.DateTimeFormat("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(order.createdAt))}
                  </p>
                </td>
                <td className={adminTd}>
                  {order.name}
                  <p className="text-xs text-gray-500 tabular-nums">
                    {order.phone}
                  </p>
                </td>
                <td className={adminTd}>
                  <p className="line-clamp-2 max-w-[300px]" title={address}>
                    {address}
                  </p>
                </td>
                <td className={`${adminTdRight} font-medium text-gray-900`}>
                  {money(order.totalAmount)}
                </td>
                <td className={adminTdRight}>{money(order.paidAmount)}</td>
                <td className={adminTdRight}>{money(order.dueAmount)}</td>
                <td className={adminTd}>
                  <StatusViewer status={order.orderStatus} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </AdminTable>
    </AdminTableWrap>
  );
};

export default UserOrderList;
