import { Button, confirmDialog, EmptyState, ErrorState, formatNumber, PageHeader, Panel, Skeleton } from "@/Components/ui";
import { Kpi, KpiRow } from "@/Components/ui/charts";
import {
  AUTOMATION_KEY,
  AutomationInput,
  AutomationRule,
  deleteAutomation,
  listAutomations,
  RunStatus,
  switchAutomation,
} from "@/services/automationServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus } from "react-icons/fi";
import { errorText } from "../Assistant/settings/errorText";
import AutomationDialog from "./AutomationDialog";
import { TRIGGER_ICONS } from "./automationIcons";
import AutomationRuns from "./AutomationRuns";
import { EMPTY_RULE, TEMPLATES } from "./automationWords";
import OptOutPanel from "./OptOutPanel";
import RuleRow from "./RuleRow";

/** Rules that notify staff or write to customers by themselves. */
const AutomationView = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<{ id?: string; input: AutomationInput } | null>(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [AUTOMATION_KEY, "rules"],
    queryFn: listAutomations,
    refetchInterval: 60_000,
  });
  const rules = data?.results ?? [];
  const ready = TEMPLATES.filter(({ input }) => !rules.some((rule) => rule.name === input.name));
  const sum = (status: RunStatus, of = rules) => formatNumber(of.reduce((total, rule) => total + rule.last30Days[status], 0));

  const options = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [AUTOMATION_KEY] }),
    onError: (cause: unknown) => void toast.error(errorText(cause)),
  };
  const toggle = useMutation({ mutationFn: switchAutomation, ...options });
  const remove = useMutation({ mutationFn: deleteAutomation, ...options });

  const onToggle = async (rule: AutomationRule, enabled: boolean) => {
    if (
      enabled &&
      rule.action !== "notify" &&
      !(await confirmDialog({
        title: `Turn on "${rule.name}"?`,
        description: `From now on it writes to customers by itself, at most ${rule.dailyLimit} a day. Nothing from before now is included.`,
        confirmLabel: "Turn on",
      }))
    )
      return;
    toggle.mutate({ id: rule._id, enabled });
  };
  const onDelete = async (rule: AutomationRule) => {
    if (
      await confirmDialog({
        title: `Delete "${rule.name}"?`,
        description: "What it still had to do is dropped. The history stays.",
        confirmLabel: "Delete rule",
        danger: true,
      })
    )
      remove.mutate(rule._id);
  };

  return (
    <div className="space-y-4 pb-1">
      <PageHeader
        title="Automation"
        description="Rules that notify the admins or write to customers by themselves."
        className="mb-0"
        actions={
          <Button variant="primary" icon={<FiPlus aria-hidden className="size-4" />} onClick={() => setEditing({ input: EMPTY_RULE })}>
            Add rule
          </Button>
        }
      />

      {rules.length ? (
        <KpiRow label="Automation in the last 30 days">
          <Kpi
            emphasis
            label="Rules on"
            value={formatNumber(rules.filter((rule) => rule.enabled).length)}
            hint={`of ${formatNumber(rules.length)}`}
          />
          <Kpi label="Messages to customers" value={sum("done", rules.filter((rule) => rule.action !== "notify"))} hint="Last 30 days" />
          <Kpi label="Notifications to admins" value={sum("done", rules.filter((rule) => rule.action === "notify"))} hint="Last 30 days" />
          <Kpi label="Waiting" value={sum("waiting")} hint="Until their time comes" />
          <Kpi label="Failed" value={sum("failed")} hint="Last 30 days" />
        </KpiRow>
      ) : null}

      <Panel flush title="Rules" description="A new rule is off until you turn it on." className="overflow-hidden">
        {isLoading ? (
          <div role="status" aria-label="Loading" className="space-y-3 p-5">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="The rules could not be loaded." onRetry={() => void refetch()} />
        ) : rules.length ? (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {rules.map((rule) => (
              <RuleRow
                key={rule._id}
                rule={rule}
                busy={toggle.isLoading}
                onToggle={(enabled) => void onToggle(rule, enabled)}
                onEdit={() => setEditing({ id: rule._id, input: rule })}
                onDelete={() => void onDelete(rule)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState title="No rules yet" message="Start from a ready rule below, or press Add rule." />
        )}
      </Panel>

      {data && ready.length ? (
        <Panel title="Ready rules" description="Press one to look it over and save it.">
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {ready.map(({ label, about, input }) => {
              const Icon = TRIGGER_ICONS[input.trigger];
              return (
                <li key={label} className="m-0">
                  <button
                    type="button"
                    onClick={() => setEditing({ input })}
                    className="flex size-full items-start gap-3 rounded-md border border-line p-3 text-left transition-colors duration-150 hover:border-brand-200 hover:bg-brand-50"
                  >
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    <span className="min-w-0">
                      <span className="block text-ui font-semibold text-gray-900">{label}</span>
                      <span className="mt-0.5 block text-xs text-gray-500">{about}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <AutomationRuns rules={rules} />
        <OptOutPanel />
      </div>
      {editing ? (
        <AutomationDialog
          key={editing.id ?? editing.input.name}
          id={editing.id}
          start={editing.input}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </div>
  );
};

export default AutomationView;
