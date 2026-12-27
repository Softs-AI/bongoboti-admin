import { SingleIncompleteOrderDetails } from "./adminOrdersTypes";

export interface MessengerConversation {
  _id: string;
  psid: string;
  /** Empty until Meta shares the customer's name. */
  name: string;
  aiOn: boolean;
  /** Staff wrote, so the AI keeps out until then. */
  aiPausedUntil?: string;
  needsHuman: boolean;
  humanReason: string;
  unreadCount: number;
  lastText: string;
  lastMessageAt: string;
  lastCustomerMessageAt?: string;
  /** When the customer last had the chat open. */
  customerReadAt?: string;
}

/** The message that another one answers, in short. */
export interface MessengerQuote {
  id: string;
  from: MessengerMessage["from"];
  adminName: string;
  /** Its words, or the names of its products. */
  text: string;
  /** The kind of its first file, or "". */
  file: string;
  /** An address or a storage key, or "". */
  image: string;
}

export interface MessengerMessage {
  _id: string;
  /** "page" is staff writing in Meta's own inbox. */
  from: "customer" | "ai" | "admin" | "page";
  text: string;
  /** `url` is Meta's address, or a storage key for what staff sent from here. */
  attachments: { type: string; url: string }[];
  /** What the AI heard or saw in the attachments. */
  heard?: string;
  products: {
    id: string;
    slug: string;
    name: string;
    price: number;
    discountPrice: number;
    mainImageUrl: string;
  }[];
  adminName: string;
  /** The emoji the customer put on this message. */
  reaction?: string;
  /** The message the customer pulled to answer it, or reacted to. */
  replyTo?: MessengerQuote;
  /** Not written: `text` is an emoji put on `replyTo`. */
  isReaction?: boolean;
  sentAt: string;
}

export type MessengerFilter = "all" | "human" | "draft";

export interface MessengerListResponse {
  results: (MessengerConversation & { hasDraft: boolean })[];
  totalCount: number;
  totalPage: number;
  needsHumanCount: number;
}

export interface MessengerConversationResponse {
  conversation: MessengerConversation;
  messages: MessengerMessage[];
  hasOlder: boolean;
  /** False once 24 hours have passed since the customer last wrote. */
  canReply: boolean;
  /** The switch for the whole Page. */
  aiEnabled: boolean;
  draft: SingleIncompleteOrderDetails | null;
}

export interface MessengerSettings {
  connected: boolean;
  pageId: string;
  pageName: string;
  appId: string;
  tokenEnding: string;
  hasAppSecret: boolean;
  verifyToken: string;
  aiEnabled: boolean;
  shopFacts: string;
  alertEmails: string[];
  /** The saved addresses, else the one in Shop settings. */
  alertsGoTo: string[];
  notice?: string;
}

export interface MessengerPerformance {
  messages: number;
  /** Customers they wrote to. */
  customers: number;
  /** How many times a waiting customer got their answer. */
  answers: number;
  /** Median; null when they answered nobody who was waiting. */
  answerSeconds: number | null;
  /** Percent of answers given within five minutes. */
  quickRate: number | null;
  orders: number;
  cancelled: number;
  amount: number;
  /** Percent of the customers they wrote to who ordered. */
  successRate: number | null;
}

export interface MessengerReport {
  /** Customers who wrote. */
  customers: number;
  total: MessengerPerformance;
  ai: MessengerPerformance;
  team: MessengerPerformance;
  /** "page" is anybody writing in Meta's own inbox, which does not say who. */
  people: (MessengerPerformance & { kind: "staff" | "page"; name: string })[];
  days: { date: string; ai: number; team: number; orders: number }[];
  /** `calls` counts repeats; the rest count each order's last call. */
  calls: {
    calls: number;
    orders: number;
    confirmed: number;
    cancelled: number;
    missed: number;
    askedForPerson: number;
    failed: number;
  };
}

export interface KnowledgePhoto {
  key: string;
  /** What the photo shows. The AI chooses by this. */
  note: string;
}

export interface KnowledgeSummary {
  product: { _id: string; id: string; name: string; mainImageUrl: string; isAvailable: boolean };
  /** The start of it. */
  text: string;
  photos: number;
  updatedAt: string;
}

export interface ProductKnowledge {
  product: {
    _id: string;
    id: string;
    name: string;
    slug: string;
    price: number;
    discountPrice: number;
    mainImageUrl: string;
    details?: string;
    productDescription?: string;
  };
  text: string;
  photos: KnowledgePhoto[];
}
