import { formatNumber, formatTaka } from "@/Components/ui";
import { getAiResults, MESSENGER_KEY } from "@/services/messengerServices";
import { useQuery } from "@tanstack/react-query";
import { formatDuration } from "./messengerUtils";

/** What the AI did lately, above the conversations. */
const AiResultsLine = () => {
  const { data } = useQuery([MESSENGER_KEY, "results"], getAiResults, { staleTime: 60_000 });
  if (!data) return null;
  const figures = [
    { label: "Customers who wrote", value: formatNumber(data.customers) },
    { label: "AI usually replies in", value: data.answerSeconds === null ? "No replies yet" : formatDuration(data.answerSeconds) },
    {
      label: "Orders taken by AI",
      value: data.orders ? `${formatNumber(data.orders)} (${formatTaka(data.amount)})` : "None yet",
    },
  ];
  return (
    <section aria-label={`Messenger, last ${data.days} days`} className="mx-3 mt-3 rounded-md border border-line bg-canvas px-3 py-2.5">
      <h2 className="m-0 text-xs font-semibold text-gray-900">Last {data.days} days</h2>
      <dl className="m-0 mt-1.5 space-y-1">
        {figures.map(({ label, value }) => (
          <div key={label} className="flex items-baseline justify-between gap-3 text-ui">
            <dt className="min-w-0 truncate text-gray-600">{label}</dt>
            <dd className="m-0 shrink-0 font-semibold text-gray-900 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default AiResultsLine;
