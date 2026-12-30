import { Button, formatNumber, formatTaka, Skeleton, StatStrip, type StatItem } from "@/Components/ui";
import { useAssistantOverview } from "@/hooks/useAssistantSettings";
import { ROUTES } from "@/Routes";
import type { AssistantOverview } from "@/services/assistantServices";
import { FiArrowUpRight } from "react-icons/fi";
import AssistantMark from "./AssistantMark";
import { EXAMPLE_PROMPTS } from "./assistantHelpers";

const orders = (count: number) => `${formatNumber(count)}টি অর্ডার`;

/** Only what the server sent: a role that may not see a figure gets no cell for it. */
const figuresOf = (
  { sales, pendingOrders, products, reviewsWaiting }: AssistantOverview,
  onNavigate: (path: string) => void,
): StatItem[] => [
  ...(sales
    ? [
        {
          key: "today",
          label: "আজকের বিক্রি",
          value: formatTaka(sales.today.amount),
          hint: orders(sales.today.orders),
          onClick: () => onNavigate(ROUTES.ORDERS.HOME),
        },
        {
          key: "month",
          label: "এই মাসের বিক্রি",
          value: formatTaka(sales.month.amount),
          hint: orders(sales.month.orders),
          onClick: () => onNavigate(ROUTES.ORDERS.HOME),
        },
      ]
    : []),
  ...(pendingOrders
    ? [
        {
          key: "pending",
          label: "পেন্ডিং অর্ডার",
          value: formatNumber(pendingOrders.count),
          hint: formatTaka(pendingOrders.amount),
          onClick: () => onNavigate(ROUTES.ORDERS.FILTER({ orderStatus: "Pending" })),
        },
      ]
    : []),
  ...(products
    ? [
        {
          key: "stock",
          label: "স্টক কম",
          value: formatNumber(products.low),
          hint: `${formatNumber(products.out)}টির স্টক শেষ`,
          onClick: () => onNavigate(ROUTES.PRODUCTS.FILTER({ stock: "RUNNING LOW" })),
        },
      ]
    : []),
  ...(reviewsWaiting !== undefined
    ? [
        {
          key: "reviews",
          label: "রিভিউ অপেক্ষায়",
          value: formatNumber(reviewsWaiting),
          hint: "অনুমোদন বাকি",
          onClick: () => onNavigate(ROUTES.PRODUCTS.REVIEWS({ status: "pending" })),
        },
      ]
    : []),
];

interface AssistantWelcomeProps {
  /** What the admin asked to be called; "Sir" without one. */
  nickname?: string;
  starters: string[];
  onPick: (prompt: string) => void;
  onNavigate: (path: string) => void;
}

/** An empty chat: a greeting, how the shop stands now, and what to ask first. */
const AssistantWelcome = ({ nickname, starters, onPick, onNavigate }: AssistantWelcomeProps) => {
  const { data, isLoading, isError, isFetching, refetch } = useAssistantOverview();
  const figures = data ? figuresOf(data.overview, onNavigate) : [];
  const partial = isError || data?.incomplete;

  return (
    <div className="space-y-6 @3xl:pt-[4vh]">
      <header className="flex items-start gap-3.5">
        <AssistantMark size="lg" />
        <div className="min-w-0">
          <h2 className="m-0 text-title font-semibold break-words text-gray-900">
            Hello {nickname?.trim() || "Sir"}
          </h2>
          <p className="m-0 mt-1 max-w-xl text-sm text-gray-600">
            আমি Dalal Chat। অর্ডার, প্রোডাক্ট, কাস্টমার বা বিক্রির যেকোনো কাজ বলুন। কিছু বদলানোর আগে
            আপনার অনুমতি নেব।
          </p>
        </div>
      </header>

      <section aria-label="দোকানের এখনকার অবস্থা">
        <h3 className="m-0 mb-2 text-xs font-medium text-gray-500">দোকানের এখনকার অবস্থা</h3>
        {isLoading ? (
          <div role="status" aria-label="Loading the overview">
            <Skeleton className="h-[5.75rem] w-full rounded-lg" />
          </div>
        ) : null}
        {figures.length > 0 ? <StatStrip items={figures} /> : null}
        {partial ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <span>{figures.length > 0 ? "কিছু তথ্য আনা যায়নি।" : "দোকানের তথ্য আনা যায়নি।"}</span>
            <Button size="sm" loading={isFetching} onClick={() => void refetch()}>
              আবার চেষ্টা করুন
            </Button>
          </div>
        ) : null}
      </section>

      <section aria-label="যা জিজ্ঞেস করতে পারেন">
        <h3 className="m-0 mb-2 text-xs font-medium text-gray-500">যা দিয়ে শুরু করতে পারেন</h3>
        <ul className="m-0 grid list-none gap-2 p-0 @2xl:grid-cols-2">
          {(starters.length ? starters : EXAMPLE_PROMPTS).map((prompt) => (
            <li key={prompt} className="mb-0">
              <button
                type="button"
                onClick={() => onPick(prompt)}
                className="group flex h-full w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-left text-sm text-gray-800 transition-colors duration-150 hover:border-brand-300 hover:bg-brand-50"
              >
                <span className="min-w-0 break-words">{prompt}</span>
                <FiArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-gray-400 transition-colors duration-150 group-hover:text-brand-600"
                />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default AssistantWelcome;
