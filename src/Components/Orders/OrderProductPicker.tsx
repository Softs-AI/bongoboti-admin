import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ErrorState, SearchField, Segmented, TableSkeleton } from "../ui";
import ProductListToSelectForOrder from "./ProductListToSelectForOrder";

/** Search the catalogue by name or SKU and add products to an order. */
const OrderProductPicker = ({
  selected,
  onSelect,
}: {
  /** Products on the order; their rows show as added. */
  selected: { _id: string; id: string }[];
  onSelect: (product: AdminSingleProductType) => void;
}) => {
  const [searchBy, setSearchBy] = useState<"name" | "sku">("name");
  const [search, setSearch] = useState("");

  const { api, getKey } = getAdminProductListApi({
    id: searchBy === "sku" ? search : "",
    name: searchBy === "name" ? search : "",
    productCategory: "",
    productType: "",
    showInHome: "",
    brand: "",
    isTopSelling: "",
    isFeatured: "",
    isCombo: "",
    isOnSale: "",
    isAvailable: "",
    size: 20,
    page: 0,
    stock: "",
  });
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery(getKey(), api, { refetchOnWindowFocus: false });

  const selectedIds = (products?.results ?? [])
    .filter((product: AdminSingleProductType) =>
      selected.some(
        (item) => item._id === product._id || item.id === product.id,
      ),
    )
    .map((product: AdminSingleProductType) => product._id);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented
          label="Search products by"
          value={searchBy}
          onChange={(value) => {
            setSearchBy(value);
            setSearch("");
          }}
          options={[
            { value: "name", label: "Name" },
            { value: "sku", label: "SKU" },
          ]}
        />
        <SearchField
          value={search}
          onSubmit={setSearch}
          aria-label={searchBy === "name" ? "Product name" : "Product SKU"}
          placeholder={
            searchBy === "name" ? "Product name" : "SKU or barcode"
          }
          className="min-w-44 flex-1"
        />
      </div>
      <div className="overflow-hidden rounded-md border border-line">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <ErrorState
            message="Products could not be loaded."
            onRetry={() => refetch()}
          />
        ) : (
          <ProductListToSelectForOrder
            products={products?.results}
            handleSelectProduct={onSelect}
            selectedIds={selectedIds}
          />
        )}
      </div>
    </div>
  );
};

export default OrderProductPicker;
