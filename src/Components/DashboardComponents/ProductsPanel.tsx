import { Panel, Segmented } from "@/Components/ui";
import { ChartSkeleton } from "@/Components/ui/charts";
import { getStoreInsightsApi } from "@/services/dashboardServices";
import { SavedProduct, SoldProduct } from "@/Types/dashboardInsightTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  formatNumber,
  formatTaka,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ProductRows, { ProductRow } from "./ProductRows";

type View = "sold" | "carts" | "wishlists";

const ABOUT: Record<View, { description: string; empty: string }> = {
  sold: {
    description: "Most units in this period, without cancelled orders",
    empty: "Nothing sold in this period.",
  },
  carts: {
    description: "In the most customers' carts right now",
    empty: "No customer has a product in the cart.",
  },
  wishlists: {
    description: "On the most customers' wishlists right now",
    empty: "No product is on a wishlist yet.",
  },
};

const savedRows = (products: SavedProduct[] = []): ProductRow[] =>
  products.map((product) => ({
    ...product,
    figure: `${formatNumber(product.customers)} ${
      product.customers === 1 ? "customer" : "customers"
    }`,
    note:
      product.stock > 0 ? `${formatNumber(product.stock)} in stock` : "No stock",
  }));

/** What sells, and what customers are still thinking about. */
const ProductsPanel = ({
  sold,
  isLoading,
}: {
  sold?: SoldProduct[];
  isLoading: boolean;
}) => {
  const [view, setView] = useState<View>("sold");
  const { api, getKey } = getStoreInsightsApi();
  const store = useQuery(getKey(), api, { refetchOnWindowFocus: false });

  const rows: Record<View, ProductRow[]> = {
    sold: (sold ?? []).map((product) => ({
      ...product,
      figure: `${formatNumber(product.units)} ${product.units === 1 ? "unit" : "units"}`,
      note: formatTaka(product.amount),
    })),
    carts: savedRows(store.data?.result?.inCarts),
    wishlists: savedRows(store.data?.result?.inWishlists),
  };
  const isWaiting = view === "sold" ? isLoading : store.isLoading;

  return (
    <Panel
      title="Products"
      description={ABOUT[view].description}
      actions={
        <Segmented
          label="Product list"
          value={view}
          onChange={setView}
          options={[
            { value: "sold", label: "Sold" },
            { value: "carts", label: "In carts" },
            { value: "wishlists", label: "Wishlists" },
          ]}
        />
      }
      flush
      fill
    >
      {isWaiting ? (
        <div className="p-5">
          <ChartSkeleton height={280} />
        </div>
      ) : (
        <ProductRows
          rows={rows[view]}
          empty={
            view !== "sold" && store.isError
              ? "This list could not be loaded."
              : ABOUT[view].empty
          }
        />
      )}
    </Panel>
  );
};

export default ProductsPanel;
