const dateTime = (
  value: string | Date | undefined,
  dateOptions: Intl.DateTimeFormatOptions,
) => {
  const date = new Date(value ?? new Date());
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return `${new Intl.DateTimeFormat("en-US", dateOptions).format(
    date,
  )}, ${new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
};

export const formatOrderDate = (value?: string | Date) =>
  dateTime(value, { day: "2-digit", month: "short", year: "numeric" });

export const formatShortDate = (value?: string | Date) =>
  dateTime(value, { day: "2-digit", month: "short" });

export const money = (value?: number) => `৳${(value ?? 0).toLocaleString()}`;
