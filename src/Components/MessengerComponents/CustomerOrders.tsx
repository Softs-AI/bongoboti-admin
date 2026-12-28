import {
  Badge,
  buttonClass,
  Drawer,
  EmptyState,
  ErrorState,
  formatDayTime,
  formatNumber,
  formatTaka,
  Skeleton,
  StatStrip,
  StatusBadge,
  Thumb,
} from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { getMessengerCustomerOrders, MESSENGER_KEY } from "@/services/messengerServices";
import { MessengerCustomerOrders } from "@/Types/messengerTypes";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { Link } from "react-router-dom";

/** The roles that can open Customers in the menu. */
const CUSTOMER_ROLES = ["super-admin", "admin", "biller"];

const Orders = ({ data }: { data: MessengerCustomerOrders }) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { counts, orders, hasDraft, likely, userId } = data;
  return (
    <div className="space-y-5">
      {hasDraft || likely ? (
        <div className="flex items-start gap-3">
          <Badge tone={hasDraft ? "info" : "success"}>{hasDraft ? "Order half done" : "About to order"}</Badge>
          <p className="m-0 min-w-0 flex-1 text-ui text-gray-700">
            {hasDraft ? "The draft above the chat still has to become an order." : "The AI reads in the chat that they are close to ordering."}
          </p>
        </div>
      ) : null}
      {counts.total ? (
        <>
          <StatStrip
            // A side panel is narrow on any screen.
            className="[&>div]:grid-cols-3!"
            items={[
              { key: "total", label: "Orders", value: formatNumber(counts.total) },
              { key: "pending", label: "Pending", value: formatNumber(counts.pending) },
              { key: "progress", label: "On the way", value: formatNumber(counts.progress), hint: "Confirmed or sent" },
              { key: "delivered", label: "Delivered", value: formatNumber(counts.delivered), hint: formatTaka(counts.deliveredAmount) },
              { key: "lost", label: "Cancelled", value: formatNumber(counts.lost), hint: "Or returned" },
              { key: "open", label: "To deliver", value: formatTaka(counts.openAmount) },
            ]}
          />
          <ul className="m-0 list-none divide-y divide-line p-0">
            {orders.map((order) => (
              <li key={order.orderId} className="m-0 py-3 first:pt-0">
                <div className="flex items-center justify-between gap-3">
                  <Link to={ROUTES.ORDERS.VIEW(order.orderId)} className="text-ui font-semibold text-brand-600 hover:underline">
                    {order.orderId}
                  </Link>
                  <StatusBadge status={order.status} />
                </div>
                <p className="m-0 mt-0.5 text-xs text-gray-500">
                  {formatDayTime(order.createdAt)}
                  {order.here ? "" : ", not from this chat: same mobile number"}
                </p>
                <ul className="m-0 mt-2 list-none space-y-1.5 p-0">
                  {order.items.map((item, index) => (
                    <li key={index} className="m-0 flex items-center gap-2.5">
                      <Thumb src={item.image} className="size-8" />
                      <span title={item.name} className="min-w-0 flex-1 truncate text-ui text-gray-900">
                        {item.name}
                      </span>
                      <span className="text-ui text-gray-500 tabular-nums">× {item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center justify-between gap-3 text-ui">
                  <span className="text-xs text-gray-500">
                    {order.courier}
                    {/^https?:\/\//.test(order.trackingUrl) ? (
                      <>
                        {" "}
                        <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                          Track parcel
                        </a>
                      </>
                    ) : null}
                  </span>
                  <span className="font-semibold text-gray-900 tabular-nums">{formatTaka(order.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState title="No orders yet" message="Orders made from this chat appear here." />
      )}
      {userId && CUSTOMER_ROLES.includes(userDetails?.role ?? "") ? (
        <Link to={ROUTES.USERS.VIEW(userId)} className={buttonClass("secondary", "md", "w-full")}>
          Open customer page
        </Link>
      ) : null}
    </div>
  );
};

const Body = ({ id }: { id: string }) => {
  const { data, isError, refetch } = useQuery({
    queryKey: [MESSENGER_KEY, "orders", id],
    queryFn: () => getMessengerCustomerOrders(id),
  });
  if (data) return <Orders data={data} />;
  return isError ? (
    <ErrorState message="The orders could not be loaded." onRetry={() => void refetch()} />
  ) : (
    <div role="status" aria-label="Loading" className="space-y-4">
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  );
};

/** How many orders a Messenger customer made and where each one is, in a panel from the side. */
const CustomerOrders = ({ id, name, open, onClose }: { id: string; name: string; open: boolean; onClose: () => void }) => (
  <Drawer open={open} onClose={onClose} title="Orders" description={name}>
    <Body id={id} />
  </Drawer>
);

export default CustomerOrders;
