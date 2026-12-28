import { AutomationAction, AutomationCondition, AutomationInput, AutomationTrigger, RunStatus } from "@/services/automationServices";
import type { Tone } from "@/Components/ui";

interface TriggerWords {
  label: string;
  /** What the delay counts from. */
  after: string;
  actions: AutomationAction[];
  /** What {…} may stand in the message. */
  variables: string[];
  fields: AutomationCondition["field"][];
}

/** Keep in step with the backend's automation/rules.ts. */
export const TRIGGERS: Record<AutomationTrigger, TriggerWords> = {
  order_new: {
    label: "A new order comes in",
    after: "after the order",
    actions: ["notify", "messenger", "sms"],
    variables: ["name", "order", "total", "status", "product"],
    fields: ["total", "district", "payment"],
  },
  order_status: {
    label: "An order reaches a status",
    after: "after the status",
    actions: ["notify", "messenger", "sms"],
    variables: ["name", "order", "total", "status", "product"],
    fields: ["total", "district", "payment"],
  },
  draft_left: {
    label: "A customer leaves an order unfinished",
    after: "after they left",
    actions: ["notify", "messenger", "sms"],
    variables: ["name", "total", "product"],
    fields: ["total"],
  },
  chat_quiet: {
    label: "An interested Messenger customer goes quiet",
    after: "after their last message",
    actions: ["notify", "messenger"],
    variables: ["name"],
    fields: [],
  },
  case_waiting: {
    label: "A Messenger customer waits for a person",
    after: "after the AI called for one",
    actions: ["notify"],
    variables: ["name", "reason"],
    fields: [],
  },
  back_in_stock: {
    label: "A product is back in stock",
    after: "after it is back",
    actions: ["notify", "sms"],
    variables: ["name", "product", "link"],
    fields: [],
  },
  low_stock: {
    label: "A product runs low",
    after: "after it runs low",
    actions: ["notify"],
    variables: ["product", "total"],
    fields: [],
  },
};

export const ACTIONS: Record<AutomationAction, string> = {
  notify: "Notify the admins",
  messenger: "Write to the customer in Messenger",
  sms: "Send the customer an SMS",
};

export const FIELDS: Record<AutomationCondition["field"], string> = {
  total: "Order total",
  district: "District",
  payment: "Payment method",
};

export const OPS: Record<AutomationCondition["op"], string> = { gte: "at least", lte: "at most", is: "is", not: "is not" };

export const RUN_STATUS: Record<RunStatus, { label: string; tone: Tone }> = {
  waiting: { label: "Waiting", tone: "info" },
  done: { label: "Done", tone: "success" },
  skipped: { label: "Skipped", tone: "neutral" },
  failed: { label: "Failed", tone: "danger" },
};

export type DelayUnit = "minutes" | "hours" | "days";
export const UNIT_MINUTES: Record<DelayUnit, number> = { minutes: 1, hours: 60, days: 1440 };

/** The largest unit that gives a whole number. */
export const splitDelay = (minutes: number): { amount: number; unit: DelayUnit } => {
  const unit = (["days", "hours"] as const).find((u) => minutes > 0 && minutes % UNIT_MINUTES[u] === 0) ?? "minutes";
  return { amount: minutes / UNIT_MINUTES[unit], unit };
};

export const delayWords = (minutes: number) => {
  if (!minutes) return "At once";
  const { amount, unit } = splitDelay(minutes);
  return `${amount} ${amount === 1 ? unit.slice(0, -1) : unit} later`;
};

export const whenWords = (rule: Pick<AutomationInput, "trigger" | "status" | "threshold">) =>
  rule.trigger === "order_status"
    ? `An order becomes ${rule.status}`
    : rule.trigger === "low_stock"
      ? `A product has ${rule.threshold} pieces or fewer`
      : TRIGGERS[rule.trigger].label;

const blank: AutomationInput = {
  name: "",
  trigger: "draft_left",
  status: "",
  threshold: 4,
  conditions: [],
  delayMinutes: 60,
  action: "notify",
  text: "",
  byEmail: false,
  dailyLimit: 50,
};

export const EMPTY_RULE = blank;

/** Ready to use after a look at the words. */
export const TEMPLATES: { label: string; about: string; input: AutomationInput }[] = [
  {
    label: "Unfinished order reminder",
    about: "SMS to a customer two hours after they left an order.",
    input: { ...blank, name: "Unfinished order reminder", action: "sms", delayMinutes: 120, text: "আসসালামু আলাইকুম {name}, আপনার পছন্দের {product} অর্ডারটি এখনো শেষ হয়নি। অর্ডার করতে সমস্যা হলে আমাদের জানান। - Bongoboti" },
  },
  {
    label: "Quiet Messenger customer",
    about: "A friendly message three hours after an interested customer stopped writing.",
    input: { ...blank, name: "Quiet Messenger customer", trigger: "chat_quiet", action: "messenger", delayMinutes: 180, text: "কোনো শাড়ি নিয়ে আরও কিছু জানতে চাইলে বলবেন, সাহায্য করতে পারলে ভালো লাগবে।" },
  },
  {
    label: "Customer waits too long",
    about: "Notifies the admins when nobody helped a customer for 30 minutes.",
    input: { ...blank, name: "Customer waits too long", trigger: "case_waiting", delayMinutes: 30, byEmail: true, text: "{name} has waited 30 minutes for a person. {reason}" },
  },
  {
    label: "Order still pending",
    about: "Notifies the admins when nobody confirmed an order for a day.",
    input: { ...blank, name: "Order still pending", trigger: "order_status", status: "Pending", delayMinutes: 1440, text: "{order} of {name} ({total} BDT) is still pending after a day." },
  },
  {
    label: "Delivery failed",
    about: "Notifies the admins at once, to call the customer.",
    input: { ...blank, name: "Delivery failed", trigger: "order_status", status: "Delivery Failed", delayMinutes: 0, text: "The delivery of {order} to {name} failed. Call the customer." },
  },
  {
    label: "Back in stock",
    about: "SMS to customers who have the product on their wishlist.",
    input: { ...blank, name: "Back in stock", trigger: "back_in_stock", action: "sms", delayMinutes: 0, text: "{name}, আপনার উইশলিস্টের {product} আবার স্টকে এসেছে: {link} - Bongoboti" },
  },
  {
    label: "Review request",
    about: "SMS three days after the delivery.",
    input: { ...blank, name: "Review request", trigger: "order_status", status: "Delivered", action: "sms", delayMinutes: 3 * 1440, text: "{name}, আপনার {order} অর্ডারটি কেমন লাগলো? ওয়েবসাইটে একটি রিভিউ দিলে আমরা খুশি হব। - Bongoboti" },
  },
  {
    label: "Low stock",
    about: "Notifies the admins when a product runs low.",
    input: { ...blank, name: "Low stock", trigger: "low_stock", delayMinutes: 0, text: "{product} has {total} pieces left." },
  },
];
