export const formatAmount = (value?: number | string) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(value ?? 0)
  );

export const formatNumber = (value?: number | string) =>
  new Intl.NumberFormat("en-IN").format(Number(value ?? 0));

/** "৳1,20,000"; a loss keeps its minus sign in front of the symbol. */
export const formatTaka = (value?: number | string) => {
  const amount = Number(value ?? 0);
  return `${amount < 0 ? "−" : ""}৳${formatAmount(Math.abs(amount))}`;
};

export const formatCompact = (value?: number) => {
  const amount = Number(value ?? 0);
  if (Math.abs(amount) >= 10000000) return `${Number((amount / 10000000).toFixed(2))}Cr`;
  if (Math.abs(amount) >= 100000) return `${Number((amount / 100000).toFixed(2))}L`;
  if (Math.abs(amount) >= 1000) return `${Number((amount / 1000).toFixed(1))}K`;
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
