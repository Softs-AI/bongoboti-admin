export interface ProductListType {
  status: boolean;
  message: string;
  results: SingleProductOfList[];
  count: number;
  totalNoOfPages: number;
  currentPage: string;
}

export interface SingleProductOfList {
  id: string;
  name: string;
  price: number;
  discountPrice: number;
  deal: string;
  image: string;
  rating: number;
  brand: string;
  size: string;
  isAvailable: boolean;
  isPreOrder?: boolean;
}

export interface SingleProductResponse {
  status: boolean;
  message: string;
  result: SingleProductDetailsType;
}
export interface SingleProductDetailsType {
  _id: string;
  id: string;
  sku: string;
  /** Matching product id in the POS system, sent with pushed orders. */
  posProductId?: string;
  slug: string;
  name: string;
  size: string;
  availableQuantity: number;
  price: number;
  buyingPrice: number;
  discountPrice: number;
  mainImageUrl: string;
  video: string;
  images: string[];
  brand: string;
  brandSlug: string;
  productCategory: string;
  categorySlug: string;
  subCategorySlug: string;
  ingredients: string;
  occasion: string[];
  fabric: string[];
  productType: string;
  origin: string;
  totalSold: number;
  isFeatured: boolean;
  isTopSelling: boolean;
  isCombo: boolean;
  isOnSale: boolean;
  details: string;
  productDescription: string;
  howToUse: string;
  banglaDescription: string;
  isAvailable: boolean;
  isPreOrder?: boolean;
  rating: number;
  showInHome: boolean;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  mainImageAlt: string;
  imageOneAlt: string;
  imageTwoAlt: string;
  imageThreeAlt: string;
  productWiseSerial: number;
  categoryWiseSerial: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  brandWiseSerial: number;
  linkedProduct: {
    slug: string;
    name: string;
    mainImageUrl: string;
    _id: string;
  };
  relatedProducts: any;
  variants: any;
  reviews?: {
    id: string;
    reviewerId: string;
    reviewerName: string;
    reviewerEmail: string;
    reviewMessage: string;
    reviewImage: string;
    rating: number;
  }[];
  faqs?: {
    _id: string;
    question: string;
    answer: string;
  }[];
}
