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
