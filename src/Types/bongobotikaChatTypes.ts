/** A signed-in customer attached to a conversation. */
export interface BongobotikaChatUser {
  _id: string;
  name?: string;
  mobileNumber?: string;
  email?: string;
}

/** One conversation (a browser tab's chat), as listed. */
export interface BongobotikaChatSessionRow {
  _id: string;
  sessionId: string;
  visitorId?: string;
  user: BongobotikaChatUser | null;
  turnCount: number;
  productsShownCount: number;
  errorCount: number;
  firstMessage: string;
  lastMessage: string;
  /** "bn", "en", "mixed" or "" when unknown. */
  language: string;
  landingPage?: string;
  lastPage?: string;
  device?: string;
  startedAt: string;
  lastMessageAt: string;
}

export interface BongobotikaChatListResponse {
  success: boolean;
  message: string;
  results: BongobotikaChatSessionRow[];
  totalCount: number;
  totalPage: number;
}

export interface BongobotikaChatLabelCount {
  label: string;
  count: number;
}

export interface BongobotikaChatTopProduct {
  slug: string;
  name: string;
  brand?: string;
  code?: string;
  count: number;
}

export interface BongobotikaChatSummaryResponse {
  success: boolean;
  message: string;
  result: {
    totals: {
      totalSessions: number;
      totalTurns: number;
      averageTurns: number;
      registeredSessions: number;
      sessionsWithProducts: number;
      sessionsWithErrors: number;
      uniqueVisitors: number;
      averageLatencyMs: number;
    };
    languages: BongobotikaChatLabelCount[];
    statuses: BongobotikaChatLabelCount[];
    /** The keywords the assistant searched the catalogue for. */
    topSearches: BongobotikaChatLabelCount[];
    topProducts: BongobotikaChatTopProduct[];
    dailyTrend: { date: string; turns: number; sessions: number }[];
  };
}

export interface BongobotikaChatProduct {
  productId?: string;
  code?: string;
  slug?: string;
  name?: string;
  brand?: string;
  productCategory?: string;
  price?: number;
  discountPrice?: number;
  isAvailable?: boolean;
}

export interface BongobotikaChatToolCall {
  name: string;
  query?: string;
  slug?: string;
  isError?: boolean;
}

/** One exchange: the customer's message and the assistant's reply. */
export interface BongobotikaChatTurn {
  _id: string;
  sessionId: string;
  turnIndex: number;
  userMessage: string;
  assistantMessage: string;
  products: BongobotikaChatProduct[];
  toolCalls: BongobotikaChatToolCall[];
  status: "completed" | "refused" | "error" | "aborted";
  errorMessage?: string;
  model?: string;
  latencyMs?: number;
  pageUrl?: string;
  createdAt: string;
}

export interface BongobotikaChatDetailsResponse {
  success: boolean;
  message: string;
  result: {
    session: BongobotikaChatSessionRow & { userAgent?: string };
    turns: BongobotikaChatTurn[];
  };
}
