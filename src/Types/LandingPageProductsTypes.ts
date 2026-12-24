import { SingleProductDetailsType } from "./productTypes";

export interface LandingPageProductDetailsResponse {
  success: boolean;
  message: string;
  result: LandingPageProductDetails;
}

export interface LandingPageProductsListResponse {
  status: boolean;
  message: string;
  results: LandingPageProductDetails[];
  totalCount: number;
  totalPage: number;
}

export interface LandingStat {
  icon: string;
  value: string;
  label: string;
}

export interface LandingTextItem {
  icon?: string;
  title: string;
  description: string;
}

export interface LandingTestimonial {
  name: string;
  location: string;
  text: string;
  rating: number;
}

/** Design 8 copy — mirrors the backend's `content` sub-document. */
export interface LandingPageContent {
  accentColor: string;
  announcements: string[];
  heroBadge: string;
  heroDescription: string;
  ratingText: string;
  ctaLabel: string;
  stats: LandingStat[];
  problemsTitle: string;
  problemsSubtitle: string;
  problems: LandingTextItem[];
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefits: LandingTextItem[];
  ingredientsTitle: string;
  ingredientsSubtitle: string;
  ingredients: LandingTextItem[];
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  testimonialsTitle: string;
  testimonialsSubtitle: string;
  testimonials: LandingTestimonial[];
  showcaseImage: string;
  showcaseSubtitle: string;
  guaranteeTitle: string;
  guaranteeText: string;
  faqTitle: string;
  orderTitle: string;
  orderSubtitle: string;
  showVariants: boolean;
  addOnTitle: string;
}

/** A related product / variant as the landing page endpoint returns it. */
export interface LandingLinkedProduct {
  _id: string;
  id: string;
  name: string;
  variantLabel: string;
  slug: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  isAvailable: boolean;
}

export interface LandingPageProductDetails {
  _id: string;
  productDetails: SingleProductDetailsType;
  relatedProducts?: LandingLinkedProduct[];
  content?: Partial<LandingPageContent>;
  id: string;
  slug: string;
  title: string;
  video: string;
  punchLine: string;
  priceLine: string;
  imageUrl: string;
  whyBest: WhyBest;
  selectedTheme: number;
  whyBestTwo: WhyBest;
  sections: WhyBest[];
  whyBuy: WhyBuy;
  awareness: WhyBuy;
  usage: Usage;
  youtubeUrl: string;
  generalQuestions: GeneralQuestion[];
  reviewImages: string[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface WhyBest {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface WhyBuy {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface Usage {
  image: string;
  title: string;
  options: string[];
  _id: string;
}

export interface GeneralQuestion {
  question: string;
  answer: string;
  _id: string;
}
