import { Badge, formatDayTime, formatNumber, IconButton, Menu, Switch } from "@/Components/ui";
import { AutomationRule } from "@/services/automationServices";
import { FiArrowRight, FiClock, FiEdit2, FiMoreVertical, FiTrash2 } from "react-icons/fi";
import { ACTION_ICONS, TRIGGER_ICONS } from "./automationIcons";
import { ACTIONS, delayWords, whenWords } from "./automationWords";

/** One rule, read from left to right: when, how long after, and then what. */
const RuleRow = ({
  rule,
  busy,
  onToggle,
  onEdit,
  onDelete,
}: {
  rule: AutomationRule;
  busy: boolean;
  onToggle: (enabled: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const Trigger = TRIGGER_ICONS[rule.trigger];
  const Action = ACTION_ICONS[rule.action];
  const runs = rule.last30Days;
  return (
    <li className="m-0 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5 lg:flex-nowrap">
      <span
        aria-hidden
        className={`grid size-10 shrink-0 place-items-center rounded-md transition-colors duration-150 ${
          rule.enabled ? "bg-brand-50 text-brand-600" : "bg-gray-100 text-gray-500"
        }`}
      >
        <Trigger className="size-4.5" />
      </span>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onEdit}
          className="block max-w-full truncate rounded-sm text-left text-sm font-semibold text-gray-900 underline-offset-2 hover:text-brand-600 hover:underline"
        >
          {rule.name}
        </button>
        <p className="m-0 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-ui text-gray-700">
          <span>{whenWords(rule)}</span>
          <FiArrowRight aria-hidden className="size-3.5 text-gray-400 max-sm:hidden" />
          <span className="inline-flex items-center gap-1.5">
            <FiClock aria-hidden className="size-3.5 text-gray-500" />
            {delayWords(rule.delayMinutes)}
          </span>
          <FiArrowRight aria-hidden className="size-3.5 text-gray-400 max-sm:hidden" />
          <span className="inline-flex items-center gap-1.5">
            <Action aria-hidden className="size-3.5 text-gray-500" />
            {ACTIONS[rule.action]}
          </span>
        </p>
      </div>
      <div className="order-last flex basis-full flex-wrap items-center gap-2 text-xs text-gray-500 max-lg:pl-14 lg:order-none lg:basis-auto lg:justify-end">
        {runs.failed ? <Badge tone="danger">{formatNumber(runs.failed)} failed</Badge> : null}
        {runs.waiting ? <Badge tone="info">{formatNumber(runs.waiting)} waiting</Badge> : null}
        <span className="tabular-nums lg:text-right">
          <span className="font-semibold text-gray-900">{formatNumber(runs.done)}</span> done in 30 days
          {rule.lastDoneAt ? <span className="block">last {formatDayTime(rule.lastDoneAt)}</span> : null}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Switch aria-label={`${rule.name} on`} checked={rule.enabled} disabled={busy} onChange={onToggle} />
        <Menu
          trigger={
            <IconButton label={`Actions for ${rule.name}`}>
              <FiMoreVertical aria-hidden className="size-4" />
            </IconButton>
          }
          items={[
            { label: "Edit", icon: <FiEdit2 />, onClick: onEdit },
            { label: "Delete", icon: <FiTrash2 />, danger: true, onClick: onDelete },
          ]}
        />
      </div>
    </li>
  );
};

export default RuleRow;
