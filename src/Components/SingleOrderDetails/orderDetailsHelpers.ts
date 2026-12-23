const dateTime = (
  value: string | Date | undefined,
  dateOptions: Intl.DateTimeFormatOptions,
) => {
  const date = new Date(value ?? new Date());
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return `${new Intl.DateTimeFormat("en-GB", dateOptions).format(
    date,
  )}, ${new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date)}`;
};

export const formatOrderDate = (value?: string | Date) =>
  dateTime(value, { day: "numeric", month: "short", year: "numeric" });

export const formatShortDate = (value?: string | Date) =>
  dateTime(value, { day: "numeric", month: "short" });

/** Id of the order before (-1) or after (1), keeping the prefix and padding. */
export const getNeighbourOrderId = (orderId: string, step: 1 | -1) => {
  const prefix = orderId.split("-")[0] || "GMK";
  const number = Number(orderId.replace(`${prefix}-`, "")) + step;
  return `${prefix}-${String(number).padStart(6, "0")}`;
};
