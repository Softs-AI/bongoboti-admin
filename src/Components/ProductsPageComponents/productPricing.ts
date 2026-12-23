/** Figures derived from a product's three prices. */
export const getPriceFigures = ({
  price,
  discountPrice,
  buyingPrice,
}: {
  price: number;
  discountPrice: number;
  buyingPrice: number;
}) => {
  // A discount price of 0 means the product sells at its regular price.
  const sellingPrice = discountPrice > 0 ? discountPrice : price;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const profit = sellingPrice - buyingPrice;
  return {
    sellingPrice,
    hasDiscount,
    discountPercent: hasDiscount ? ((price - discountPrice) / price) * 100 : 0,
    profit,
    /** Profit as a share of the selling price; null without a cost. */
    margin:
      sellingPrice > 0 && buyingPrice > 0
        ? (profit / sellingPrice) * 100
        : null,
    isLoss: buyingPrice > 0 && sellingPrice < buyingPrice,
  };
};

export const marginClass = (margin: number | null) =>
  margin === null
    ? "text-gray-500"
    : margin >= 20
      ? "text-emerald-700"
      : margin > 0
        ? "text-amber-700"
        : "text-red-700";

