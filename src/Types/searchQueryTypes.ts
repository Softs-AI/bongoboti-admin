/** One logged storefront search, as returned by GET /search-queries/list. */
export interface SearchQueryRow {
  _id: string;
  query: string;
  normalizedQuery: string;
  resultCount: number;
  hasResults: boolean;
  matchType: "exact" | "suggestion" | "none";
  sessionId?: string;
  userId?: {
    _id: string;
    name?: string;
    mobileNumber?: string;
  } | null;
  device?: "Mobile" | "Tablet" | "Desktop" | "Unknown";
  source?: string;
  ip?: string;
  createdAt: string;
}

export interface SearchQueriesListResponse {
  success: boolean;
  message: string;
  results: SearchQueryRow[];
  totalCount: number;
  totalPage: number;
}

export interface SearchQueryTotals {
  totalSearches: number;
  noResultSearches: number;
  uniqueTerms: number;
  uniqueSessions: number;
}

export interface TopSearchQuery {
  query: string;
  normalizedQuery: string;
  count: number;
  lastSearchedAt: string;
  noResultCount: number;
  avgResultCount: number;
}

export interface NoResultSearchQuery {
  query: string;
  normalizedQuery: string;
  count: number;
  lastSearchedAt: string;
}

export interface SearchQueryDailyPoint {
  date: string;
  count: number;
  noResultCount: number;
}

export interface SearchQuerySummaryResponse {
  success: boolean;
  message: string;
  result: {
    totals: SearchQueryTotals;
    topQueries: TopSearchQuery[];
    noResultQueries: NoResultSearchQuery[];
    dailyTrend: SearchQueryDailyPoint[];
  };
}
