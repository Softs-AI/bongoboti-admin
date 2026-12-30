import { buttonClass, CellFigure, CellMain, Column, DataTable, EmptyState, formatNumber, formatTaka, PageHeader, Panel } from "@/Components/ui";
import { Kpi, KpiRow } from "@/Components/ui/charts";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { CalledOrder, getRecentCalls, RECENT_CALLS_KEY } from "@/services/callServices";
import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { isBeingCalled } from "./callState";
import ConfirmationCall from "./ConfirmationCall";

const linkOf = (call: CalledOrder) =>
  call.orderId ? ROUTES.ORDERS.VIEW(call.orderId) : `${ROUTES.MESSENGER}?conversation=${call.conversationId}`;

const columnsWith = (refetch: () => void): Column<CalledOrder>[] => [
  {
    key: "customer",
    header: "Customer",
    cell: (call) => <CellMain title={call.name || call.phoneNumber} meta={call.phoneNumber} />,
  },
  {
    key: "order",
    header: "Order",
    cell: (call) => (
      <Link to={linkOf(call)} className="font-medium text-brand-600 hover:underline">
        {call.orderId ?? "Messenger draft"}
      </Link>
    ),
  },
  {
    key: "result",
    header: "Last call",
    cell: (call) => <ConfirmationCall order={call} isPending={call.isPending} placed={Boolean(call.orderId)} onPlaced={refetch} />,
  },
  {
    key: "calls",
    header: "Calls",
    align: "right",
    cell: (call) => (
      <CellFigure value={formatNumber(call.confirmationCall?.attempts ?? 1)} meta={call.confirmationCall?.auto ? "Automatic" : undefined} />
    ),
  },
  { key: "total", header: "Total", align: "right", cell: (call) => (call.totalAmount ? formatTaka(call.totalAmount) : null) },
];

/** Confirmation calls: what came of them. They are set up on the Integration page. */
const CallsView = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: RECENT_CALLS_KEY,
    queryFn: getRecentCalls,
    refetchInterval: (latest) => (latest?.calls.some(isBeingCalled) ? 5000 : 15_000),
  });
  const summary = data?.summary;

  return (
    <div className="space-y-5 pb-1">
      <PageHeader
        title="Calls"
        description="Automatic calls that ask customers to confirm their order."
        className="mb-0"
        actions={
          userDetails?.role === "super-admin" ? (
            <Link to={ROUTES.INTEGRATION("calls")} className={buttonClass("secondary")}>
              Call setup
            </Link>
          ) : null
        }
      />
      {summary ? (
        <KpiRow label="The last call about each order, last 7 days">
          <Kpi emphasis label="Confirmed" value={formatNumber(summary.confirmed)} hint={`of ${formatNumber(summary.called)} called in 7 days`} />
          <Kpi label="No answer or no choice" value={formatNumber(summary.missed)} />
          <Kpi label="Cancelled" value={formatNumber(summary.cancelled)} />
          <Kpi label="Asked for a person" value={formatNumber(summary.askedForPerson)} />
          <Kpi label="Call failed" value={formatNumber(summary.failed)} />
        </KpiRow>
      ) : null}
      <Panel flush title="Recent calls" description="The last call about each order, from the website and Messenger.">
        <DataTable
          bare
          label="Recent calls"
          rows={data?.calls ?? []}
          rowKey={(call) => call._id}
          loading={isLoading}
          error={isError ? "Calls could not be loaded." : undefined}
          onRetry={() => void refetch()}
          columns={columnsWith(() => void refetch())}
          minWidth={760}
          empty={<EmptyState title="No calls yet" message="Turn on automatic calls, or press Call to confirm on an order." />}
        />
      </Panel>
    </div>
  );
};

export default CallsView;
