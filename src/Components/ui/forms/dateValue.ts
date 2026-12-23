/**
 * Dates travel through the forms as local "yyyy-mm-dd" strings. They are never
 * read through `new Date("yyyy-mm-dd")` or `toISOString()`, which use UTC and
 * move the day in Bangladesh.
 */

export interface DateRange {
  from: string;
  to: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

export const toDateValue = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Local "hh:mm". */
export const toTimeValue = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const todayValue = () => toDateValue(new Date());

/** Local date for "yyyy-mm-dd" (a time after it is ignored), or undefined. */
export const parseDateValue = (value?: string | null) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!match) return undefined;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  // Rejects dates like 2026-02-31, which would roll over.
  return date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : undefined;
};

/** "yyyy-mm-dd" part of a date or date-time string. */
export const datePart = (value?: string | null) =>
  parseDateValue(value) ? (value as string).slice(0, 10) : "";

/** "hh:mm" part of a date-time string. */
export const timePart = (value?: string | null) =>
  /T(\d{2}:\d{2})/.exec(value ?? "")?.[1] ?? "";

export const addDays = (value: string, days: number) => {
  const date = parseDateValue(value);
  if (!date) return value;
  return toDateValue(
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days),
  );
};

/** Keeps the day where it can: 31 Jan plus one month is 28 Feb. */
export const addMonths = (value: string, months: number) => {
  const date = parseDateValue(value);
  if (!date) return value;
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return toDateValue(target);
};

export const startOfMonth = (value: string) => `${value.slice(0, 7)}-01`;

// ISO strings sort like dates, so plain comparison is enough.
export const isOutside = (value: string, min?: string, max?: string) =>
  Boolean((min && value < min) || (max && value > max));

export const clampDate = (value: string, min?: string, max?: string) =>
  min && value < min ? min : max && value > max ? max : value;

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const longDayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

const format = (formatter: Intl.DateTimeFormat, value: string) => {
  const date = parseDateValue(value);
  return date ? formatter.format(date) : "";
};

/** "12 Mar 2026" */
export const formatDateValue = (value: string) => format(dayFormat, value);
/** "Thursday 12 March 2026" */
export const formatLongDate = (value: string) => format(longDayFormat, value);
/** "March 2026" */
export const formatMonth = (value: string) => format(monthFormat, value);

/** "12 Mar 2026, 4:30 PM" */
export const formatDateTimeValue = (value: string) => {
  const day = formatDateValue(value);
  const [hours, minutes] = timePart(value).split(":").map(Number);
  if (!day || Number.isNaN(hours)) return day;
  return `${day}, ${timeFormat.format(new Date(2000, 0, 1, hours, minutes))}`;
};

/** "1 – 12 Mar 2026", "28 Feb – 3 Mar 2026"; one day shows once. */
export const formatDateRange = ({ from, to }: DateRange) => {
  const start = parseDateValue(from);
  const end = parseDateValue(to);
  if (!start && !end) return "";
  if (!end) return `From ${formatDateValue(from)}`;
  if (!start) return `Until ${formatDateValue(to)}`;
  if (from === to) return formatDateValue(from);
  if (start.getFullYear() !== end.getFullYear())
    return `${formatDateValue(from)} – ${formatDateValue(to)}`;
  const sameMonth = start.getMonth() === end.getMonth();
  const first = sameMonth
    ? String(start.getDate())
    : dayFormat.format(start).replace(/ \d{4}$/, "");
  return `${first} – ${formatDateValue(to)}`;
};
