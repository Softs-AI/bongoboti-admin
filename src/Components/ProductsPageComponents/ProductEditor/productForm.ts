import { SingleProductDetailsType } from "@/Types/productTypes";
import * as Yup from "yup";

export interface ProductFaq {
  question: string;
  answer: string;
}

export const EDITOR_SECTIONS = [
  { id: "basics", label: "Basics" },
  { id: "media", label: "Media" },
  { id: "pricing", label: "Pricing" },
  { id: "classification", label: "Classification" },
  { id: "status", label: "Status and stock" },
  { id: "serials", label: "Sort order" },
  { id: "related", label: "Related products" },
  { id: "descriptions", label: "Descriptions" },
  { id: "faqs", label: "FAQs" },
  { id: "seo", label: "SEO" },
];

/** Flags are "true"/"false" strings here: that is what the API takes. */
export const initialProductValues = {
  name: "",
  sku: "",
  posProductId: "",
  slug: "",
  size: "Free size",
  price: "",
  buyingPrice: "",
  discountPrice: "",
  mainImageUrl: "",
  images: "",
  brand: "",
  brandSlug: "",
  categorySlug: "",
  subCategorySlug: "",
  ingredients: "",
  occasion: "",
  fabric: "",
  // A slug, like every option in the dropdown: a name matches no main-category
  // page and hides the products from it.
  productType: "saree",
  origin: "",
  totalSold: 0,
  isFeatured: "false",
  isTopSelling: "false",
  isCombo: "false",
  isOnSale: "false",
  isAvailable: "true",
  isNewArrival: "false",
  isBestSeller: "false",
  isPreOrder: "false",
  availableQuantity: 0,
  details: "",
  productDescription: "",
  howToUse: "",
  banglaDescription: "bangla",
  video: "",
  showInHome: "false",
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  mainImageAlt: "",
  imageOneAlt: "",
  imageTwoAlt: "",
  imageThreeAlt: "",
  productWiseSerial: 1,
  categoryWiseSerial: 1,
  brandWiseSerial: 1,
  faqs: [] as ProductFaq[],
};

export type ProductFormValues = typeof initialProductValues;

export const productValidation = Yup.object({
  name: Yup.string().required("Product name is required"),
  slug: Yup.string().required("Slug is required"),
  price: Yup.number().required("Price is required"),
  buyingPrice: Yup.number().required("Buying price is required"),
  discountPrice: Yup.number()
    .min(0, "Discount price cannot be negative")
    .required("Discount price is required"),
  mainImageUrl: Yup.string().required("Main image is required"),
  brandSlug: Yup.string().required("Brand is required"),
  categorySlug: Yup.string().required("Product category is required"),
  availableQuantity: Yup.number().required("Available quantity is required"),
  productType: Yup.string().required("Main category is required"),
  details: Yup.string().required("Product brief is required"),
  productDescription: Yup.string().required("Product description is required"),
  showInHome: Yup.string().required("Show in home is required"),
});

/** Required fields of each section; the same ones `productValidation` checks. */
export const REQUIRED_FIELDS: Record<string, (keyof ProductFormValues)[]> = {
  basics: ["name", "slug", "details"],
  media: ["mainImageUrl"],
  pricing: ["buyingPrice", "price", "discountPrice"],
  classification: ["brandSlug", "productType", "categorySlug"],
  status: ["availableQuantity"],
  descriptions: ["productDescription"],
};

export const missingFields = (values: ProductFormValues, sectionId: string) =>
  (REQUIRED_FIELDS[sectionId] ?? []).filter(
    (name) => String(values[name] ?? "") === "",
  );

const flag = (value?: boolean) => String(Boolean(value));

/** Saved product as form values; what the API doesn't return keeps its default. */
export const toFormValues = (
  product: SingleProductDetailsType,
): ProductFormValues => ({
  ...initialProductValues,
  name: product.name,
  slug: product.slug,
  brandSlug: product.brandSlug,
  size: product.size,
  price: product.price.toString(),
  buyingPrice: product.buyingPrice?.toString() ?? "",
  discountPrice: product.discountPrice.toString(),
  mainImageUrl: product.mainImageUrl,
  productType: product.productType,
  categorySlug: product.categorySlug,
  subCategorySlug: product.subCategorySlug,
  isFeatured: flag(product.isFeatured),
  isTopSelling: flag(product.isTopSelling),
  isCombo: flag(product.isCombo),
  isAvailable: flag(product.isAvailable),
  details: product.details,
  ingredients: product.ingredients,
  video: product.video,
  productDescription: product.productDescription,
  howToUse: product.howToUse,
  banglaDescription: product.banglaDescription,
  availableQuantity: product.availableQuantity,
  showInHome: flag(product.showInHome),
  totalSold: product.totalSold,
  origin: product.origin,
  metaTitle: product.metaTitle,
  metaDescription: product.metaDescription,
  keywords: product.keywords,
  mainImageAlt: product.mainImageAlt,
  imageOneAlt: product.imageOneAlt,
  imageTwoAlt: product.imageTwoAlt,
  imageThreeAlt: product.imageThreeAlt,
  productWiseSerial: product.productWiseSerial,
  brandWiseSerial: product.brandWiseSerial,
  categoryWiseSerial: product.categoryWiseSerial,
  isBestSeller: flag(product.isBestSeller),
  isNewArrival: flag(product.isNewArrival),
  isPreOrder: flag(product.isPreOrder),
  sku: product.sku,
  posProductId: product.posProductId ?? "",
  faqs: product.faqs ?? [],
});

export const slugify = (name: string) =>
  name
    .replace(/ /g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .toLowerCase()
    .replace("--", "-");
