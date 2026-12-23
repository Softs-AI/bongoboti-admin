export {
  formatAmount,
  formatCompact,
  formatNumber,
  formatTaka,
  percentOf,
} from "@/Components/ui/format";

// Local date parts on purpose: toISOString() rolls the day backwards for
// anything east of UTC, which silently picks the wrong date in Dhaka.
export const toInputValue = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const parseInputValue = (value: string) => new Date(`${value}T00:00:00`);

// The report endpoints label days as "Monday 4 August 2025"; the charts only
// have room for the short form. Plain "2025-08-04" dates get the same form.
export const shortenDateLabel = (label?: string) => {
  if (!label) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    return parseInputValue(label).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
  }
  const parts = label.split(" ");
  if (parts.length < 3) return label;
  return `${parts[1]} ${parts[2].slice(0, 3)}`;
};

export const availableYears = (from = 2024) => {
  const years: number[] = [];
  for (let year = from; year <= new Date().getFullYear(); year++) {
    years.push(year);
  }
  return years;
};

/** The daily endpoint sends "22-12-2026"; anything else is shown as it came. */
export const formatDayLabel = (label?: string, withYear = false) => {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(label ?? "");
  if (!match) return label ?? "";
  const [, day, month, year] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("en-GB", {
    weekday: withYear ? "long" : undefined,
    day: "numeric",
    month: withYear ? "long" : "short",
    year: withYear ? "numeric" : undefined,
  });
};
