import { Badge, CellMain, Column, DataTable, EmptyState, FilterSelect, formatDayTime, Panel } from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { AUTOMATION_KEY, AutomationRule, AutomationRun, listAutomationRuns, RunStatus } from "@/services/automationServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { RUN_STATUS } from "./automationWords";

const PAGE_SIZE = 30;

const linkOf = ({ kind, id, conversationId }: AutomationRun) =>
  kind === "order"
    ? ROUTES.ORDERS.VIEW(id)
    : conversationId
      ? `${ROUTES.MESSENGER}?conversation=${conversationId}`
      : kind === "draft"
        ? ROUTES.ORDERS.INCOMPLETE({ page: 1 })
        : undefined;

const columns: Column<AutomationRun>[] = [
  { key: "who", header: "For", sticky: "left", cell: (run) => <CellMain title={run.label} to={linkOf(run)} meta={run.ruleName} /> },
  {
    key: "status",
    header: "Result",
    cell: (run) => (
      <div className="max-w-96 py-1">
        <Badge tone={RUN_STATUS[run.status].tone}>{RUN_STATUS[run.status].label}</Badge>
        {run.note ? <p className="m-0 mt-1 text-xs whitespace-normal text-gray-500">{run.note}</p> : null}
      </div>
    ),
  },
  {
    key: "at",
    header: "Time",
    align: "right",
    cell: (run) => (run.status === "waiting" ? `Due ${formatDayTime(run.at)}` : formatDayTime(run.at)),
  },
];

/** Everything the rules did, and why they did not. */
const AutomationRuns = ({ rules }: { rules: AutomationRule[] }) => {
  const [filters, setFilters] = useState({ status: "", rule: "", page: 1 });
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: [AUTOMATION_KEY, "runs", filters],
    queryFn: () => listAutomationRuns(filters),
    keepPreviousData: true,
    refetchInterval: 60_000,
  });
  const filtered = Boolean(filters.status || filters.rule);

  return (
    <Panel
      flush
      title="History"
      description="Kept for 180 days."
      actions={
        <>
          <FilterSelect
            allLabel="All results"
            value={filters.status}
            options={(Object.keys(RUN_STATUS) as RunStatus[]).map((value) => ({ value, label: RUN_STATUS[value].label }))}
            onChange={(status) => setFilters({ ...filters, status, page: 1 })}
          />
          <FilterSelect
            className="max-w-48"
            allLabel="All rules"
            value={filters.rule}
            options={rules.map((rule) => ({ value: rule._id, label: rule.name }))}
            onChange={(rule) => setFilters({ ...filters, rule, page: 1 })}
          />
        </>
      }
    >
      <DataTable
        bare
        label="What the rules did"
        rows={data?.results ?? []}
        rowKey={(run) => run._id}
        columns={columns}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? "The history could not be loaded." : undefined}
        onRetry={() => void refetch()}
        minWidth={680}
        pagination={
          (data?.totalPage ?? 1) > 1
            ? {
                page: filters.page,
                pageSize: PAGE_SIZE,
                total: data?.totalCount,
                totalPages: data?.totalPage,
                onPageChange: (page) => setFilters({ ...filters, page }),
              }
            : undefined
        }
        empty={
          <EmptyState
            title={filtered ? "Nothing matches these filters" : "Nothing yet"}
            message={filtered ? undefined : "What a rule does appears here, up to a minute after it happens."}
          />
        }
      />
    </Panel>
  );
};

export default AutomationRuns;
