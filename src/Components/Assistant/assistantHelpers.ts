import type { AssistantCard } from "@/services/assistantServices";

/**
 * Pure helpers for the assistant chat. No React, no axios, no DOM, so they can
 * be unit tested on their own later.
 */

/** Same limits as the backend (`AssistantController`). */
export const MAX_MESSAGE_CHARS = 2000;
export const MAX_IMAGE_KEYS = 10;
/** Show the character counter once the message gets this long. */
export const COUNTER_THRESHOLD = 1800;

/**
 * Why a message cannot be sent, or null when it can. The backend counts
 * UTF-16 code units (`string.length`), so this does too; Bangla text counts the
 * same on both sides.
 */
export const validateMessage = (text: string): string | null => {
  if (text.trim() === "") return "Please type a message.";
  if (text.length > MAX_MESSAGE_CHARS) {
    return `Message is too long (maximum ${MAX_MESSAGE_CHARS} characters).`;
  }
  return null;
};

const TOOL_LABELS: Record<string, string> = {
  list_products: "Looked up products",
  get_product: "Looked up a product",
  list_orders: "Looked up orders",
  get_order: "Looked up an order",
  order_status_summary: "Checked order counts",
  list_incomplete_orders: "Checked incomplete orders",
  dashboard_overview: "Checked the dashboard",
  sales_report: "Checked sales",
  best_sellers: "Checked best sellers",
  list_customers: "Looked up customers",
  get_customer: "Looked up a customer",
  list_coupons: "Looked up coupons",
  list_banners: "Looked up banners",
  list_categories: "Looked up categories",
  get_shop_settings: "Read shop settings",
  create_product: "Created a product",
  update_product: "Updated a product",
  create_category: "Created a category",
  create_brand: "Created a brand",
  create_banner: "Created a banner",
  create_coupon: "Created a coupon",
  update_shop_contact: "Updated shop contact info",
  update_coupon: "Updated a coupon",
  update_category: "Updated a category",
  update_brand: "Updated a brand",
  change_order_status: "Changed order status",
  update_products: "Updated products",
  delete_products: "Deleted products",
  delete_banners: "Deleted banners",
  delete_categories: "Deleted categories",
  delete_brands: "Deleted brands",
  delete_coupons: "Deleted coupons",
  update_social_links: "Updated social links",
  update_seo: "Updated SEO text",
  add_delivery_area: "Set a delivery charge",
  set_free_delivery: "Changed free delivery",
  list_catalog_options: "Checked brands and attributes",
  list_reviews: "Looked up reviews",
  calculate: "Did the maths",
  add_order_note: "Added an order note",
  review_approval: "Updated a review",
};

/** A friendly label for a tool name; unknown names are made readable. */
export const toolLabel = (name: string): string => {
  const known = TOOL_LABELS[name];
  if (known) return known;
  const readable = String(name || "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim();
  return readable ? readable.charAt(0).toUpperCase() + readable.slice(1) : "An action";
};

export interface ToolCallInfo {
  name: string;
  ok: boolean;
}

/** Tools that change shop data. Everything else only reads . */
const DATA_CHANGING_TOOLS = new Set([
  "create_product",
  "update_product",
  "create_category",
  "create_brand",
  "create_banner",
  "create_coupon",
  "update_shop_contact",
  "update_coupon",
  "update_category",
  "update_brand",
  "change_order_status",
  "update_products",
  "delete_products",
  "delete_banners",
  "delete_categories",
  "delete_brands",
  "delete_coupons",
  "update_social_links",
  "update_seo",
  "add_delivery_area",
  "set_free_delivery",
  "add_order_note",
  "review_approval",
]);

/**
 * True when a reply's tool calls changed shop data, so the pages behind the
 * chat panel (orders list, counters, ...) are showing stale numbers.
 */
export const changedShopData = (toolCalls: ToolCallInfo[] | undefined): boolean =>
  Array.isArray(toolCalls) &&
  toolCalls.some((c) => c && c.ok === true && DATA_CHANGING_TOOLS.has(c.name));

export interface ToolNoteItem {
  key: string;
  label: string;
  failed: boolean;
}

/** Calls the note leaves out: their result is shown another way, or is private. */
const QUIET_TOOLS = new Set([
  "show_products",
  "show_cards",
  "remember_preference",
]);

/** The "what the assistant did" note; repeated calls are merged ("x3"). */
export const summarizeToolCalls = (
  toolCalls: ToolCallInfo[] | undefined,
): ToolNoteItem[] => {
  if (!Array.isArray(toolCalls)) return [];
  const groups = new Map<string, { name: string; ok: boolean; count: number }>();
  for (const call of toolCalls) {
    if (!call || typeof call.name !== "string" || QUIET_TOOLS.has(call.name)) continue;
    const ok = call.ok === true;
    const key = `${call.name}:${ok ? "ok" : "fail"}`;
    const existing = groups.get(key);
    if (existing) existing.count += 1;
    else groups.set(key, { name: call.name, ok, count: 1 });
  }
  return [...groups.entries()].map(([key, g]) => ({
    key,
    label: g.count > 1 ? `${toolLabel(g.name)} x${g.count}` : toolLabel(g.name),
    failed: !g.ok,
  }));
};

const ATTACHED_SUFFIX = /\n\[attached image keys: ([^\]]*)\]\s*$/;

/**
 * The backend stores an uploaded image as a trailing
 * "[attached image keys: a, b]" line on the user's message. Split it off so the
 * chat shows what the admin typed, plus a count of the photos.
 */
export const splitAttachedKeys = (
  content: string,
): { text: string; imageCount: number } => {
  const match = ATTACHED_SUFFIX.exec(content);
  if (!match) return { text: content, imageCount: 0 };
  const count = match[1].split(",").filter((k) => k.trim() !== "").length;
  return { text: content.slice(0, match.index), imageCount: count };
};

export interface AssistantErrorInfo {
  message: string;
  /**
   * "safe": the server rejected the request before running anything (429), so
   * sending the same message again cannot repeat an action.
   * "never": do not offer a blind retry. Either the same request would fail
   * again (400/401/402/403/503), or the outcome is unknown (`ambiguous`).
   */
  retry: "safe" | "never";
  /**
   * The outcome is unknown: no response at all (dropped connection) or a 5xx
   * (a proxy 502/504 can fire while the backend turn keeps running and
   * executes writes). The UI must let the admin check the stored chat
   * instead of re-sending.
   */
  ambiguous: boolean;
}

const NETWORK_MESSAGE =
  "Could not reach the server. If you asked me to change something, please check before sending it again.";

const SERVER_MESSAGE =
  "Something went wrong on the server. If you asked me to change something, please check before sending it again.";

/**
 * Maps a failed request (an axios error, or anything thrown) to a specific
 * message for the admin and to what the UI may offer next.
 */
export const describeAssistantError = (error: unknown): AssistantErrorInfo => {
  const response = (error as { response?: { status?: unknown; data?: unknown } } | null)
    ?.response;
  if (!response) return { message: NETWORK_MESSAGE, retry: "never", ambiguous: true };

  const status = typeof response.status === "number" ? response.status : 0;
  const data = response.data as { message?: unknown } | undefined;
  const serverMessage =
    typeof data?.message === "string" && data.message.trim() !== ""
      ? data.message.trim()
      : "";
  const rejected = (message: string): AssistantErrorInfo => ({
    message,
    retry: "never",
    ambiguous: false,
  });

  switch (status) {
    case 400:
      return rejected(
        serverMessage || "That message could not be sent. Please check it and try again.",
      );
    case 401:
      return rejected("Your session has expired. Please sign in again.");
    case 403:
      return rejected(serverMessage || "You are not allowed to use the assistant.");
    case 429:
      // Rate-limited before any work runs, so sending again is safe.
      return {
        message: "You are sending messages too fast. Please wait a minute, then try again.",
        retry: "safe",
        ambiguous: false,
      };
    case 503:
      return rejected(serverMessage || "Dalal Chat is not set up yet.");
    default:
      return status >= 500
        ? { message: SERVER_MESSAGE, retry: "never", ambiguous: true }
        : rejected("Something went wrong. Please try again.");
  }
};

/**
 * Example prompts for the empty state (Bangla, Banglish and English). Each one
 * is a job the assistant's own tools can finish end to end, so a first try
 * always works: sales, pending orders, best customers and low stock.
 */
export const EXAMPLE_PROMPTS: string[] = [
  "গত ৭ দিনের বিক্রি কেমন হলো?",
  "pending order gulo dekhao",
  "আমার সেরা ১০ জন কাস্টমার কারা?",
  "Show products that are running low on stock",
];

/** The reply is written in Bengali script. */
export const isBangla = (text: string): boolean => /[\u0980-\u09ff]/.test(text);

type FollowUpKind = AssistantCard["kind"] | "products";

/** [Bangla, English]; each one is something the assistant's tools can answer. */
const FOLLOW_UPS: Record<FollowUpKind, [string, string][]> = {
  orders: [
    ["কোন অর্ডারগুলো পেন্ডিং আছে?", "Which orders are pending?"],
    ["কোন কাস্টমাররা বারবার অর্ডার করছে?", "Which customers order again and again?"],
    ["গত ৭ দিনের বিক্রি কেমন?", "How were the last 7 days of sales?"],
  ],
  order: [
    ["এই কাস্টমারের আগের অর্ডারগুলো দেখাও", "Show this customer's earlier orders"],
    ["পেন্ডিং অর্ডার আর কী কী আছে?", "What other orders are pending?"],
  ],
  customers: [
    ["সবচেয়ে বেশি কেনে কোন কাস্টমাররা?", "Who are my best customers?"],
    ["কারা একাধিকবার কিনেছে?", "Who has bought more than once?"],
    ["পুরোনো কাস্টমারদের আবার কীভাবে আনব?", "How do I bring old customers back?"],
  ],
  customer: [
    ["এই কাস্টমারের শেষ অর্ডারের বিস্তারিত দেখাও", "Show details of this customer's last order"],
    ["আমার সেরা ১০ জন কাস্টমার কারা?", "Who are my top 10 customers?"],
  ],
  sales: [
    ["কোন প্রোডাক্ট সবচেয়ে বেশি বিক্রি হচ্ছে?", "Which products sell the most?"],
    ["গত ৩০ দিনের বিক্রির রিপোর্ট দাও", "Give me the sales report for the last 30 days"],
    ["বিক্রি বাড়াতে এখন কী করা উচিত?", "What should I do now to sell more?"],
  ],
  statuses: [
    ["পেন্ডিং অর্ডারগুলো দেখাও", "Show the pending orders"],
    ["বাতিল হওয়া অর্ডারগুলো দেখাও", "Show the cancelled orders"],
  ],
  best_sellers: [
    ["কোন প্রোডাক্টের স্টক কমে গেছে?", "Which products are low on stock?"],
    ["গত ৭ দিনের বিক্রি কেমন?", "How were the last 7 days of sales?"],
  ],
  carts: [
    ["এই কাস্টমারদের অর্ডার শেষ করাতে কী করব?", "How do I get these customers to finish?"],
    ["পেন্ডিং অর্ডারগুলো দেখাও", "Show the pending orders"],
  ],
  coupons: [
    ["নতুন একটা কুপন বানাতে চাই", "I want to make a new coupon"],
    ["গত ৩০ দিনের বিক্রির রিপোর্ট দাও", "Give me the sales report for the last 30 days"],
  ],
  products: [
    ["কোন প্রোডাক্ট সবচেয়ে বেশি বিক্রি হচ্ছে?", "Which products sell the most?"],
    ["স্টক কম আছে কোনগুলো?", "Which ones are low on stock?"],
  ],
};

/** A jump from almost nothing says little; past 999% the size stops mattering. */
export const percentText = (value: number) => {
  const size = Math.abs(value);
  if (size > 999) return "999%+";
  return `${size.toFixed(size < 10 ? 1 : 0)}%`;
};

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${Math.round(count).toLocaleString("en-IN")} ${count === 1 ? one : many}`;

/** Up to three things to ask next, chosen by what the reply showed. */
export const followUpPrompts = (
  entry: { cards?: AssistantCard[]; products?: unknown[] },
  bangla: boolean,
): string[] => {
  const kinds: FollowUpKind[] = [
    ...(entry.cards ?? []).map((card) => card.kind),
    ...(entry.products?.length ? (["products"] as const) : []),
  ];
  const shownDays = (entry.cards ?? []).flatMap((card) =>
    card.kind === "sales" ? [card.period.replace("days:", "")] : [],
  );
  const all = kinds
    .flatMap((kind) => FOLLOW_UPS[kind] ?? [])
    // Not the report that is already on screen.
    .filter(([, en]) => !shownDays.some((days) => en.includes(`last ${days} days`)))
    // Nor the best sellers when they are.
    .filter(([, en]) => !(kinds.includes("best_sellers") && en.includes("sell the most")));
  return [...new Set(all.map(([bn, en]) => (bangla ? bn : en)))].slice(0, 3);
};
