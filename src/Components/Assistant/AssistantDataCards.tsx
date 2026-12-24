import { Badge, formatNumber, formatTaka, StatusBadge } from "@/Components/ui";
import { BarChart } from "@/Components/ui/charts";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import type {
  AssistantCard,
  AssistantCustomerCard,
  AssistantOrderCard,
  AssistantProductCard,
  AssistantSalesFigure,
} from "@/services/assistantServices";
import type { ReactNode } from "react";
import { FiArrowDown, FiArrowRight, FiArrowUp, FiImage } from "react-icons/fi";
import { Link } from "react-router-dom";
import { percentText, plural } from "./assistantHelpers";

const LINK = "font-medium text-brand-600 hover:text-brand-700";
const LIST = "m-0 list-none divide-y divide-line p-0";
const ROW = "mb-0 flex items-start justify-between gap-4 px-4 py-2.5 text-sm";

const imageUrl = (image: string) =>
  /^https?:\/\//.test(image) ? image : `${AWS_IMAGE_URL}/${image}`;

const dateText = (iso?: string) => {
  const at = iso ? new Date(iso) : null;
  if (!at || Number.isNaN(at.getTime())) return "";
  return at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

const joined = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(" · ");

const Panel = ({
  title,
  note,
  to,
  linkLabel = "See all",
  children,
}: {
  title: string;
  note?: string;
  to?: string;
  linkLabel?: string;
  children: ReactNode;
}) => (
  <section className="mt-3 overflow-hidden rounded-lg border border-line bg-surface shadow-panel">
    <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
      <h3 className="min-w-0 truncate text-sm font-semibold text-gray-900">
        {title}
        {note ? <span className="ml-2 font-normal text-gray-500">{note}</span> : null}
      </h3>
      {to ? (
        <Link to={to} className={`inline-flex shrink-0 items-center gap-1 text-xs ${LINK}`}>
          {linkLabel} <FiArrowRight aria-hidden className="size-3" />
        </Link>
      ) : null}
    </header>
    {children}
  </section>
);

const Thumb = ({ src }: { src?: string }) =>
  src ? (
    <img
      src={imageUrl(src)}
      alt=""
      loading="lazy"
      className="h-14 w-11 shrink-0 rounded-md bg-gray-100 object-cover"
    />
  ) : (
    <span className="grid h-14 w-11 shrink-0 place-items-center rounded-md bg-gray-100 text-gray-400">
      <FiImage aria-hidden className="size-4" />
    </span>
  );

const OrderRow = ({ order }: { order: AssistantOrderCard }) => (
  <li className={ROW}>
    <div className="min-w-0">
      <Link to={ROUTES.ORDERS.VIEW(order.orderNo)} className={LINK}>
        {order.orderNo}
      </Link>
      <p className="m-0 truncate text-gray-900">{order.name}</p>
      <p className="m-0 text-xs text-gray-500">
        {joined(order.phone, order.district, dateText(order.at))}
      </p>
    </div>
    <div className="shrink-0 text-right">
      <p className="m-0 font-medium text-gray-900 tabular-nums">{formatTaka(order.total)}</p>
      <p className="m-0 mb-1 text-xs text-gray-500 tabular-nums">
        {order.due ? `Due ${formatTaka(order.due)}` : order.payment}
      </p>
      <StatusBadge status={order.status} />
    </div>
  </li>
);

const CustomerRow = ({ customer }: { customer: AssistantCustomerCard }) => (
  <li className={ROW}>
    <div className="min-w-0">
      <Link to={ROUTES.USERS.VIEW(customer.id)} className={LINK}>
        {customer.name}
      </Link>
      <p className="m-0 text-xs text-gray-500">{joined(customer.phone, customer.district)}</p>
    </div>
    <div className="shrink-0 text-right tabular-nums">
      <p className="m-0 font-medium text-gray-900">{formatTaka(customer.spent)}</p>
      <p className="m-0 text-xs text-gray-500">
        {joined(plural(customer.orders, "order"), `${customer.delivered} delivered`)}
      </p>
    </div>
  </li>
);

const FIGURE_LABELS: Record<string, string> = {
  revenue: "Order value",
  orders: "Orders",
  averageOrderValue: "Average order",
  delivered: "Delivered",
  cancelled: "Cancelled",
  pending: "Pending",
  profit: "Profit on delivered",
  today: "Today",
  thisWeek: "This week",
  thisMonth: "This month",
};

const Figure = ({ figure }: { figure: AssistantSalesFigure }) => {
  const { change } = figure;
  // More cancelled orders is the one rise that is bad news.
  const good = change !== undefined && (figure.key === "cancelled" ? change < 0 : change > 0);
  return (
    <div className="px-4 py-3">
      <p className="m-0 text-xs text-gray-500">{FIGURE_LABELS[figure.key] ?? figure.key}</p>
      <p className="m-0 mt-0.5 text-base font-semibold text-gray-900 tabular-nums">
        {figure.money ? formatTaka(figure.value) : formatNumber(figure.value)}
      </p>
      {figure.orders !== undefined ? (
        <p className="m-0 text-xs text-gray-500">{plural(figure.orders, "order")}</p>
      ) : null}
      {change ? (
        <p
          className={`m-0 inline-flex items-center gap-0.5 text-xs ${good ? "text-emerald-700" : "text-red-700"}`}
        >
          {change > 0 ? (
            <FiArrowUp aria-hidden className="size-3" />
          ) : (
            <FiArrowDown aria-hidden className="size-3" />
          )}
          <span className="sr-only">{change > 0 ? "Up" : "Down"}</span>
          {percentText(change)}
        </p>
      ) : null}
    </div>
  );
};

const DataCard = ({ card }: { card: AssistantCard }) => {
  switch (card.kind) {
    case "orders":
      return (
        <Panel
          title={card.status ? `${card.status} orders` : "Orders"}
          note={card.total !== undefined ? `${card.items.length} of ${formatNumber(card.total)}` : undefined}
          to={ROUTES.ORDERS.FILTER({ orderStatus: card.status })}
        >
          <ul className={LIST}>
            {card.items.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </Panel>
      );

    case "order": {
      const { order } = card;
      const amounts: [string, number | undefined][] = [
        ["Subtotal", order.subtotal],
        ["Delivery", order.deliveryCharge],
        ["Discount", order.discount ? -order.discount : undefined],
        ["Total", order.total],
        ["Paid", order.paid],
        ["Due", order.due],
      ];
      return (
        <Panel title={order.orderNo} to={ROUTES.ORDERS.VIEW(order.orderNo)} linkLabel="Open order">
          <div className="flex items-start justify-between gap-4 px-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="m-0 font-medium text-gray-900">{order.name}</p>
              <p className="m-0 text-gray-600">{order.phone}</p>
              <p className="m-0 text-gray-600">{[order.address, order.district].filter(Boolean).join(", ")}</p>
              <p className="m-0 mt-1 text-xs text-gray-500">
                {joined(dateText(order.at), order.payment, order.courier, order.tracking)}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <ul className={`${LIST} border-t border-line`}>
            {order.lines.map((line, index) => (
              <li key={`${line.name}-${index}`} className={ROW}>
                <div className="flex min-w-0 items-center gap-3">
                  <Thumb src={line.image} />
                  <div className="min-w-0">
                    <p className="m-0 text-gray-900">{line.name}</p>
                    <p className="m-0 text-xs text-gray-500">
                      {joined(line.variantLabel, `Qty ${line.quantity}`)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-gray-900 tabular-nums">{formatTaka(line.price)}</span>
              </li>
            ))}
          </ul>
          <dl className="m-0 space-y-1 border-t border-line px-4 py-3 text-sm">
            {amounts.map(([label, value]) =>
              value === undefined ? null : (
                <div key={label} className="flex justify-between">
                  <dt className="font-normal text-gray-500">{label}</dt>
                  <dd className="m-0 text-gray-900 tabular-nums">{formatTaka(value)}</dd>
                </div>
              ),
            )}
          </dl>
        </Panel>
      );
    }

    case "customers":
      return (
        <Panel
          title="Customers"
          note={card.total !== undefined ? `${card.items.length} of ${formatNumber(card.total)}` : undefined}
          to={ROUTES.USERS.HOME}
        >
          <ul className={LIST}>
            {card.items.map((customer) => (
              <CustomerRow key={customer.id} customer={customer} />
            ))}
          </ul>
        </Panel>
      );

    case "customer":
      return (
        <Panel title="Customer" to={ROUTES.USERS.VIEW(card.customer.id)} linkLabel="Open profile">
          <ul className={LIST}>
            <CustomerRow customer={card.customer} />
          </ul>
          {card.favourites.length > 0 ? (
            <p className="m-0 border-t border-line px-4 py-2.5 text-sm text-gray-700">
              <span className="text-gray-500">Buys: </span>
              {card.favourites.map((f) => `${f.name} (${f.quantity})`).join(", ")}
            </p>
          ) : null}
          {card.recent.length > 0 ? (
            <ul className={`${LIST} border-t border-line`}>
              {card.recent.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </ul>
          ) : null}
        </Panel>
      );

    case "sales": {
      const days = card.period.startsWith("days:") ? card.period.slice(5) : "";
      return (
        <Panel
          title={days ? `Sales, last ${days} days` : "Sales now"}
          note={days ? `against the ${days} days before` : undefined}
        >
          <div className="grid grid-cols-2 divide-line @lg:grid-cols-4">
            {card.figures.map((figure) => (
              <Figure key={figure.key} figure={figure} />
            ))}
          </div>
          {card.trend.length > 1 ? (
            <div className="border-t border-line px-2 pt-3">
              <BarChart
                label="Order value by day"
                categories={card.trend.map((day) => day.label)}
                series={[{ name: "Order value", data: card.trend.map((day) => day.revenue) }]}
                format="taka"
                height={220}
              />
            </div>
          ) : null}
        </Panel>
      );
    }

    case "statuses":
      return (
        <Panel title="Orders by status" to={ROUTES.ORDERS.HOME}>
          <ul className={LIST}>
            {card.items.map((item) => (
              <li key={item.status} className={ROW}>
                <Link to={ROUTES.ORDERS.FILTER({ orderStatus: item.status })}>
                  <StatusBadge status={item.status} />
                </Link>
                <span className="text-gray-900 tabular-nums">
                  {plural(item.count, "order")}
                  <span className="ml-3 text-gray-500">{formatTaka(item.amount)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      );

    case "best_sellers":
      return (
        <Panel title="Best sellers" note={`last ${card.days} days`} to={ROUTES.PRODUCT_WISE_SALES} linkLabel="Full report">
          <ol className={LIST}>
            {card.items.map((item, index) => (
              <li key={`${item.code ?? item.name}-${index}`} className={ROW}>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-4 shrink-0 text-right text-gray-500 tabular-nums">{index + 1}</span>
                  <Thumb src={item.image} />
                  <div className="min-w-0">
                    <p className="m-0 text-gray-900">{item.name}</p>
                    <p className="m-0 text-xs text-gray-500">{item.code}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="m-0 font-medium text-gray-900">{formatNumber(item.quantity)} sold</p>
                  <p className="m-0 text-xs text-gray-500">{formatTaka(item.revenue)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      );

    case "carts":
      return (
        <Panel
          title="Incomplete orders"
          note={card.total !== undefined ? `${card.items.length} of ${formatNumber(card.total)}` : undefined}
          to={ROUTES.ORDERS.INCOMPLETE({})}
        >
          <ul className={LIST}>
            {card.items.map((cart) => (
              <li key={cart.id} className={ROW}>
                <div className="min-w-0">
                  <p className="m-0 font-medium text-gray-900">{cart.name}</p>
                  <p className="m-0 text-xs text-gray-500">{joined(cart.phone, dateText(cart.at))}</p>
                  <p className="m-0 truncate text-xs text-gray-500">{cart.products.join(", ")}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="m-0 mb-1 text-gray-900 tabular-nums">{formatTaka(cart.value)}</p>
                  <StatusBadge status={cart.status} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      );

    case "coupons":
      return (
        <Panel title="Coupons" to={ROUTES.COUPON_CODES}>
          <ul className={LIST}>
            {card.items.map((coupon) => (
              <li key={coupon.code} className={ROW}>
                <div>
                  <p className="m-0 font-medium text-gray-900">{coupon.code}</p>
                  <p className="m-0 text-xs text-gray-500">
                    {joined(
                      coupon.minimum ? `Minimum ${formatTaka(coupon.minimum)}` : "No minimum",
                      coupon.expiry && `Until ${dateText(coupon.expiry)}`,
                    )}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="m-0 mb-1 text-gray-900 tabular-nums">
                    {/percent/i.test(coupon.type ?? "")
                      ? `${coupon.amount}% off`
                      : `${formatTaka(coupon.amount)} off`}
                  </p>
                  {coupon.status ? (
                    <Badge dot tone={coupon.status === "active" ? "success" : "neutral"}>
                      {coupon.status === "active" ? "Active" : "Expired"}
                    </Badge>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      );
  }
};

export const AssistantDataCards = ({ cards }: { cards: AssistantCard[] }) => (
  <>
    {cards.map((card, index) => (
      <DataCard key={`${card.kind}-${index}`} card={card} />
    ))}
  </>
);

export const AssistantProductCards = ({ products }: { products: AssistantProductCard[] }) => (
  <Panel title={products.length === 1 ? "Product" : "Products"} to={ROUTES.PRODUCTS.HOME}>
    <ul className={LIST}>
      {products.map((product) => {
        const reduced =
          product.discountPrice !== undefined &&
          product.price !== undefined &&
          product.discountPrice < product.price;
        return (
          <li key={product.id} className={ROW}>
            <div className="flex min-w-0 items-center gap-3">
              <Thumb src={product.image} />
              <div className="min-w-0">
                {product.productCode ? (
                  <Link to={ROUTES.PRODUCTS.EDIT(product.productCode)} className={LINK}>
                    {product.name}
                  </Link>
                ) : (
                  <span className="font-medium text-gray-900">{product.name}</span>
                )}
                <p className="m-0 text-xs text-gray-500">
                  {joined(product.productCode, product.category)}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <p className="m-0 font-medium text-gray-900">
                {formatTaka(reduced ? product.discountPrice : product.price)}
              </p>
              {reduced ? (
                <p className="m-0 text-xs text-gray-500 line-through">{formatTaka(product.price)}</p>
              ) : null}
              {product.stock !== undefined ? (
                <p
                  className={`m-0 text-xs ${product.stock <= 0 ? "text-red-700" : product.stock < 5 ? "text-amber-800" : "text-gray-500"}`}
                >
                  {product.stock <= 0 ? "Out of stock" : `${formatNumber(product.stock)} in stock`}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  </Panel>
);
