/** Google bills in dollars. A single chat costs a fraction of a cent. */
export const formatUsd = (value: number) =>
  value > 0 && value < 0.0001 ? "<$0.0001" : `$${value.toFixed(value > 0 && value < 1 ? 4 : 2)}`;

export const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

const utc = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(day));

/** "2026-12-23" is a day in Dhaka: read as UTC so no time zone moves it. */
export const dayLabel = (day: string) => utc(day, { day: "numeric", month: "short" });

/** Seven full dates do not fit side by side on a phone. */
export const weekday = (day: string) => utc(day, { weekday: "short" });

/** "list_orders" as "List orders". */
export const toolLabel = (name: string) => {
  const words = name.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const PROBLEMS: Record<number, string> = {
  400: "Request or key refused",
  401: "Key refused",
  402: "No billing credit left",
  403: "Not allowed for this key",
  404: "Model not available",
  429: "Usage limit reached",
  500: "Error at Google",
  503: "Model overloaded",
};

export const problemText = (status?: number) =>
  status ? (PROBLEMS[status] ?? `Failed (${status})`) : "No answer in time";
