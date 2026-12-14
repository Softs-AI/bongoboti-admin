export const CHART_PALETTE = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#7c3aed",
  "#0891b2",
];

export const formatAmount = (value?: number | string) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(value ?? 0)
  );

export const formatNumber = (value?: number | string) =>
  new Intl.NumberFormat("en-IN").format(Number(value ?? 0));

export const formatCompact = (value?: number) => {
  const amount = Number(value ?? 0);
  if (Math.abs(amount) >= 10000000) return `${(amount / 10000000).toFixed(2)}Cr`;
  if (Math.abs(amount) >= 100000) return `${(amount / 100000).toFixed(2)}L`;
  if (Math.abs(amount) >= 1000) return `${(amount / 1000).toFixed(1)}K`;
  return formatAmount(amount);
};

// Local date parts on purpose: toISOString() rolls the day backwards for
// anything east of UTC, which silently picks the wrong date in Dhaka.
export const toInputValue = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const parseInputValue = (value: string) => new Date(`${value}T00:00:00`);

export const percentOf = (value?: number, total?: number) => {
  if (!total) return 0;
  return Number((((value ?? 0) / total) * 100).toFixed(1));
};

// The report endpoints label days as "Monday 4 August 2025"; the charts only
// have room for the short form.
export const shortenDateLabel = (label?: string) => {
  if (!label) return "";
  const parts = label.split(" ");
  if (parts.length < 3) return label;
  return `${parts[1]} ${parts[2]}`;
};

export const availableYears = (from = 2024) => {
  const years: number[] = [];
  for (let year = from; year <= new Date().getFullYear(); year++) {
    years.push(year);
  }
  return years;
};
