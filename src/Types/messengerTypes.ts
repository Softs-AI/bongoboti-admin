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
  /** An order update that Meta takes only from a person, as 24 hours have passed. */
  lateUpdate?: { text: string; at: string };
  /** Missing until the AI has read the chat for behaviour. */
  conduct?: CustomerConduct;
  /** The member of staff who looks after this customer. */
  assignedTo?: { id: string; name: string };
  /** Staff put it on top of the list. */
  urgent?: boolean;
  /** No automatic follow-ups for this customer. */
  noFollowUps?: boolean;
  /** Only staff see these. Not in the list. */
  notes?: MessengerNote[];
}

export interface MessengerNote {
  _id: string;
  text: string;
  by: string;
  byId: string;
  at: string;
}

export interface InboxPerson {
  id: string;
  name: string;
  role: string;
}

export type ConductKind = "rude" | "insult" | "sexual" | "hate" | "threat";

/** How a customer behaves; see the backend's messenger/conduct.ts. */
export interface CustomerConduct {
  /** 0 to 100. */
  rating: number;
  /** Messages of theirs that were read. */
  messages: number;
  kinds: { kind: ConductKind; count: number }[];
}

/** How the AI or a person treated customers, as judged by the AI. */
export interface AgentConduct {
  /** Customers whose chat was judged. */
  judged: number;
  well: number;
  partly: number;
  poorly: number;
  /** Why it did not go well with a customer. */
  notes: { conversationId: string; result: "partly" | "poorly"; why: string }[];
  /** Messages read, and how many of them were bad. */
  checked: number;
  bad: number;
  politeRate: number | null;
}

export interface FlaggedMessage {
  id: string;
  by: MessengerMessage["from"] | "staff";
  adminName: string;
  kind: ConductKind;
  at: string;
  conversationId: string;
  customer: Pick<MessengerConversation, "name" | "psid">;
  text: string;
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
/** Narrows the list further. */
export type MessengerOnly = "" | "unread" | "urgent" | "mine" | "unassigned" | "order_pending" | "order_progress" | "order_likely";

export interface MessengerListResponse {
  results: (MessengerConversation & {
    hasDraft: boolean;
    order?: {
      /** Orders made in this chat. */
      count: number;
      /** Of the newest one, or "". */
      lastStatus: string;
      /** Nothing ordered yet, but the AI reads in the chat that they are about to. */
      likely: boolean;
    };
  })[];
  totalCount: number;
  totalPage: number;
  needsHumanCount: number;
  restriction?: MessengerRestriction | null;
}

/** Cancelled, returned and refunded are "lost". */
export type OrderGroup = "pending" | "progress" | "delivered" | "lost";

export interface MessengerCustomerOrders {
  counts: Record<"total" | OrderGroup | "openAmount" | "deliveredAmount", number>;
  hasDraft: boolean;
  likely: boolean;
  userId: string;
  /** Newest first. */
  orders: {
    orderId: string;
    status: string;
    group: OrderGroup;
    total: number;
    createdAt: string;
    /** Made in this chat; else found by the mobile number. */
    here: boolean;
    courier: string;
    trackingUrl: string;
    items: { name: string; quantity: number; image: string }[];
  }[];
}

/** Meta does not let the Page send anything for now. */
export interface MessengerRestriction {
  since: string;
  nextTryAt: string;
  /** Meta's own words and code; missing for an older pause. */
  reason?: string;
  /** Customers the AI answers once it is over. */
  waiting: number;
}

export interface MessengerConversationResponse {
  conversation: MessengerConversation;
  messages: MessengerMessage[];
  hasOlder: boolean;
  /** False once 7 days have passed since the customer last wrote. */
  canReply: boolean;
  /** The switch for the whole Page. */
  aiEnabled: boolean;
  /** Meta does not let the Page send anything for now. */
  restricted?: boolean;
  draft: SingleIncompleteOrderDetails | null;
}

export interface TimelineItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity?: number;
}

/** One thing that happened with a Messenger customer; see the backend's messenger/timeline.ts. */
export interface TimelineEvent {
  id: string;
  at: string;
  kind: "started" | "shown" | "asked" | "priced" | "chose" | "changed" | "dropped" | "ordered" | "step" | "call" | "call_asked" | "needs_person";
  items?: TimelineItem[];
  /** Taken out by a change. */
  removed?: TimelineItem[];
  total?: number;
  text?: string;
  orderNumber?: string;
  confirmedBy?: "call" | "chat";
  /** "LOST": the call engine never reported a result. */
  call?: { status: string; reason: string; auto?: boolean; active: boolean; talkSeconds?: number };
  callAt?: string;
}

export interface TimelineProduct extends TimelineItem {
  outcome: "ordered" | "cancelled" | "in_draft" | "not_ordered" | "asked_only";
  orderNumber?: string;
  at: string;
}

export interface MessengerTimeline {
  /** Newest last. */
  events: TimelineEvent[];
  hasOlder: boolean;
  summary: {
    orders: { orderNumber: string; status: string; total: number }[];
    calls: number;
    answered: number;
    missed: number;
    products: TimelineProduct[];
  };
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
  /** Customers hear of every step of their order. */
  orderUpdates: boolean;
  /** Meta approved messages for sending them after 24 hours too. */
  lateUpdates: boolean;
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
  ai: MessengerPerformance & { conduct: AgentConduct | null };
  team: MessengerPerformance;
  /** "page" is anybody writing in Meta's own inbox, which does not say who. */
  people: (MessengerPerformance & { kind: "staff" | "page"; name: string; conduct: AgentConduct | null })[];
  behaviour: {
    /** Staff's and the AI's first, then newest first. */
    flagged: FlaggedMessage[];
    flaggedTotal: number;
    /** Customers who wrote in the period, by their rating. `list` starts with the lowest. */
    customers: {
      polite: number;
      mixed: number;
      difficult: number;
      unrated: number;
      list: (CustomerConduct & Pick<MessengerConversation, "name" | "psid"> & { id: string })[];
    };
  };
  /** Times that the AI called for a person. */
  cases: {
    opened: number;
    settled: number;
    /** Median, from the call until somebody settled it. */
    settleSeconds: number | null;
    /** Now, not in the period. */
    waiting: number;
    people: { name: string; settled: number; settleSeconds: number | null }[];
    /** Customers given to each person now. */
    workload: { name: string; customers: number; waiting: number }[];
  };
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
