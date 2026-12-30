import { formatDayTime, formatTaka, formatTimeOfDay, Tone } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { TimelineEvent, TimelineItem } from "@/Types/messengerTypes";
import { FiImage } from "react-icons/fi";
import { Link } from "react-router-dom";
import { wordsFor } from "./historyWords";
import { imageUrl } from "./messengerUtils";

const ICON_TONES: Record<Tone, string> = {
  neutral: "bg-gray-100 text-gray-600",
  brand: "bg-brand-100 text-brand-700",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-blue-50 text-blue-700",
};

export const ProductPicture = ({ image }: { image: string }) => (
  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md bg-gray-100 text-gray-400">
    {image ? <img src={imageUrl(image)} alt="" loading="lazy" className="size-full object-cover" /> : <FiImage aria-hidden className="size-4" />}
  </span>
);

const Items = ({ items, removed = false }: { items: TimelineItem[]; removed?: boolean }) => (
  <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
    {items.map((item, index) => (
      <li key={`${item.id}-${index}`} className={`m-0 flex items-center gap-2.5 ${removed ? "opacity-60" : ""}`}>
        <ProductPicture image={item.image} />
        <span className="min-w-0 flex-1 text-ui text-gray-700">
          <span className={`line-clamp-2 wrap-anywhere ${removed ? "line-through" : ""}`}>
            {removed ? <span className="sr-only">Removed: </span> : null}
            {item.name}
          </span>
        </span>
        <span className="shrink-0 text-xs text-gray-500 tabular-nums">
          {item.quantity ? `${item.quantity} × ` : ""}
          {formatTaka(item.price)}
        </span>
      </li>
    ))}
  </ul>
);

/** The AI shows many, so only their pictures; the names come on hover. */
const Shown = ({ items }: { items: TimelineItem[] }) => (
  <ul className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
    {items.map((item, index) => (
      <li key={`${item.id}-${index}`} title={`${item.name}, ${formatTaka(item.price)}`} className="m-0">
        <ProductPicture image={item.image} />
        <span className="sr-only">{item.name}</span>
      </li>
    ))}
  </ul>
);

/** One thing the customer did, or that happened to their order. */
const HistoryEvent = ({ event, last }: { event: TimelineEvent; last: boolean }) => {
  const { title, icon, tone, detail } = wordsFor(event);
  return (
    <li className="relative m-0 flex gap-3 pb-5">
      {last ? null : <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-line" />}
      <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full [&>svg]:size-4 ${ICON_TONES[tone]}`}>
        {icon}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="m-0 min-w-0 text-sm font-medium wrap-anywhere text-gray-900">{title}</p>
          <time dateTime={event.at} title={formatDayTime(event.at)} className="shrink-0 text-xs text-gray-500 tabular-nums">
            {formatTimeOfDay(event.at)}
          </time>
        </div>
        {event.orderNumber ? (
          <Link to={ROUTES.ORDERS.VIEW(event.orderNumber)} className="text-xs font-medium text-brand-600 hover:underline">
            {event.orderNumber}
          </Link>
        ) : null}
        {detail ? <p className="m-0 mt-0.5 line-clamp-4 text-ui wrap-anywhere text-gray-500">{detail}</p> : null}
        {event.items ? event.kind === "shown" ? <Shown items={event.items} /> : <Items items={event.items} /> : null}
        {event.removed ? <Items items={event.removed} removed /> : null}
        {event.total ? (
          <p className="m-0 mt-2 text-ui text-gray-500">
            Total with delivery <span className="font-semibold text-gray-900 tabular-nums">{formatTaka(event.total)}</span>
          </p>
        ) : null}
      </div>
    </li>
  );
};

export default HistoryEvent;
