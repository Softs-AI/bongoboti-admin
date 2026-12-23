import { getCustomerType } from "@/Components/utils/PriceCalculator";
import { Tone } from "@/Components/ui";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

export const formatOrderDate = (value: string | Date) =>
  `${dateFormat.format(new Date(value))}, ${timeFormat.format(new Date(value))}`;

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

/** Icon button used beside a value inside a row; larger on touch cards. */
export const rowIconClass =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 @4xl:size-6 [&>svg]:size-3.5";
