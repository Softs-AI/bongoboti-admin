import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  formatDayTime,
  formatNumber,
  NumberField,
  Progress,
  Segmented,
  Skeleton,
} from "@/Components/ui";
import { BarChart, ChartSkeleton, formatCompact } from "@/Components/ui/charts";
import {
  setAssistantBudget,
  testAssistantConnection,
  type AssistantUsage,
} from "@/services/assistantServices";
import { assistantUsageQuery } from "@/hooks/useAssistantSettings";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { errorText } from "./errorText";
import { SectionTitle } from "./shared";
import { dayLabel, formatUsd, problemText, seconds, toolLabel, weekday } from "./usageText";

const PERIODS = [
  { value: "1", label: "Today" },
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

const GOOGLE_PAGES = [
  { label: "Usage", href: "https://aistudio.google.com/usage" },
  { label: "Limits", href: "https://aistudio.google.com/rate-limit" },
  { label: "Billing", href: "https://aistudio.google.com/billing" },
];

/** Name and detail, a bar, and the figure: every list on this page reads the same. */
const MeterRow = ({
  label,
  detail,
  share,
  value,
}: {
  label: string;
  detail?: ReactNode;
  /** 0 to 100 */
  share: number;
  value: ReactNode;
}) => (
  <li className="m-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 py-3 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem]">
    <div className="min-w-0">
      <p className="m-0 text-sm font-medium break-words text-gray-900">{label}</p>
      {detail ? <p className="m-0 mt-0.5 text-xs text-gray-500 tabular-nums">{detail}</p> : null}
    </div>
    <Progress hideLabel label={label} value={share} className="col-span-2 row-start-2 @2xl:col-span-1 @2xl:row-start-auto" />
    <p className="m-0 text-right text-sm text-gray-700 tabular-nums">{value}</p>
  </li>
);

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line pt-5">
    <h4 className="m-0 text-sm font-semibold text-gray-900">{title}</h4>
    {children}
  </section>
);

const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

/** This month against the shop's own budget, with a mark for how far the month is. */
const MonthBudget = ({ month, onSaved }: { month: AssistantUsage["month"]; onSaved: () => void }) => {
  const { costUsd, budgetUsd, day, days } = month;
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const save = useMutation({
    mutationFn: setAssistantBudget,
    onSuccess: () => {
      setEditing(false);
      onSaved();
    },
    // Shown in place; without this the app adds a general error toast.
    onError: () => undefined,
  });
  const share = budgetUsd ? percent(costUsd, budgetUsd) : 0;
  const now = percent(day, days);
  const wanted = Number(amount);

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <p className="m-0 text-sm font-medium text-gray-900">This month</p>
          <p className="m-0 mt-0.5 text-xs text-gray-500">
            Estimated at Google's paid price. Free tier use costs nothing.
          </p>
        </div>
        <p className="m-0 text-sm text-gray-700 tabular-nums">
          <span className="text-xl font-semibold text-gray-900">{formatUsd(costUsd)}</span>
          {budgetUsd ? ` of $${budgetUsd.toFixed(2)}` : ""}
        </p>
      </div>
      {budgetUsd ? (
        <div className="mt-3">
          <div className="relative">
            <Progress
              hideLabel
              label={`${Math.round(share)}% of this month's budget used`}
              value={share}
              tone={share >= 100 ? "danger" : share >= 80 ? "warning" : "brand"}
            />
            <span aria-hidden className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-gray-900" style={{ left: `calc(${now}% - 1px)` }} />
          </div>
          <div className="mt-2 flex justify-between gap-4 text-xs text-gray-500 tabular-nums">
            <span className={share >= 100 ? "font-medium text-red-700" : ""}>
              {share >= 100 ? "Over budget. Dalal Chat keeps working." : `${Math.round(share)}% used`}
            </span>
            <span>
              Now: day {day} of {days}
            </span>
          </div>
        </div>
      ) : null}
      {editing ? (
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (wanted > 0) save.mutate(wanted);
          }}
        >
          <NumberField
            autoFocus
            label="Monthly budget in US dollars"
            leading="$"
            min={0.01}
            step="any"
            value={amount}
            error={save.isError ? errorText(save.error) : ""}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Button type="submit" variant="primary" loading={save.isLoading} disabled={!(wanted > 0)}>
            Save budget
          </Button>
          <Button onClick={() => setEditing(false)}>Cancel</Button>
        </form>
      ) : (
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              setAmount(budgetUsd ? String(budgetUsd) : "");
              save.reset();
              setEditing(true);
            }}
          >
            {budgetUsd ? "Change budget" : "Set a monthly budget"}
          </Button>
          {budgetUsd ? (
            <Button size="sm" variant="ghost" loading={save.isLoading} onClick={() => save.mutate(null)}>
              Remove
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
};

const Figures = ({ usage, drawChart }: { usage: AssistantUsage; drawChart: boolean }) => {
  const { totals, byDay, byModel, byAdmin, tools, problems } = usage;
  const tokens = totals.inputTokens + totals.outputTokens;
  const tokensOf = (row: { inputTokens: number; outputTokens: number }) => row.inputTokens + row.outputTokens;
  const adminTokens = byAdmin.reduce((sum, row) => sum + tokensOf(row), 0);
  const runs = tools.reduce((sum, row) => sum + row.count, 0);

  if (!totals.requests && !totals.questions) {
    return <EmptyState title="Nothing used in this period" message="Figures appear here after the next message to Dalal Chat." />;
  }

  const facts = [
    { label: "Est. cost", value: formatUsd(totals.costUsd), hint: totals.unpriced ? "Some models have no known price" : "" },
    { label: "Messages", value: formatNumber(totals.questions), hint: totals.questions ? `${seconds(totals.averageReplyMs)} per reply` : "" },
    { label: "Requests", value: formatNumber(totals.requests), hint: `${formatNumber(totals.failed)} failed` },
    { label: "Tokens", value: formatNumber(tokens), hint: `${formatNumber(totals.inputTokens)} in, ${formatNumber(totals.outputTokens)} out` },
  ];

  return (
    <div className="flex flex-col gap-5">
      <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 @2xl:grid-cols-4">
        {facts.map(({ label, value, hint }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="m-0 mt-0.5 text-lg font-semibold break-words text-gray-900 tabular-nums">{value}</dd>
            {hint ? <dd className="m-0 text-xs text-gray-500 tabular-nums">{hint}</dd> : null}
          </div>
        ))}
      </dl>
      {usage.days > 1 ? (
        <Block title="Tokens per day">
          {drawChart ? (
          <BarChart
            label="Tokens per day"
            height={220}
            categories={byDay.map(({ day }) => (usage.days === 7 ? weekday(day) : dayLabel(day)))}
            tooltipTitle={(index) => dayLabel(byDay[index].day)}
            format={formatCompact}
            series={[
              { name: "Sent to Gemini", data: byDay.map((row) => row.inputTokens) },
              { name: "Written by Gemini", data: byDay.map((row) => row.outputTokens) },
            ]}
          />
          ) : (
            <ChartSkeleton height={220} />
          )}
        </Block>
      ) : null}
      <Block title="By model">
        <ul className="m-0 list-none divide-y divide-line p-0">
          {byModel.map((row) => (
            <MeterRow
              key={row.model}
              label={row.model}
              detail={[
                `${formatNumber(row.requests)} requests`,
                row.failed ? `${formatNumber(row.failed)} failed` : "",
                row.averageMs ? `${seconds(row.averageMs)} average` : "",
              ]
                .filter(Boolean)
                .join(", ")}
              share={percent(tokensOf(row), tokens)}
              value={row.priced || row.requests === row.failed ? formatUsd(row.costUsd) : "No price"}
            />
          ))}
        </ul>
      </Block>
      {byAdmin.length ? (
        <Block title="By admin">
          <ul className="m-0 list-none divide-y divide-line p-0">
            {byAdmin.map((row) => (
              <MeterRow
                key={row.id}
                label={row.name}
                detail={`${row.role ? `${row.role}, ` : ""}${formatNumber(row.questions)} messages`}
                share={percent(tokensOf(row), adminTokens)}
                value={formatUsd(row.costUsd)}
              />
            ))}
          </ul>
        </Block>
      ) : null}
      {tools.length ? (
        <Block title="What Dalal Chat did most">
          <ul className="m-0 list-none divide-y divide-line p-0">
            {tools.slice(0, 6).map((row) => (
              <MeterRow
                key={row.name}
                label={toolLabel(row.name)}
                share={percent(row.count, runs)}
                value={`${formatNumber(row.count)} times`}
              />
            ))}
          </ul>
        </Block>
      ) : null}
      {problems.length ? (
        <Block title="Failed requests">
          <p className="m-0 mt-0.5 text-xs text-gray-500">Dalal Chat then asks a backup model, so the chat may still have been answered.</p>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {problems.map((row) => (
              <li key={`${row.model}-${row.status}-${row.reason}`} className="m-0 flex items-start justify-between gap-6 py-3">
                <div className="min-w-0">
                  <p className="m-0 text-sm font-medium text-gray-900">{problemText(row.status)}</p>
                  <p className="m-0 mt-0.5 text-xs text-gray-500">
                    {row.model}, last {formatDayTime(row.last)}
                  </p>
                </div>
                <p className="m-0 shrink-0 text-sm text-gray-700 tabular-nums">{formatNumber(row.count)} times</p>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
    </div>
  );
};

/** Counted by the shop's own server: Google gives an API key no usage, limit or bill. */
const UsageSection = ({ drawChart }: { /** Drawing takes long enough to stall an animation. */ drawChart: boolean }) => {
  const [days, setDays] = useState("7");
  const query = useQuery({
    ...assistantUsageQuery(Number(days)),
    keepPreviousData: true,
  });
  const usage = query.data;
  const refresh = () => void query.refetch();

  const test = useMutation({
    mutationFn: testAssistantConnection,
    onSuccess: ({ model, durationMs, notice }) =>
      notice ? toast(notice, { duration: 10_000 }) : toast.success(`${model} answered in ${seconds(durationMs)}.`),
    onError: (error) => toast.error(errorText(error)),
    onSettled: refresh,
  });

  return (
    <div className="flex flex-col gap-5">
      <SectionTitle
        title="Usage"
        description={usage?.countedSince ? `Counted by this panel since ${formatDayTime(usage.countedSince)}.` : "Counted by this panel."}
        action={
          <Button size="sm" loading={test.isLoading} onClick={() => test.mutate()}>
            Test connection
          </Button>
        }
      />
      {query.isError && !usage ? (
        <ErrorState message={errorText(query.error)} onRetry={refresh} />
      ) : usage ? (
        <>
          <MonthBudget month={usage.month} onSaved={refresh} />
          <section className="border-t border-line pt-5">
            <Segmented label="Period" className="mb-4" value={days} options={PERIODS} onChange={setDays} />
            <div className={query.isPreviousData ? "opacity-60" : ""}>
              <Figures usage={usage} drawChart={drawChart} />
            </div>
          </section>
          <section className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <p className="m-0 max-w-[46ch] text-xs text-gray-500">
              The real bill, the limits you have left and use by other apps are only in Google AI Studio.
            </p>
            <div className="flex flex-wrap gap-2">
              {GOOGLE_PAGES.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
                  {label}
                </a>
              ))}
            </div>
          </section>
        </>
      ) : (
        <>
          <Skeleton className="h-20 w-full" />
          <ChartSkeleton height={220} />
        </>
      )}
    </div>
  );
};

export default UsageSection;
