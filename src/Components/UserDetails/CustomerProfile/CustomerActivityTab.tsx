import { ROUTES } from "@/Routes";
import { CustomerProfile, CustomerTimelineEvent } from "@/services/adminCustomerProfileServices";
import { ReactNode } from "react";
import { FiActivity, FiAlertTriangle, FiGift, FiShoppingBag, FiStar, FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Card, Empty, Thumb } from "./CustomerProfileParts";
import { formatDate, formatDateTime, taka, timeAgo } from "./customerProfileUtils";

const EVENT_STYLE: Record<CustomerTimelineEvent["type"], { icon: ReactNode; tone: string }> = {
  account: { icon: <FiUser />, tone: "bg-violet-100 text-violet-700" },
  referral: { icon: <FiGift />, tone: "bg-orange-100 text-orange-700" },
  order: { icon: <FiShoppingBag />, tone: "bg-[#f3e2e6] text-[#6b1030]" },
  review: { icon: <FiStar />, tone: "bg-amber-100 text-amber-700" },
  incomplete: { icon: <FiAlertTriangle />, tone: "bg-rose-100 text-rose-700" },
};

export const Timeline = ({ events, limit }: { events: CustomerTimelineEvent[]; limit?: number }) => {
  const list = limit ? events.slice(0, limit) : events;
  if (!list.length) return <Empty>No activity yet.</Empty>;
  return (
    <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-gray-200">
      {list.map((event, i) => {
        const style = EVENT_STYLE[event.type] ?? { icon: <FiActivity />, tone: "bg-gray-100 text-gray-600" };
        return (
          <li key={`${event.type}-${event.at}-${i}`} className="relative flex gap-3">
            <span className={`relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ring-4 ring-white ${style.tone}`}>
              {style.icon}
            </span>
            <div className="min-w-0 pt-1">
              <p className="text-sm font-medium text-gray-800">
                {event.type === "order" && event.ref ? (
                  <Link to={ROUTES.ORDERS.VIEW(event.ref)} target="_blank" className="hover:text-[#8a1538]">
                    {event.title}
                  </Link>
                ) : (
                  event.title
                )}
              </p>
              {event.detail ? <p className="text-xs text-gray-500">{event.detail}</p> : null}
              <p className="mt-0.5 text-[11px] text-gray-400" title={formatDateTime(event.at)}>
                {timeAgo(event.at)} · {formatDate(event.at)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

const CustomerActivityTab = ({ profile }: { profile: CustomerProfile }) => {
  const { activity, timeline } = profile;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <MiniStat label="Reviews" value={activity.reviews.length} />
          <MiniStat label="Wishlist" value={activity.wishlist.length} />
          <MiniStat label="Bongobotika chats" value={activity.bongobotikaChats} />
          <MiniStat label="Left checkout" value={activity.incompleteCheckouts} />
        </div>

        <Card title={`Reviews (${activity.reviews.length})`}>
          {activity.reviews.length ? (
            <ul className="divide-y divide-gray-100">
              {activity.reviews.map((r) => (
                <li key={r._id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Thumb src={r.product?.image} alt={r.product?.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-gray-800">{r.product?.name ?? "Deleted product"}</p>
                      <span className="text-xs text-amber-500">{"★".repeat(Math.round(r.rating))}</span>
                      {!r.isApproved ? (
                        <span className="rounded bg-amber-50 px-1.5 text-[10px] font-semibold text-amber-700">Pending</span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">{r.message}</p>
                    <p className="mt-0.5 text-[11px] text-gray-400">{formatDate(r.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No reviews written.</Empty>
          )}
        </Card>

        <div className="grid gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          <Card title={`In cart now (${activity.cart.length})`}>
            <ProductList
              items={activity.cart.map((c) => ({ product: c.product, meta: `Qty ${c.quantity} · ${timeAgo(c.updatedAt)}` }))}
              empty="Cart is empty."
            />
          </Card>
          <Card title={`Wishlist (${activity.wishlist.length})`}>
            <ProductList
              items={activity.wishlist.map((w) => ({ product: w.product, meta: `Added ${timeAgo(w.addedAt)}` }))}
              empty="Nothing saved."
            />
          </Card>
        </div>
      </div>

      <Card title="Full history">
        <Timeline events={timeline} />
      </Card>
    </div>
  );
};

const MiniStat = ({ label, value }: { label: string; value: number }) => (
  <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
    <p className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">{label}</p>
    <p className="mt-1 text-lg font-bold text-gray-900 tabular-nums">{value}</p>
  </div>
);

const ProductList = ({
  items,
  empty,
}: {
  items: { product: CustomerProfile["activity"]["cart"][number]["product"]; meta: string }[];
  empty: string;
}) =>
  items.length ? (
    <ul className="space-y-2.5">
      {items.map(({ product, meta }) => (
        <li key={product._id} className="flex items-center gap-3">
          <Thumb src={product.image} alt={product.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-gray-800">{product.name}</p>
            <p className="text-[11px] text-gray-500">
              {taka(product.discountPrice)} · {meta}
              {!product.isAvailable ? <span className="ml-1 text-rose-500">· out of stock</span> : null}
            </p>
          </div>
        </li>
      ))}
    </ul>
  ) : (
    <Empty>{empty}</Empty>
  );

export default CustomerActivityTab;
