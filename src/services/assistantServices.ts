import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/**
 * Shapes match `AssistantController` in bongoboti-backend
 * (`/v1/admin/assistant`). The bearer token is attached by the axios request
 * interceptor, like every other admin service.
 */

/** A product the assistant showed as a card. */
export interface AssistantProductCard {
  id: string;
  name: string;
  productCode?: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  image?: string;
  category?: string;
}

/** An order the assistant showed. `id` is its order number, lower case. */
export interface AssistantOrderCard {
  id: string;
  orderNo: string;
  name?: string;
  phone?: string;
  district?: string;
  status?: string;
  payment?: string;
  total?: number;
  paid?: number;
  due?: number;
  items?: number;
  at?: string;
}

export interface AssistantOrderDetailCard extends AssistantOrderCard {
  address?: string;
  subtotal?: number;
  deliveryCharge?: number;
  discount?: number;
  courier?: string;
  tracking?: string;
  lines: { name: string; image?: string; variantLabel?: string; quantity: number; price?: number }[];
  timeline: { at?: string; message: string }[];
}

/** A customer account. `id` is its _id. */
export interface AssistantCustomerCard {
  id: string;
  name: string;
  phone?: string;
  district?: string;
  orders: number;
  delivered: number;
  cancelled: number;
  spent: number;
  lastOrderNo?: string;
  lastAt?: string;
}

export interface AssistantCartCard {
  id: string;
  name: string;
  phone?: string;
  status?: string;
  at?: string;
  items: number;
  value?: number;
  products: string[];
}

export interface AssistantBestSeller {
  code?: string;
  name: string;
  image?: string;
  quantity: number;
  revenue: number;
  orders?: number;
}

export interface AssistantCouponCard {
  code: string;
  type?: string;
  amount?: number;
  minimum?: number;
  expiry?: string;
  status?: string;
}

export interface AssistantSalesFigure {
  key: string;
  value: number;
  money?: boolean;
  orders?: number;
  /** Percent against the period before. */
  change?: number;
}

/** Mirrors `ChatCard` in the backend's src/assistant/types.ts. */
export type AssistantCard =
  | { kind: "orders"; items: AssistantOrderCard[]; total?: number; status?: string }
  | { kind: "order"; order: AssistantOrderDetailCard }
  | { kind: "customers"; items: AssistantCustomerCard[]; total?: number }
  | {
      kind: "customer";
      customer: AssistantCustomerCard;
      firstAt?: string;
      favourites: { name: string; quantity: number }[];
      recent: AssistantOrderCard[];
    }
  | {
      kind: "sales";
      /** "now" (today, this week, this month) or "days:N". */
      period: string;
      figures: AssistantSalesFigure[];
      trend: { label: string; revenue: number; orders: number }[];
    }
  | { kind: "statuses"; items: { status: string; count: number; amount: number }[] }
  | { kind: "best_sellers"; days: number; items: AssistantBestSeller[] }
  | { kind: "carts"; items: AssistantCartCard[]; total?: number }
  | { kind: "coupons"; items: AssistantCouponCard[] };

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
  products?: AssistantProductCard[];
  cards?: AssistantCard[];
  action?: AssistantActionCard;
  at: string;
}

export type AssistantActionStatus = "pending" | "done" | "declined" | "failed" | "expired";

/** A change the assistant prepared; it runs only when the merchant taps Yes. */
export interface AssistantActionCard {
  id: string;
  tool: string;
  title: string;
  fields: { label: string; value: string }[];
  status: AssistantActionStatus;
  note?: string;
  adminPath?: string;
  /** Every record a batch will touch; `skip` ones are left as they are. */
  items?: { title: string; detail?: string; skip?: boolean }[];
  /** Removes or reverses something (delete, cancel, refund). */
  danger?: boolean;
}

export interface AssistantActionAnswer {
  success: boolean;
  status: AssistantActionStatus;
  reply?: string;
  message?: string;
  adminPath?: string;
}

export interface AssistantToolCall {
  name: string;
  ok: boolean;
}

export interface AssistantChatResponse {
  success: boolean;
  reply: string;
  products?: AssistantProductCard[];
  cards?: AssistantCard[];
  action?: AssistantActionCard;
  toolCalls: AssistantToolCall[];
}

export interface AssistantSession {
  success: boolean;
  messages: AssistantMessage[];
}

const ASSISTANT_URL = `${BASE_URL_ADMIN}/assistant`;

export const sendAssistantMessage = async (
  message: string,
  imageKeys?: string[],
): Promise<AssistantChatResponse> => {
  const { data } = await axios.post<AssistantChatResponse>(`${ASSISTANT_URL}/chat`, {
    message,
    ...(imageKeys && imageKeys.length > 0 ? { imageKeys } : {}),
  });
  return data;
};

/** The admin's Yes or No on a confirm card. */
export const answerAssistantAction = async (
  actionId: string,
  decision: "yes" | "no",
): Promise<AssistantActionAnswer> => {
  const { data } = await axios.post<AssistantActionAnswer>(
    `${ASSISTANT_URL}/actions/${encodeURIComponent(actionId)}`,
    { decision },
  );
  return data;
};

export const getAssistantSession = async (): Promise<AssistantSession> => {
  const { data } = await axios.get<AssistantSession>(`${ASSISTANT_URL}/session`);
  return data;
};

/** How the shop stands now. A part the admin's role may not see is missing. */
export interface AssistantOverview {
  sales?: Record<"today" | "week" | "month", { orders: number; amount: number }>;
  pendingOrders?: { count: number; amount: number };
  products?: { total: number; low: number; out: number };
  reviewsWaiting?: number;
}

/** `incomplete`: some part failed to load. */
export const getAssistantOverview = async (): Promise<{
  overview: AssistantOverview;
  incomplete: boolean;
}> => {
  const { data } = await axios.get(`${ASSISTANT_URL}/overview`);
  return { overview: data?.overview ?? {}, incomplete: data?.incomplete === true };
};

/** The state of the Gemini key. The server never returns the key itself. */
export interface AssistantSettings {
  /** "panel": saved on this page. "env": the server's own. */
  source: "panel" | "env" | "none";
  keyEnding?: string;
  updatedAt?: string;
  /** Empty while Soft AI answers. */
  model: string;
  softKeyEnding?: string;
  /** Set while Dalal Chat runs on Soft AI, our own hosted models. */
  softModel?: string;
  /** Saved, but something still keeps Gemini from answering. */
  notice?: string;
}

/** The chat models a Soft AI key can use now. No key = the saved one. */
export const getSoftAiModels = async (apiKey?: string): Promise<string[]> => {
  const { data } = await axios.post<{ models: string[] }>(`${ASSISTANT_URL}/settings/soft/models`, { apiKey });
  return data.models;
};

/** Moves Dalal Chat to this Soft AI model. No key keeps the saved one. */
export const chooseSoftAi = async (choice: { model: string; apiKey?: string }): Promise<AssistantSettings> => {
  const { data } = await axios.put<AssistantSettings>(`${ASSISTANT_URL}/settings/soft`, choice);
  return data;
};

export const removeSoftAi = async (): Promise<AssistantSettings> => {
  const { data } = await axios.delete<AssistantSettings>(`${ASSISTANT_URL}/settings/soft`);
  return data;
};

export const getAssistantSettings = async (): Promise<AssistantSettings> => {
  const { data } = await axios.get<AssistantSettings>(`${ASSISTANT_URL}/settings`);
  return data;
};

/** The server tries the key with Gemini first and refuses one that fails. */
export const saveAssistantApiKey = async (apiKey: string): Promise<AssistantSettings> => {
  const { data } = await axios.put<AssistantSettings>(`${ASSISTANT_URL}/settings`, { apiKey });
  return data;
};

export interface AssistantModel {
  id: string;
  name: string;
  /** The most tokens it reads and writes in one request. */
  inputLimit?: number;
  outputLimit?: number;
  /** US dollars per 1 million tokens on Google's paid tier; not known for every model. */
  price?: { input: number; output: number; /** Google also serves it on the free tier. */ free: boolean };
  /** An old model: Google answers with this one instead. */
  routedTo?: string;
  /** Google told this key that its free limit for the model is zero. */
  noFreeQuota?: boolean;
}

export interface AssistantModelList {
  models: AssistantModel[];
  /** When prices and free marks were last read from Google's price page. */
  prices: { syncedAt: string | null; failed: boolean };
  /** From Google's limit errors; null until one said so. */
  keyTier: "free" | "paid" | null;
}

/** The chat models the key in use can run, straight from Gemini. */
export const getAssistantModels = async (sync = false): Promise<AssistantModelList> => {
  const { data } = await axios.get<AssistantModelList>(`${ASSISTANT_URL}/settings/models`, {
    params: sync ? { sync: 1 } : undefined,
  });
  return data;
};

/** The server tries the model first and refuses one that cannot run the chat. */
export const chooseAssistantModel = async (model: string): Promise<AssistantSettings> => {
  const { data } = await axios.put<AssistantSettings>(`${ASSISTANT_URL}/settings/model`, { model });
  return data;
};

/** One tiny request with the key and model in use. Fails when Gemini does not answer. */
/** `notice` says which model answers instead of the chosen one. */
export interface AssistantConnectionTest {
  model: string;
  durationMs: number;
  notice?: string;
}

export const testAssistantConnection = async (): Promise<AssistantConnectionTest> => {
  const { data } = await axios.post<AssistantConnectionTest>(`${ASSISTANT_URL}/settings/test`);
  return data;
};

interface UsageFigures {
  requests: number;
  failed: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
}

/** The shop's own count of its Gemini use: Google has no API for it. */
export interface AssistantUsage {
  days: number;
  countedSince: string | null;
  /** The running calendar month, whatever period is asked for. */
  month: { costUsd: number; requests: number; budgetUsd: number | null; day: number; days: number };
  totals: UsageFigures & {
    cachedTokens: number;
    /** Answered requests to models whose price is not known. */
    unpriced: number;
    questions: number;
    averageReplyMs: number;
  };
  byDay: (UsageFigures & { day: string })[];
  byModel: (UsageFigures & { model: string; averageMs: number; priced: boolean })[];
  byAdmin: (UsageFigures & { id: string; name: string; role: string; questions: number })[];
  tools: { name: string; count: number; failed: number }[];
  problems: { model: string; status?: number; reason?: string; count: number; last: string }[];
}

export const getAssistantUsage = async (days: number): Promise<AssistantUsage> => {
  const { data } = await axios.get<AssistantUsage>(`${ASSISTANT_URL}/usage`, { params: { days } });
  return data;
};

/** null removes the budget. It is only shown and warned about: the chat never stops for it. */
export const setAssistantBudget = async (monthlyBudgetUsd: number | null): Promise<void> => {
  await axios.put(`${ASSISTANT_URL}/settings/budget`, { monthlyBudgetUsd });
};

/** How this admin wants Dalal Chat to answer. Each admin has their own. */
export interface AssistantPreferences {
  nickname: string;
  language: "auto" | "bangla" | "banglish" | "english";
  length: "short" | "balanced" | "detailed";
  tone: "friendly" | "formal" | "direct";
  instructions: string;
  starters: string[];
  enterSends: boolean;
  memory: boolean;
}

export interface AssistantPersonal {
  preferences: AssistantPreferences;
  /** What Dalal Chat noted about them, newest first. */
  notes: { text: string; at: string }[];
}

export const getAssistantPersonal = async (): Promise<AssistantPersonal> => {
  const { data } = await axios.get<AssistantPersonal>(`${ASSISTANT_URL}/personal`);
  return data;
};

export const saveAssistantPersonal = async (preferences: AssistantPreferences): Promise<AssistantPersonal> => {
  const { data } = await axios.put<AssistantPersonal>(`${ASSISTANT_URL}/personal`, { preferences });
  return data;
};

/** One note, or everything Dalal Chat learned about this admin. */
export const forgetAssistantMemory = async (text?: string): Promise<AssistantPersonal> => {
  const { data } = await axios.post<AssistantPersonal>(`${ASSISTANT_URL}/personal/forget`, text === undefined ? {} : { text });
  return data;
};

export const removeAssistantApiKey = async (): Promise<AssistantSettings> => {
  const { data } = await axios.delete<AssistantSettings>(`${ASSISTANT_URL}/settings`);
  return data;
};

/** An earlier chat in the Dalal Chat history. */
export interface AssistantThreadSummary {
  id: string;
  title: string;
  messageCount: number;
  lastMessageAt: string;
}

export interface AssistantThreadList {
  /** The live chat, or null when it is empty. `id` is its lasting id, for the page's ?chat= link. */
  current: { id?: string; title: string; messageCount: number; lastMessageAt: string } | null;
  threads: AssistantThreadSummary[];
}

export const listAssistantThreads = async (): Promise<AssistantThreadList> => {
  const { data } = await axios.get<AssistantThreadList>(`${ASSISTANT_URL}/threads`);
  return {
    current: data?.current ?? null,
    threads: Array.isArray(data?.threads) ? data.threads : [],
  };
};

/** Moves the live chat into the history and starts an empty one. */
export const startNewAssistantThread = async (): Promise<void> => {
  await axios.post(`${ASSISTANT_URL}/threads/new`);
};

/** Makes an earlier chat the live one again (the live one goes to the history). */
export const openAssistantThread = async (threadId: string): Promise<void> => {
  await axios.post(`${ASSISTANT_URL}/threads/${encodeURIComponent(threadId)}/open`);
};

/**
 * Uploads one picture through `/aws/upload-one` (signed URL, then a PUT to
 * storage) and returns the storage key to send as `imageKeys`.
 */
export const uploadAssistantImage = async (file: File): Promise<string> => {
  const { data } = await axios.post<{ key: string; signed_url: string }>(
    `${BASE_URL_ADMIN}/aws/upload-one`,
    {
      filename: file.name,
      extension: file.name.split(".").pop()?.toLowerCase() || "png",
      contentType: file.type,
      folderName: "products",
    },
  );
  const stored = await fetch(data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!stored.ok) throw new Error("Upload failed");
  return data.key;
};
