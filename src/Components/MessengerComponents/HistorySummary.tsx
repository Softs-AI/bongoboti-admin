import { Badge, Button } from "@/Components/ui";
import { MessengerTimeline } from "@/Types/messengerTypes";
import { useState } from "react";
import { ProductPicture } from "./HistoryEvent";
import { OUTCOMES } from "./historyWords";

const FIRST = 3;
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Every product the customer cared about and what became of it, above the history. */
const HistorySummary = ({ summary }: { summary: MessengerTimeline["summary"] }) => {
  const [all, setAll] = useState(false);
  const { orders, calls, answered, missed, products } = summary;
  const results = [answered ? `${answered} answered` : "", missed ? `${missed} missed` : ""].filter(Boolean).join(", ");
  return (
    <section aria-label="Overview" className="shrink-0 border-b border-line px-5 py-4">
      <p className="m-0 text-ui text-gray-700">
        <span className="font-semibold text-gray-900">{orders.length ? count(orders.length, "order") : "No order yet"}</span>
        <span aria-hidden> · </span>
        {calls ? `${count(calls, "call")}${results ? ` (${results})` : ""}` : "Not called yet"}
      </p>
      {products.length ? (
        <ul className={`m-0 mt-3 flex list-none flex-col gap-2 p-0 ${all ? "max-h-[35dvh] overflow-y-auto overscroll-contain" : ""}`}>
          {(all ? products : products.slice(0, FIRST)).map((product) => (
            <li key={product.id || product.name} className="m-0 flex items-center gap-2.5">
              <ProductPicture image={product.image} />
              <span title={product.name} className="min-w-0 flex-1 truncate text-ui text-gray-900">
                {product.name}
              </span>
              <Badge tone={OUTCOMES[product.outcome].tone}>{OUTCOMES[product.outcome].label}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 mt-1 text-ui text-gray-500">No product was chosen yet.</p>
      )}
      {products.length > FIRST ? (
        <Button size="sm" variant="ghost" className="mt-2 -ml-2.5" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${products.length} products`}
        </Button>
      ) : null}
    </section>
  );
};

export default HistorySummary;
