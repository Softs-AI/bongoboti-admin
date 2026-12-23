import {
  formatDay,
  formatDayTime,
  formatTaka,
  formatTimeOfDay,
  Tone,
} from "@/Components/ui";
import { getCustomerType } from "@/Components/utils/PriceCalculator";
import { getCourierTrackingUrl } from "@/services/courierServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";

const shortDateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

export const formatOrderDate = formatDayTime;

/** For the list: "Today, 10:42 AM", "21 Dec, 10:42 AM", or with the year. */
export const formatListDate = (value: string | Date) => {
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString())
    return `Today, ${formatTimeOfDay(date)}`;
  return date.getFullYear() === now.getFullYear()
    ? `${shortDateFormat.format(date)}, ${formatTimeOfDay(date)}`
    : formatDay(date);
};

export const shortOrderId = (orderId?: string) =>
  orderId?.replace("GMK-", "") ?? "";

/** An amount taken off a total: "−৳500", and plain "৳0" when there is none. */
export const deduction = (value?: number) =>
  Number(value) ? `−${formatTaka(value, 2)}` : formatTaka(0);

const CLOSED_UNPAID = ["Cancelled", "Duplicate Order", "Refunded"];

/** Closed without a sale: its due amount will never be collected. */
export const isOrderClosedUnpaid = (order: { orderStatus: string }) =>
  CLOSED_UNPAID.includes(order.orderStatus);

const CUSTOMER_TONES: Record<string, Tone> = {
  "Probably Fraud": "danger",
  New: "info",
  Regular: "success",
  Repeated: "neutral",
};

/** Same rule as `getCustomerType`, with a design-system tone. */
export const getCustomerBadge = (
  user: Parameters<typeof getCustomerType>[0],
): { label: string; tone: Tone } => {
  const { label } = getCustomerType(user);
  return {
    label: label === "Probably Fraud" ? "Probably fraud" : label,
    tone: CUSTOMER_TONES[label] ?? "neutral",
  };
};

/** Past orders of this customer by result. */
export const getCustomerHistory = (order: AdminSingleOrderDetails) => {
  const user = order?.userId;
  const total = Number(user?.totalOrderCount ?? 0);
  const success =
    Number(user?.totalConfirmedOrderCount ?? 0) +
    Number(user?.totalCompletedOrderCount ?? 0);
  const pending = Number(user?.totalPendingOrderCount ?? 0);
  const cancelled = Number(user?.totalCanceledOrderCount ?? 0);
  return {
    total,
    success,
    pending,
    cancelled,
    // Returned, in transit and so on: whatever the three buckets don't cover.
    other: Math.max(total - success - pending - cancelled, 0),
    successRate: total ? (success / total) * 100 : 0,
  };
};

export const getOrderProfit = (order: AdminSingleOrderDetails) => {
  const tradePrice = (order?.products ?? []).reduce(
    (sum, product) => sum + product.buyingPrice * product.quantity,
    0,
  );
  const profit = order.totalAmount - tradePrice - order.deliveryCost;
  return {
    tradePrice,
    profit,
    percent: tradePrice ? (profit / tradePrice) * 100 : null,
  };
};

/** The stored IP is sometimes a JSON blob ({"at":…,"value":"1.2.3.4"}). */
export const getDisplayIp = (raw = "") => {
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed?.value === "string" ? parsed.value : raw;
  } catch {
    return raw;
  }
};

const WHATSAPP_MESSAGE = `Assalamualaikum\n"Bongoboti" Theke order confirmation er jonno apnake call deya hoyeche\nApnar response na thakay apnar order ta confirm hoi nai.\nOrder confirm korte 01XXX-XXXXXX number e call korun\nThank You`;

export const getWhatsAppUrl = (phone?: string) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  const number =
    !digits.startsWith("880") && digits.startsWith("0") ? `88${digits}` : digits;
  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
    : undefined;
};

export const getTelUrl = (phone?: string) => {
  const number = (phone ?? "").replace(/[^\d+]/g, "");
  return number ? `tel:${number}` : undefined;
};

export const getOrderTrackingUrl = (order: AdminSingleOrderDetails) =>
  order.courierTrackingUrl ||
  getCourierTrackingUrl(
    order.bookedCourier,
    order.courierTracking,
    order.phoneNumber,
  );
