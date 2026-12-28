import { Button, FormDialog, FormGrid, FormSection, IconButton, NumberField, SelectField, Switch, TextAreaField, TextField } from "@/Components/ui";
import {
  AUTOMATION_KEY,
  AutomationAction,
  AutomationCondition,
  AutomationInput,
  AutomationTrigger,
  previewAutomation,
  saveAutomation,
} from "@/services/automationServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { orderStatusList } from "@/Components/utils/filterOptionData";
import { errorText } from "../Assistant/settings/errorText";
import { ACTIONS, DelayUnit, FIELDS, OPS, splitDelay, TRIGGERS, UNIT_MINUTES } from "./automationWords";

const optionsOf = <T extends string>(words: Record<T, string>, keys = Object.keys(words) as T[]) =>
  keys.map((value) => ({ value, label: words[value] }));

const MAX_CONDITIONS = 5;

/** Adds or changes one rule. Remount it for another rule. */
const AutomationDialog = ({ id, start, onClose }: { id?: string; start: AutomationInput; onClose: () => void }) => {
  const queryClient = useQueryClient();
  const [rule, setRule] = useState(start);
  const [delay, setDelay] = useState(() => {
    const { amount, unit } = splitDelay(start.delayMinutes);
    return { amount: String(amount), unit };
  });
  const [threshold, setThreshold] = useState(String(start.threshold));
  const [dailyLimit, setDailyLimit] = useState(String(start.dailyLimit));
  const words = TRIGGERS[rule.trigger];

  const input: AutomationInput = {
    ...rule,
    delayMinutes: Number(delay.amount || 0) * UNIT_MINUTES[delay.unit],
    threshold: Number(threshold || 0),
    dailyLimit: Number(dailyLimit || 0),
  };

  const preview = useMutation({ mutationFn: previewAutomation, onError: (cause) => toast.error(errorText(cause)) });
  const save = useMutation({
    mutationFn: saveAutomation,
    onSuccess: () => {
      toast.success(id ? "Rule saved" : "Rule saved. Turn it on when you are ready.");
      void queryClient.invalidateQueries({ queryKey: [AUTOMATION_KEY] });
      onClose();
    },
    onError: (cause) => toast.error(errorText(cause)),
  });

  const change = (patch: Partial<AutomationInput>) => {
    setRule((now) => ({ ...now, ...patch }));
    // It no longer shows what this rule would do.
    preview.reset();
  };
  const changeDelay = (patch: Partial<typeof delay>) => {
    setDelay((now) => ({ ...now, ...patch }));
    preview.reset();
  };
  const changeTrigger = (trigger: AutomationTrigger) => {
    const next = TRIGGERS[trigger];
    change({
      trigger,
      action: next.actions.includes(rule.action) ? rule.action : "notify",
      conditions: rule.conditions.filter((condition) => next.fields.includes(condition.field)),
    });
  };
  const changeCondition = (index: number, patch: Partial<AutomationCondition>) =>
    change({ conditions: rule.conditions.map((condition, i) => (i === index ? { ...condition, ...patch } : condition)) });

  return (
    <FormDialog
      open
      onClose={onClose}
      title={id ? "Edit rule" : "Add rule"}
      submitLabel="Save rule"
      saving={save.isLoading}
      submitDisabled={!rule.name.trim() || !rule.text.trim() || (rule.trigger === "order_status" && !rule.status)}
      onSubmit={() => save.mutate({ id, input })}
    >
      <div className="space-y-5">
        <FormSection title="When">
          <FormGrid cols={2}>
            <TextField label="Name" required maxLength={80} value={rule.name} onChange={(event) => change({ name: event.target.value })} />
            <SelectField
              label="Starts when"
              value={rule.trigger}
              options={optionsOf(
                Object.fromEntries(Object.entries(TRIGGERS).map(([key, { label }]) => [key, label])) as Record<AutomationTrigger, string>,
              )}
              onChange={(event) => changeTrigger(event.target.value as AutomationTrigger)}
            />
            {rule.trigger === "order_status" ? (
              <SelectField
                label="Order status"
                required
                placeholder="Choose a status"
                value={rule.status}
                options={orderStatusList.map(({ value }) => ({ value: String(value), label: String(value) }))}
                onChange={(event) => change({ status: event.target.value })}
              />
            ) : null}
            {rule.trigger === "low_stock" ? (
              <NumberField
                label="Pieces left, or fewer"
                value={threshold}
                onChange={(event) => {
                  setThreshold(event.target.value);
                  preview.reset();
                }}
              />
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Wait"
                helper={words.after}
                value={delay.amount}
                onChange={(event) => changeDelay({ amount: event.target.value })}
              />
              <SelectField
                label="Unit"
                value={delay.unit}
                options={(Object.keys(UNIT_MINUTES) as DelayUnit[]).map((value) => ({ value, label: value }))}
                onChange={(event) => changeDelay({ unit: event.target.value as DelayUnit })}
              />
            </div>
          </FormGrid>
        </FormSection>

        {words.fields.length ? (
          <FormSection title="Only if" description="All of these must be true. Leave it empty for every case.">
            <div className="space-y-3">
              {rule.conditions.map((condition, index) => {
                const isAmount = condition.field === "total";
                return (
                  <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <SelectField
                        aria-label="Condition"
                        value={condition.field}
                        options={optionsOf(FIELDS, words.fields)}
                        onChange={(event) => {
                          const field = event.target.value as AutomationCondition["field"];
                          changeCondition(index, { field, op: field === "total" ? "gte" : "is", value: "" });
                        }}
                      />
                      <SelectField
                        aria-label="Comparison"
                        value={condition.op}
                        options={optionsOf(OPS, isAmount ? ["gte", "lte"] : ["is", "not"])}
                        onChange={(event) => changeCondition(index, { op: event.target.value as AutomationCondition["op"] })}
                      />
                      <TextField
                        aria-label="Value"
                        inputMode={isAmount ? "numeric" : undefined}
                        placeholder={isAmount ? "5000" : condition.field === "district" ? "Dhaka" : "Cash on delivery"}
                        value={condition.value}
                        onChange={(event) => changeCondition(index, { value: event.target.value })}
                      />
                    </div>
                    <IconButton
                      size="md"
                      label="Remove condition"
                      onClick={() => change({ conditions: rule.conditions.filter((_, i) => i !== index) })}
                    >
                      <FiTrash2 aria-hidden className="size-4" />
                    </IconButton>
                  </div>
                );
              })}
              {rule.conditions.length < MAX_CONDITIONS ? (
                <Button
                  size="sm"
                  icon={<FiPlus aria-hidden className="size-4" />}
                  onClick={() => change({ conditions: [...rule.conditions, { field: "total", op: "gte", value: "" }] })}
                >
                  Add condition
                </Button>
              ) : null}
            </div>
          </FormSection>
        ) : null}

        <FormSection
          title="Then"
          description={
            rule.action === "notify"
              ? undefined
              : "Customers are written to between 9 AM and 9 PM only. Reminders and anything sent a day or more after an order reach a customer once in 24 hours at most, whatever the number of rules."
          }
        >
          <div className="space-y-5">
            <FormGrid cols={2}>
              <SelectField
                label="Do this"
                value={rule.action}
                options={optionsOf(ACTIONS, words.actions)}
                helper={
                  rule.action === "messenger"
                    ? "Only within 24 hours of the customer's last message. Later ones are skipped, as Meta does not allow them."
                    : rule.action === "sms"
                      ? "Each SMS costs money at your SMS provider. Bengali text takes more parts."
                      : undefined
                }
                onChange={(event) => change({ action: event.target.value as AutomationAction })}
              />
              <NumberField label="At most, in a day" value={dailyLimit} onChange={(event) => setDailyLimit(event.target.value)} />
            </FormGrid>
            <TextAreaField
              label="Message"
              required
              autoGrow
              maxLength={rule.action === "sms" ? 300 : 1000}
              helper={`You can use ${words.variables.map((name) => `{${name}}`).join(", ")}.`}
              value={rule.text}
              onChange={(event) => change({ text: event.target.value })}
            />
            {rule.action === "notify" ? (
              <Switch
                label="Also by email"
                description="To the alert addresses in the Messenger settings."
                checked={rule.byEmail}
                onChange={(byEmail) => change({ byEmail })}
              />
            ) : null}
            <div>
              <Button size="sm" loading={preview.isLoading} onClick={() => preview.mutate(input)}>
                Try it on the last 7 days
              </Button>
              <p className="m-0 mt-2 text-xs text-gray-500">Sends nothing.</p>
              {preview.data ? (
                <div role="status" className="mt-3 space-y-3 text-ui text-gray-900">
                  <p className="m-0 font-medium">
                    {preview.data.count === null
                      ? "This rule compares the stock from now on, so there is nothing to show yet."
                      : preview.data.count
                        ? `It would have found ${preview.data.count}. Some may be skipped later, for example when they ordered meanwhile.`
                        : "It would have found nobody."}
                  </p>
                  {preview.data.examples.map((example) => (
                    <div key={example.label + example.text} className="rounded-md border border-line bg-gray-50 px-3 py-2">
                      <p className="m-0 text-xs text-gray-500">{example.label}</p>
                      <p className="m-0 mt-0.5 wrap-anywhere whitespace-pre-line">{example.text}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </FormSection>
      </div>
    </FormDialog>
  );
};

export default AutomationDialog;
