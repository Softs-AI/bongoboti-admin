import { formatNumber, formatTaka } from "@/Components/ui";
import { getAiResults, MESSENGER_KEY } from "@/services/messengerServices";
import { useQuery } from "@tanstack/react-query";

const duration = (seconds: number) => (seconds < 90 ? `${Math.round(seconds)} s` : `${Math.round(seconds / 60)} min`);

/** What the AI did lately, above the conversations. */
const AiResultsLine = () => {
  const { data } = useQuery([MESSENGER_KEY, "results"], getAiResults, { staleTime: 60_000 });
  if (!data) return null;
  const figures = [
    { label: "Customers", value: formatNumber(data.customers) },
    { label: "Usual answer", value: data.answerSeconds === null ? "None" : duration(data.answerSeconds) },
    { label: "AI orders", value: formatNumber(data.orders), title: `Worth ${formatTaka(data.amount)}` },
  ];
  return (
    <section aria-label={`AI results, last ${data.days} days`} className="mx-4 mt-2 rounded-md border border-line bg-canvas px-3 py-2">
      <p className="m-0 text-xs text-gray-500">Last {data.days} days</p>
      <dl className="m-0 mt-1 grid grid-cols-3 gap-2">
        {figures.map(({ label, value, title }) => (
          <div key={label} title={title}>
            <dt className="truncate text-xs text-gray-500">{label}</dt>
            <dd className="m-0 text-sm font-semibold text-gray-900 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default AiResultsLine;
