import { Badge, Panel, StatStrip, Thumb,
  formatTaka,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { CustomerProfile, CustomerTimelineEvent } from "@/services/adminCustomerProfileServices";
import { ReactNode } from "react";
import { FiActivity, FiAlertTriangle, FiGift, FiShoppingBag, FiStar, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Empty } from "./CustomerProfileParts";
import { formatDate, formatDateTime, imageUrl, timeAgo } from "./customerProfileUtils";

const EVENT_ICONS: Record<CustomerTimelineEvent["type"], ReactNode> = {
  account: <FiUser />,
  referral: <FiGift />,
  order: <FiShoppingBag />,
  review: <FiStar />,
  incomplete: <FiAlertTriangle className="text-amber-700" />,
};

export const Timeline = ({ events, limit }: { events: CustomerTimelineEvent[]; limit?: number }) => {
  const list = limit ? events.slice(0, limit) : events;
  if (!list.length) return <Empty>No activity yet.</Empty>;
  return (
    <ol className="m-0 list-none p-0 flex flex-col gap-4">
      {list.map((event, i) => (
          <li key={`${event.type}-${event.at}-${i}`} className="m-0 flex gap-3">
            <span aria-hidden className="mt-1 shrink-0 text-sm text-gray-500">
              {EVENT_ICONS[event.type] ?? <FiActivity />}
            </span>
            <div className="min-w-0">
              <p className="text-ui font-medium text-gray-900">
                {event.type === "order" && event.ref ? (
                  <Link to={ROUTES.ORDERS.VIEW(event.ref)} target="_blank" className="hover:text-brand-600 hover:underline">
                    {event.title}
                  </Link>
                ) : (
                  event.title
                )}
              </p>
              {event.detail ? <p className="text-xs text-gray-500">{event.detail}</p> : null}
              <p className="text-xs text-gray-500" title={formatDateTime(event.at)}>
                {formatDate(event.at)}, {timeAgo(event.at)}
              </p>
            </div>
          </li>
      ))}
    </ol>
  );
};

const CustomerActivityTab = ({ profile }: { profile: CustomerProfile }) => {
  const { activity, timeline } = profile;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-5">
        <StatStrip
          items={[
            { key: "reviews", label: "Reviews", value: activity.reviews.length },
            { key: "wishlist", label: "Wishlist", value: activity.wishlist.length },
            { key: "chats", label: "Bongobotika chats", value: activity.bongobotikaChats },
            { key: "checkout", label: "Left checkout", value: activity.incompleteCheckouts },
          ]}
        />

        <Panel title={`Reviews (${activity.reviews.length})`}>
          {activity.reviews.length ? (
            <ul className="m-0 list-none p-0 divide-y divide-line">
              {activity.reviews.map((r) => (
                <li key={r._id} className="m-0 flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Thumb src={imageUrl(r.product?.image)} title={r.product?.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-ui font-medium text-gray-900">{r.product?.name ?? "Deleted product"}</p>
                      <span className="text-xs text-gray-600 tabular-nums">{r.rating} of 5</span>
                      {!r.isApproved ? (
                        <Badge tone="warning">Pending</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-ui text-gray-600">{r.message}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{formatDate(r.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No reviews written.</Empty>
          )}
        </Panel>

        <div className="grid gap-5 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          <Panel title={`In cart now (${activity.cart.length})`}>
            <ProductList
              items={activity.cart.map((c) => ({ product: c.product, meta: `Qty ${c.quantity}, ${timeAgo(c.updatedAt)}` }))}
              empty="Cart is empty."
            />
          </Panel>
          <Panel title={`Wishlist (${activity.wishlist.length})`}>
            <ProductList
              items={activity.wishlist.map((w) => ({ product: w.product, meta: `Added ${timeAgo(w.addedAt)}` }))}
              empty="Nothing saved."
            />
          </Panel>
        </div>
      </div>

      <Panel title="Full history">
        <Timeline events={timeline} />
      </Panel>
    </div>
  );
};

const ProductList = ({
  items,
  empty,
}: {
  items: { product: CustomerProfile["activity"]["cart"][number]["product"]; meta: string }[];
  empty: string;
}) =>
  items.length ? (
    <ul className="m-0 list-none p-0 flex flex-col gap-2.5">
      {items.map(({ product, meta }) => (
        <li key={product._id} className="m-0 flex items-center gap-3">
          <Thumb src={imageUrl(product.image)} title={product.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui font-medium text-gray-900">{product.name}</p>
            <p className="text-xs text-gray-500">
              {formatTaka(product.discountPrice)}, {meta}
              {!product.isAvailable ? <span className="ml-1.5 font-medium text-red-700">Out of stock</span> : null}
            </p>
          </div>
        </li>
      ))}
    </ul>
  ) : (
    <Empty>{empty}</Empty>
  );

export default CustomerActivityTab;
