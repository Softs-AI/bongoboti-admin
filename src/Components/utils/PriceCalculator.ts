import toast from "react-hot-toast";

export const discountCalculator = (price: number, discount: number) => {
  let dis = 0;
  dis = (price * discount) / 100;
  return dis;
};

export const discountPercentage = (price: number, discountPrice: number) => {
  const percentage = ((price - discountPrice) / price) * 100;
  return Math.floor(percentage);
};

// utils.ts
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

export const formatTime = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(date));

export const copyToClipboard = (text: string, message: string) => {
  if (!text) return;
  navigator.clipboard.writeText(text);
  toast.success(`${message} Copied`);
};

// Number formatting helpers
export const formatNumber = (value: number | string) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value ?? "");
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
    num
  );
};

export const formatCurrency = (
  value: number | string,
  currency: string = "BDT"
) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return String(value ?? "");
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(num);
};

export const getCustomerType = (userId: any) => {
  if (
    userId?.totalCanceledOrderCount >
    Number(userId?.totalConfirmedOrderCount ?? 0) +
      Number(userId?.totalCompletedOrderCount ?? 0)
  )
    return {
      label: "Probably Fraud",
      color: "bg-red-100 text-red-600 animate-bounce",
    };
  if (
    Number(userId?.totalConfirmedOrderCount ?? 0) +
      Number(userId?.totalCompletedOrderCount ?? 0) <=
    1
  )
    return { label: "New", color: "text-blue-600 bg-blue-200" };
  if (
    Number(userId?.totalConfirmedOrderCount ?? 0) +
      Number(userId?.totalCompletedOrderCount ?? 0) >
    5
  )
    return { label: "Regular", color: "text-green-600 bg-green-200" };
  return { label: "Repeated", color: "text-orange-600 bg-orange-200" };
};
