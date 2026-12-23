/**
 * Figures as this shop writes them: Indian digit grouping, ৳ in front.
 * The only money and count formatters in the app; free of chart code.
 */
type Figure = number | string | null;

const toNumber = (value?: Figure) => Number(value ?? 0) || 0;

/** "1,20,000". Whole by default; `decimals` shows only when there is a fraction. */
export const formatAmount = (value?: Figure, decimals = 0) => {
  const amount = Number(toNumber(value).toFixed(decimals));
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
};

/** Counts and rates: "1,20,000", "12.5". */
export const formatNumber = (value?: Figure) =>
  new Intl.NumberFormat("en-IN").format(toNumber(value));

/**
 * "৳1,20,000"; a loss keeps its minus sign in front of the symbol.
 * Pass `decimals: 2` where paisa matter (order totals, payouts).
 */
export const formatTaka = (value?: Figure, decimals = 0) => {
  const amount = Number(toNumber(value).toFixed(decimals));
  return `${amount < 0 ? "−" : ""}৳${formatAmount(Math.abs(amount), decimals)}`;
};

/** "12K", "1.2L", "3Cr": for axes, where the full figure doesn't fit. */
export const formatCompact = (value?: Figure) => {
  const amount = toNumber(value);
  if (Math.abs(amount) >= 10000000)
    return `${Number((amount / 10000000).toFixed(2))}Cr`;
  if (Math.abs(amount) >= 100000)
    return `${Number((amount / 100000).toFixed(2))}L`;
  if (Math.abs(amount) >= 1000) return `${Number((amount / 1000).toFixed(1))}K`;
  return formatAmount(amount);
};

export const percentOf = (value?: number, total?: number) => {
  if (!total) return 0;
  return Number((((value ?? 0) / total) * 100).toFixed(1));
};

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

type Moment = string | number | Date | null;

const printDate = (value: Moment | undefined, print: (date: Date) => string) => {
  const date = new Date(value ?? "");
  return Number.isNaN(date.getTime()) ? "–" : print(date);
};

/** A stored moment as its day: "12 Mar 2026"; "–" without a valid one. */
export const formatDay = (value?: Moment) =>
  printDate(value, (date) => dayFormat.format(date));

/** "4:30 PM" */
export const formatTimeOfDay = (value?: Moment) =>
  printDate(value, (date) => timeFormat.format(date));

/** "12 Mar 2026, 4:30 PM" */
export const formatDayTime = (value?: Moment) =>
  printDate(
    value,
    (date) => `${dayFormat.format(date)}, ${timeFormat.format(date)}`,
  );
