import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FiX,
  FiSearch,
  FiPlus,
  FiCheck,
  FiPackage,
  FiSliders,
} from "react-icons/fi";
import CustomDropdown from "../ReusableComponents/CustomDropdown/CustomDropdown";
import Modal from "../ReusableComponents/Modal/Modal";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "../ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import toast from "react-hot-toast";

const PAGE_SIZE = 12;

interface FilterOption {
  label: string;
  value: string;
}

interface SelectProductsFieldProps {
  selectedProducts: AdminSingleProductType[];
  setSelectedProducts: React.Dispatch<
    React.SetStateAction<AdminSingleProductType[]>
  >;
  title: string;
  description: string;
  buttonLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  modalTitle: string;
  modalDescription: string;
  maxItems?: number;
  // Supplied by the parent, which already loads these lists.
  brandOptions: FilterOption[];
  categoryOptions: FilterOption[];
  // Slugs of the product being edited — the filters start here.
  defaultBrandSlug?: string;
  defaultCategorySlug?: string;
  // _id of the product being edited, so it can't be linked to itself.
  currentProductId?: string;
}

const productImage = (product: AdminSingleProductType) =>
  `${AWS_IMAGE_URL}/${product.mainImageUrl}`;

const SelectProductsField = ({
  selectedProducts,
  setSelectedProducts,
  title,
  description,
  buttonLabel,
  emptyTitle,
  emptyDescription,
  modalTitle,
  modalDescription,
  maxItems,
  brandOptions,
  categoryOptions,
  defaultBrandSlug,
  defaultCategorySlug,
  currentProductId,
}: SelectProductsFieldProps) => {
  const [isSelectProductsModalOpen, setIsSelectProductsModalOpen] =
    useState(false);

  const [productName, setProductName] = useState<string>("");
  const [productId, setProductId] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  // Brand and category filter by slug, matching the products list page.
  // Undefined means "untouched", so the filter follows the product's own brand
  // and category — which arrive asynchronously when editing an existing product.
  // An explicit "" is the user choosing "All".
  const [brandSlugOverride, setBrandSlugOverride] = useState<string>();
  const [categorySlugOverride, setCategorySlugOverride] = useState<string>();

  const brandSlug = brandSlugOverride ?? defaultBrandSlug ?? "";
  const categorySlug = categorySlugOverride ?? defaultCategorySlug ?? "";

  // Any filter change invalidates the current page — page 4 of the old result
  // set is rarely page 4 of the new one, and can be past the end entirely.
  const applyFilter = (apply: () => void) => {
    apply();
    setPage(1);
  };

  const { api, getKey } = getAdminProductListApi({
    id: productId,
    name: productName,
    productCategory: categorySlug,
    productType: "",
    showInHome: "",
    brand: brandSlug,
    isTopSelling: "",
    isFeatured: "",
    isCombo: "",
    isOnSale: "",
    isAvailable: "",
    size: PAGE_SIZE,
    page,
    stock: "",
  });
  const {
    data: products,
    isLoading,
    isFetching,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  const selectedCount = selectedProducts?.length ?? 0;
  const isLimitReached = maxItems ? selectedCount >= maxItems : false;
  const hasFilters = Boolean(
    productId || productName || brandSlug || categorySlug,
  );

  const isSelected = (product: AdminSingleProductType) =>
    selectedProducts?.some((p) => p._id === product._id) ?? false;

  // A product can never be its own related item or variant.
  const isCurrentProduct = (product: AdminSingleProductType) =>
    Boolean(currentProductId) && product._id === currentProductId;

  const toggleProduct = (product: AdminSingleProductType) => {
    if (isCurrentProduct(product)) {
      toast.error(`A product can't be added to its own ${title.toLowerCase()}`);
      return;
    }

    setSelectedProducts((prevSelected) => {
      const current = prevSelected ?? [];
      if (current.some((p) => p._id === product._id)) {
        toast.success(`Product removed from ${title.toLowerCase()}`);
        return current.filter((p) => p._id !== product._id);
      }
      if (maxItems && current.length >= maxItems) {
        toast.error(`You can select maximum ${maxItems} products`);
        return current;
      }
      toast.success(`Product added to ${title.toLowerCase()}`);
      return [...current, product];
    });
  };

  const removeProduct = (id: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p._id !== id));
    toast.success("Product removed");
  };

  const clearFilters = () => {
    setProductId("");
    setProductName("");
    setBrandSlugOverride("");
    setCategorySlugOverride("");
    setPage(1);
  };

  return (
    <div className="w-full z-[999]">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {selectedCount > 0 && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {selectedCount}
                {maxItems ? ` / ${maxItems}` : ""}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
        <button
          onClick={() => setIsSelectProductsModalOpen(true)}
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <FiPlus className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>

      {/* Selected products */}
      {selectedCount > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {selectedProducts?.map((product) => (
            <div
              key={product._id}
              className="group relative flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <img
                src={productImage(product)}
                alt={product.name}
                className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://via.placeholder.com/56?text=No+Image";
                }}
              />
              <div className="min-w-0 flex-1">
                <h4
                  className="line-clamp-2 text-sm font-medium text-gray-900"
                  title={product.name}
                >
                  {product.name}
                </h4>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm font-semibold text-blue-600">
                    ৳{product.discountPrice || product.price || "N/A"}
                  </span>
                  {product.size && (
                    <span className="truncate text-xs text-gray-400">
                      {product.size}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => removeProduct(product._id)}
                type="button"
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-gray-400 opacity-0 shadow-sm transition-all hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                title="Remove product"
              >
                <FiX className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/70 p-10 text-center">
          <FiPackage className="mx-auto h-10 w-10 text-gray-300" />
          <h3 className="mt-3 text-sm font-medium text-gray-900">
            {emptyTitle}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
            {emptyDescription}
          </p>
          <button
            onClick={() => setIsSelectProductsModalOpen(true)}
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <FiPlus className="h-4 w-4" />
            {buttonLabel}
          </button>
        </div>
      )}

      {/* Selection modal */}
      <Modal
        setShowModal={setIsSelectProductsModalOpen}
        showModal={isSelectProductsModalOpen}
      >
        <div className="flex h-[85vh] w-[92vw] max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {modalTitle}
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">{modalDescription}</p>
            </div>
            <button
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              onClick={() => setIsSelectProductsModalOpen(false)}
              type="button"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>

          {/* Filters */}
          <div className="shrink-0 border-b border-gray-200 bg-gray-50 px-6 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <FiSliders className="h-4 w-4 shrink-0 text-gray-400" />
              <div className="min-w-[150px] flex-1">
                <ReusableFilterInput
                  previousValue={productId}
                  handleClick={(value: string) =>
                    applyFilter(() => setProductId(value))
                  }
                  placeholder="Product ID..."
                />
              </div>
              <div className="min-w-[150px] flex-1">
                <ReusableFilterInput
                  previousValue={productName}
                  handleClick={(value: string) =>
                    applyFilter(() => setProductName(value))
                  }
                  placeholder="Product name..."
                />
              </div>
              <CustomDropdown
                options={brandOptions}
                selectedValue={brandSlug}
                onSelect={(value: string) =>
                  applyFilter(() => setBrandSlugOverride(value))
                }
                width="200px"
                placeholder="select brand"
              />
              <CustomDropdown
                options={categoryOptions}
                selectedValue={categorySlug}
                onSelect={(value: string) =>
                  applyFilter(() => setCategorySlugOverride(value))
                }
                width="200px"
                placeholder="select category"
              />
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  type="button"
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <FiPackage className="h-3.5 w-3.5" />
                {selectedCount} selected
                {maxItems ? ` (max ${maxItems})` : ""}
              </span>
              {typeof products?.totalCount === "number" && (
                <span>{products.totalCount} products found</span>
              )}
              {isLimitReached && (
                <span className="font-medium text-amber-600">
                  Limit reached — remove one to add another
                </span>
              )}
              {isFetching && !isLoading && (
                <span className="text-gray-400">Updating…</span>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <SpinnerLoader />
              </div>
            ) : products?.results?.length ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {products.results.map((product: AdminSingleProductType) => {
                  const selected = isSelected(product);
                  const isSelf = isCurrentProduct(product);
                  const blockedByLimit = !selected && !isSelf && isLimitReached;
                  const disabled = isSelf || blockedByLimit;

                  return (
                    <div
                      key={product._id}
                      className={`relative flex flex-col rounded-xl border p-3 transition-all ${
                        isSelf
                          ? "border-gray-200 bg-gray-50 opacity-60"
                          : selected
                            ? "border-blue-500 bg-blue-50/60 shadow-sm"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-2 top-2 rounded-full bg-blue-600 p-1 text-white">
                          <FiCheck className="h-3 w-3" />
                        </span>
                      )}

                      <div className="flex gap-3">
                        <img
                          src={productImage(product)}
                          alt={product.name}
                          className="h-16 w-16 shrink-0 rounded-lg border border-gray-100 object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://via.placeholder.com/64?text=No+Image";
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <h4
                            className="line-clamp-2 pr-5 text-sm font-medium text-gray-900"
                            title={product.name}
                          >
                            {product.name}
                          </h4>
                          <p className="mt-1 text-sm font-semibold text-blue-600">
                            ৳{product.discountPrice || product.price || "N/A"}
                          </p>
                          {product.size && (
                            <p className="truncate text-xs text-gray-400">
                              {product.size}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => toggleProduct(product)}
                        type="button"
                        disabled={disabled}
                        title={
                          isSelf
                            ? "This is the product you are editing"
                            : blockedByLimit
                              ? `Maximum ${maxItems} products`
                              : undefined
                        }
                        className={`mt-3 w-full rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                          disabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400"
                            : selected
                              ? "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500"
                              : "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500"
                        }`}
                      >
                        {isSelf ? (
                          "Current product"
                        ) : selected ? (
                          <span className="flex items-center justify-center gap-1">
                            <FiX className="h-3 w-3" />
                            Remove
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-1">
                            <FiPlus className="h-3 w-3" />
                            Add
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <FiSearch className="h-10 w-10 text-gray-300" />
                <h3 className="mt-3 text-sm font-medium text-gray-900">
                  No products found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try adjusting your search or filters.
                </p>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    type="button"
                    className="mt-3 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-6 py-3">
            <div className="order-2 flex-1 md:order-1">
              {(products?.totalPage ?? 0) > 1 && (
                <CustomPagination
                  currentPage={page}
                  totalPages={products?.totalPage ?? 1}
                  handlePageChange={(value: number) => setPage(value)}
                />
              )}
            </div>
            <button
              onClick={() => setIsSelectProductsModalOpen(false)}
              type="button"
              className="order-1 ml-auto rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 md:order-2"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SelectProductsField;
