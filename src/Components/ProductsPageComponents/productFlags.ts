export type ProductFlag =
  | "isNewArrival"
  | "isBestSeller"
  | "isFeatured"
  | "isTopSelling"
  | "isCombo"
  | "isAvailable"
  | "isPreOrder";

/** Switches of a product, in the order the forms show them. */
export const PRODUCT_FLAGS: {
  name: ProductFlag;
  label: string;
  description: string;
}[] = [
  {
    name: "isNewArrival",
    label: "New arrival",
    description: "Tag the product as newly arrived",
  },
  {
    name: "isBestSeller",
    label: "Best seller",
    description: "Show the best seller badge",
  },
  {
    name: "isFeatured",
    label: "Featured",
    description: "Highlight in featured collections",
  },
  {
    name: "isTopSelling",
    label: "Top selling",
    description: "List under top selling products",
  },
  {
    name: "isCombo",
    label: "Combo package",
    description: "Product is sold as a combo",
  },
  {
    name: "isAvailable",
    label: "Taking orders",
    description: "Customers can order this product",
  },
  {
    name: "isPreOrder",
    label: "Pre-order",
    description: "Customers pre-order it; turns taking orders off",
  },
];
