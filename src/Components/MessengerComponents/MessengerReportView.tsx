import {
  Avatar,
  Badge,
  Button,
  CellFigure,
  CellMain,
  Column,
  DataTable,
  DateRangeField,
  EmptyState,
  ErrorState,
  formatNumber,
  formatTaka,
  PageHeader,
  Panel,
} from "@/Components/ui";
import { BarChart, ChartDownload, Kpi, KpiRow, StepBars } from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { getMessengerReport, MESSENGER_REPORT_KEY } from "@/services/messengerServices";
import { AgentConduct, MessengerPerformance, MessengerReport } from "@/Types/messengerTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { errorText } from "../Assistant/settings/errorText";
import { shortenDateLabel, toInputValue } from "../ReusableComponents/ReportsUI/reportFormatters";
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import BehaviourPanels, { HandlingReasons } from "./BehaviourPanels";
import { formatDuration } from "./messengerUtils";

type Row = MessengerPerformance & { key: string; name: string; about: string; isAi?: boolean; conduct: AgentConduct | null };

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toInputValue(date);
};

const periods = () => {
  const now = new Date();
  const today = toInputValue(now);
  const month = (offset: number, day: number) => toInputValue(new Date(now.getFullYear(), now.getMonth() + offset, day));
  return [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: daysAgo(6), to: today },
    { label: "Last 30 days", from: daysAgo(29), to: today },
    { label: "This month", from: month(0, 1), to: today },
    { label: "Last month", from: month(-1, 1), to: month(0, 0) },
  ];
};

const time = (seconds: number | null) => (seconds === null ? "–" : formatDuration(seconds));
const quick = ({ quickRate }: MessengerPerformance) => (quickRate === null ? "Nobody was waiting" : `${quickRate}% within 5 min`);

const wellRate = ({ conduct }: Row) => (conduct?.judged ? Math.round((conduct.well / conduct.judged) * 100) : null);

const columns: Column<Row>[] = [
  {
    key: "name",
    header: "Who",
    sticky: "left",
    sortValue: (row) => row.name,
    sortable: true,
    cell: (row) => (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={row.name} size="sm" />
        <CellMain title={row.name} meta={row.about} aside={row.isAi ? <Badge tone="info">Automatic</Badge> : null} />
      </div>
    ),
  },
  {
    key: "messages",
    header: "Messages sent",
    align: "right",
    sortable: true,
    sortValue: (row) => row.messages,
    cell: (row) => <CellFigure value={formatNumber(row.messages)} meta={`to ${formatNumber(row.customers)} customers`} />,
  },
  {
    key: "answer",
    header: "Usual answer time",
    align: "right",
    sortable: true,
    sortValue: (row) => row.answerSeconds ?? Number.MAX_SAFE_INTEGER,
    cell: (row) => <CellFigure value={time(row.answerSeconds)} meta={quick(row)} />,
  },
  {
    key: "handled",
    header: "Handled well",
    align: "right",
    sortable: true,
    sortValue: (row) => wellRate(row) ?? -1,
    cell: (row) => {
      const rate = wellRate(row);
      return (
        <CellFigure
          value={rate === null ? "" : `${rate}%`}
          meta={row.conduct?.judged ? <HandlingReasons conduct={row.conduct} /> : undefined}
        />
      );
    },
  },
  {
    key: "polite",
    header: "Polite messages",
    align: "right",
    sortable: true,
    sortValue: (row) => row.conduct?.politeRate ?? -1,
    cell: ({ conduct }) => (
      <CellFigure
        value={conduct?.politeRate == null ? "" : `${conduct.politeRate}%`}
        meta={
          conduct?.politeRate == null ? undefined : conduct.bad ? (
            <span className="font-medium text-red-700">{formatNumber(conduct.bad)} bad</span>
          ) : (
            "None bad"
          )
        }
      />
    ),
  },
  {
    key: "orders",
    header: "Orders",
    align: "right",
    sortable: true,
    sortValue: (row) => row.orders,
    cell: (row) => (
      <CellFigure strong value={formatNumber(row.orders)} meta={row.cancelled ? `and ${formatNumber(row.cancelled)} cancelled` : undefined} />
    ),
  },
  {
    key: "success",
    header: "Success rate",
    align: "right",
    sortable: true,
    sortValue: (row) => row.successRate ?? -1,
    cell: (row) => <CellFigure value={row.successRate === null ? "" : `${row.successRate}%`} />,
  },
  {
    key: "amount",
    header: "Sales",
    align: "right",
    sortable: true,
    sortValue: (row) => row.amount,
    cell: (row) => <CellFigure value={formatTaka(row.amount)} />,
  },
];

const rowsOf = ({ ai, people }: MessengerReport): Row[] => [
  { ...ai, key: "ai", name: "AI", about: "Messenger AI", isAi: true },
  ...people.map((person) => ({
    ...person,
    key: `${person.kind}-${person.name}`,
    about: person.kind === "page" ? "Written in Meta's own inbox, which does not say by whom" : "From this panel",
  })),
];

const caseColumns: Column<CaseRow>[] = [
  { key: "name", header: "Who", sticky: "left", cell: (row) => <CellMain title={row.name} /> },
  { key: "settled", header: "Settled", align: "right", cell: (row) => <CellFigure value={formatNumber(row.settled)} /> },
  { key: "time", header: "Usual time to settle", align: "right", cell: (row) => <CellFigure value={time(row.settleSeconds)} /> },
  {
    key: "now",
    header: "Customers now",
    align: "right",
    cell: (row) => <CellFigure value={formatNumber(row.customers)} meta={row.waiting ? `${formatNumber(row.waiting)} waiting` : undefined} />,
  },
];

type CaseRow = { name: string; settled: number; settleSeconds: number | null; customers: number; waiting: number };

const caseRows = ({ people, workload }: MessengerReport["cases"]): CaseRow[] =>
  [...new Set([...people, ...workload].map(({ name }) => name))].map((name) => ({
    settled: 0,
    settleSeconds: null,
    customers: 0,
    waiting: 0,
    ...people.find((person) => person.name === name),
    ...workload.find((person) => person.name === name),
    name: name || "Unknown",
  }));

const CasesPanel = ({ cases }: { cases: MessengerReport["cases"] }) => (
  <Panel
    flush
    title="Customers who needed a person"
    description={`${formatNumber(cases.opened)} calls for a person and ${formatNumber(cases.settled)} settled in this period. ${formatNumber(cases.waiting)} waiting now. Counted since this figure was added.`}
  >
    <DataTable
      bare
      label="Who settled what"
      cards={false}
      rows={caseRows(cases)}
      rowKey={(row) => row.name}
      columns={caseColumns}
      minWidth={560}
      empty={<EmptyState title="Nothing settled yet" message="A customer counts once staff reply or mark the conversation as done." />}
    />
  </Panel>
);

const ReportBody = ({ report }: { report: MessengerReport }) => {
  const { ai, team, total, calls, days } = report;
  const dates = days.map(({ date }) => shortenDateLabel(date));
  const replies = [
    { name: "AI", data: days.map((day) => day.ai) },
    { name: "Team", data: days.map((day) => day.team) },
  ];
  return (
    <>
      <KpiRow label="Messenger in this period">
        <Kpi
          emphasis
          label="Orders from Messenger"
          value={formatNumber(total.orders)}
          hint={`${formatTaka(total.amount)}: AI ${formatNumber(ai.orders)}, team ${formatNumber(team.orders)}`}
        />
        <Kpi
          label="Customers who wrote"
          value={formatNumber(report.customers)}
          hint={total.successRate === null ? undefined : `${total.successRate}% of those answered ordered`}
        />
        <Kpi label="AI answers in" value={time(ai.answerSeconds)} hint={quick(ai)} />
        <Kpi label="Team answers in" value={time(team.answerSeconds)} hint={quick(team)} />
        <Kpi label="Confirmation calls" value={formatNumber(calls.calls)} hint={`${formatNumber(calls.confirmed)} orders confirmed`} />
      </KpiRow>

      <Panel
        flush
        title="AI and team"
        description="An answer time runs from the customer's first unanswered message, or from when the AI called the team. Usual means the middle one."
        footer={
          <p className="m-0 mr-auto max-w-[110ch] text-xs text-gray-500">
            Orders are the ones made from Messenger drafts. An order counts for the AI when the customer confirmed it to the AI, else for
            whoever wrote to the customer last before it. Orders typed in on the Orders page are not linked to a chat, so they are not here.
            Handling and politeness are the AI&apos;s own judgement, made about half a minute after the last message.
          </p>
        }
      >
        <DataTable bare label="Results of the AI and each person" rows={rowsOf(report)} rowKey={(row) => row.key} columns={columns} minWidth={1080} />
      </Panel>

      {report.cases ? <CasesPanel cases={report.cases} /> : null}

      <BehaviourPanels behaviour={report.behaviour} />

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Messages sent per day"
          actions={
            <ChartDownload
              name="Messenger per day"
              column="Date"
              categories={dates}
              series={[...replies, { name: "Orders", data: days.map((day) => day.orders) }]}
            />
          }
        >
          <BarChart label="Messages sent per day by the AI and the team" categories={dates} series={replies} format="number" />
        </Panel>
        <Panel title="Confirmation calls" description="The last call about each order, from Messenger and the Orders page." fill>
          <StepBars
            label="Results of the confirmation calls"
            empty="No calls in this period."
            steps={[
              { name: "Orders called about", value: calls.orders },
              { name: "Confirmed", value: calls.confirmed },
              { name: "Cancelled", value: calls.cancelled },
              { name: "No answer or no choice", value: calls.missed },
              { name: "Asked for a person", value: calls.askedForPerson },
              { name: "Call failed", value: calls.failed },
            ]}
          />
        </Panel>
      </div>
    </>
  );
};

/** What the AI and each person did in Messenger: answers, speed, orders and calls. */
const MessengerReportView = () => {
  const navigate = useNavigate();
  const [range, setRange] = useState(() => ({ from: daysAgo(29), to: toInputValue(new Date()) }));
  const { data, isLoading, isError, error, isFetching, refetch } = useQuery({
    queryKey: [MESSENGER_REPORT_KEY, range],
    queryFn: () => getMessengerReport(range),
    enabled: Boolean(range.from && range.to),
    ...REPORT_QUERY,
  });

  return (
    <div className="pb-1">
      <PageHeader
        title="Messenger report"
        description="How the AI and the team answer customers, and what comes of it."
        actions={
          <>
            <DateRangeField
              aria-label="Period"
              className="w-full sm:w-60"
              value={range}
              onChange={setRange}
              max={toInputValue(new Date())}
              presets={periods()}
            />
            <Button icon={<FiArrowLeft aria-hidden className="size-4" />} onClick={() => navigate(ROUTES.MESSENGER)}>
              Inbox
            </Button>
          </>
        }
      />
      {isLoading && range.from ? (
        <ReportSkeleton figures={5} />
      ) : isError ? (
        <ErrorState message={errorText(error)} onRetry={() => void refetch()} />
      ) : !data || !range.from ? (
        <EmptyState title="Choose a period" message="Pick the days this report should cover." />
      ) : (
        <div aria-busy={isFetching} className={`space-y-5 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}>
          <ReportBody report={data} />
        </div>
      )}
    </div>
  );
};

export default MessengerReportView;
