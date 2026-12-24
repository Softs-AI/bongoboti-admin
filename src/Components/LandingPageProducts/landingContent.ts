import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { LandingPageContent } from "@/Types/LandingPageProductsTypes";
import axios from "axios";

export const NEW_DESIGN = 8;

/** Colours a page can start from; they are page content, not admin styling. */
export const ACCENT_COLORS = [
  "#1f5a35",
  "#700c25",
  "#9d174d",
  "#1e3a8a",
  "#0f766e",
  "#111827",
];

export interface PickedProduct {
  _id: string;
  id: string;
  name: string;
  slug: string;
  variantLabel?: string;
  price: number;
  discountPrice: number;
  mainImageUrl: string;
  isAvailable?: boolean;
  variantCount?: number;
}

/** A product as any of the endpoints returns it. */
export interface ProductSource {
  _id: string;
  id: string;
  name: string;
  slug: string;
  variantLabel?: string;
  price?: number | string;
  discountPrice?: number | string;
  mainImageUrl: string;
  isAvailable?: boolean;
  variants?: unknown;
}

export const EMPTY_CONTENT: LandingPageContent = {
  accentColor: "#1f5a35",
  announcements: [],
  heroBadge: "",
  heroDescription: "",
  ratingText: "",
  ctaLabel: "",
  stats: [],
  problemsTitle: "",
  problemsSubtitle: "",
  problems: [],
  benefitsTitle: "",
  benefitsSubtitle: "",
  benefits: [],
  ingredientsTitle: "",
  ingredientsSubtitle: "",
  ingredients: [],
  beforeAfterTitle: "",
  beforeAfterSubtitle: "",
  beforeImage: "",
  afterImage: "",
  beforeLabel: "",
  afterLabel: "",
  testimonialsTitle: "",
  testimonialsSubtitle: "",
  testimonials: [],
  showcaseImage: "",
  showcaseSubtitle: "",
  guaranteeTitle: "",
  guaranteeText: "",
  faqTitle: "",
  orderTitle: "",
  orderSubtitle: "",
  showVariants: true,
  addOnTitle: "",
};

export const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export const toPicked = (product: ProductSource): PickedProduct => ({
  _id: product._id,
  id: product.id,
  name: product.name,
  slug: product.slug,
  variantLabel: product.variantLabel,
  price: Number(product.price ?? 0),
  discountPrice: Number(product.discountPrice ?? 0),
  mainImageUrl: product.mainImageUrl,
  isAvailable: product.isAvailable,
  variantCount: Array.isArray(product.variants)
    ? product.variants.length
    : undefined,
});

export const imageSrc = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key}`;

/** Uploads to S3 the same way every admin form does (signed PUT). */
export const uploadImage = async (file: File): Promise<string> => {
  const res = await axios.post(`${BASE_URL_ADMIN}/aws/upload-one`, {
    filename: file.name,
    extension: file.name.split(".").pop() || "png",
    contentType: file.type,
  });
  await fetch(res.data.signed_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  return res.data?.key;
};
