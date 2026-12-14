export interface PriceComparisonApiResponse {
  status: boolean;
  message: string;
  results: PriceComparisonResult[];
  totalCount: number;
}

export interface PriceComparisonResult {
  requestedProductUrl: any;
  product_url: any;
  product_name: any;
  my_product: any;
  my_price: any;
  my_error: any;
  _id: string;
  Name: string;
  Price: number;
  Competitors: SingleCompetitor[];
  competitors: any[];
  checkedAt: string;
}

// --- BI backend (smart comparison) ---

export interface SmartComparisonResponse {
  _id: string;
  type: "smart_comparison";
  products_count: number;
  competitors: string[];
  matched: number;
  total_competitor_entries: number;
  data: SmartComparisonItem[];
}

export interface SmartComparisonItem {
  name: string;
  price: number;
  brand: string;
  competitors: CompetitorProduct[];
}

export interface CompetitorProduct {
  competitor: string;
  competitor_product: string;
  // Nullable in practice — some scraped entries have no readable price.
  competitor_price: number | null;
  regular_price: number | null;
  discount_price: number | null;
  has_discount: boolean;
  similarity: number;
  url: string;
}

// Normalized row the table, CSV and PDF all render from.
export interface ComparisonRowProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
}

export interface SingleCompetitor {
  Name: string;
  Price: number | null;
  RegularPrice: any;
  DiscountPrice?: number | null;
  HasDiscount: boolean;
  Url: string;
  Similarity: number;
  Competitor: string;
}
