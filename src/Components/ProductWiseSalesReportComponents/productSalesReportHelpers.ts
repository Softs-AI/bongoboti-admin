export interface ReportFilters {
  startDate: string;
  endDate: string;
  orderStatus: string;
}

export type ProductSortKey = "totalQuantity" | "totalDiscountedRevenue" | "totalProfit";

export const SORT_OPTIONS: { value: ProductSortKey; label: string }[] = [
  { value: "totalQuantity", label: "Quantity" },
  { value: "totalDiscountedRevenue", label: "Revenue" },
  { value: "totalProfit", label: "Profit" },
];

// Local date parts on purpose: toISOString() rolls the day backwards for
// anything east of UTC, which silently picks the wrong date in Dhaka.
export const toInputValue = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export const parseInputValue = (value: string) => new Date(`${value}T00:00:00`);

export const addDays = (value: string, days: number) => {
  const date = parseInputValue(value);
  date.setDate(date.getDate() + days);
  return toInputValue(date);
};

export const formatAmount = (value?: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(value ?? 0)
  );

export const formatNumber = (value?: number) =>
  new Intl.NumberFormat("en-IN").format(Number(value ?? 0));

export const formatRangeLabel = (startDate: string, endDate: string) => {
  if (!startDate || !endDate) return "";

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  };
  const from = parseInputValue(startDate).toLocaleDateString("en-GB", options);
  const to = parseInputValue(endDate).toLocaleDateString("en-GB", options);

  return from === to ? from : `${from} - ${to}`;
};

export const buildDefaultFilters = (): ReportFilters => {
  const today = toInputValue(new Date());
  return { startDate: today, endDate: today, orderStatus: "" };
};

export const quickRanges = (): { label: string; range: ReportFilters }[] => {
  const now = new Date();
  const today = toInputValue(now);
  const monthStart = toInputValue(new Date(now.getFullYear(), now.getMonth(), 1));
  const lastMonthStart = toInputValue(
    new Date(now.getFullYear(), now.getMonth() - 1, 1)
  );
  const lastMonthEnd = toInputValue(new Date(now.getFullYear(), now.getMonth(), 0));

  return [
    { label: "Today", range: { startDate: today, endDate: today, orderStatus: "" } },
    {
      label: "Last 7 days",
      range: { startDate: addDays(today, -6), endDate: today, orderStatus: "" },
    },
    {
      label: "Last 30 days",
      range: { startDate: addDays(today, -29), endDate: today, orderStatus: "" },
    },
    {
      label: "This month",
      range: { startDate: monthStart, endDate: today, orderStatus: "" },
    },
    {
      label: "Last month",
      range: {
        startDate: lastMonthStart,
        endDate: lastMonthEnd,
        orderStatus: "",
      },
    },
  ];
};

export const isFilterRangeValid = (filters: ReportFilters) =>
  !!filters.startDate &&
  !!filters.endDate &&
  filters.startDate <= filters.endDate;

export const stripSkuPrefix = (productId: string) =>
  productId.replace(/^(GMK|BLG)-/, "");
