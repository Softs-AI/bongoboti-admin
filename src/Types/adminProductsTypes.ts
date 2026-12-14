export interface AdminProductList {
  status: boolean;
  message: string;
  results: AdminSingleProductType[];
  totalCount: number;
  totalPage: number;
}

export interface AdminSingleProductType {
  _id: string;
  id: string;
  slug: string;
  name: string;
  size: string;
  buyingPrice: number;
  price: number;
  mainImageUrl: string;
  images: string[];
  deal: string;
  brand: string;
  productCategory: string;
  categorySlug: string;
  ingredients: string;
  occasion: string;
  fabric: string;
  isFeatured: boolean;
  isTopSelling: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isCombo: boolean;
  isOnSale: boolean;
  details: string;
  productDescription: string;
  isAvailable: boolean;
  isPreOrder?: boolean;
  rating: number;
  showInHome: boolean;
  reviews: AdminReview[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
  discountPrice: number;
  availableQuantity: number;
  isAvailableInLandingPage: boolean;
  totalSold: number;
  brandWiseSerial: number;
  categoryWiseSerial: number;
  productWiseSerial: number;
  /** Matching product id in the POS system, sent with pushed orders. */
  posProductId?: string;
}

export interface AdminReview {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerEmail: string;
  reviewMessage: string;
  rating: number;
  _id: string;
}
