import { showBlankImage } from "@/utils/imageFallback";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiPlus, FiSearch, FiX } from "react-icons/fi";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import {
  SearchField,
  SelectField,
} from "../ReusableComponents/FilterControls/FilterControls";
import Modal from "../ReusableComponents/Modal/Modal";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import { Button, EmptyState, IconButton, TableSkeleton } from "../ui";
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
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-gray-900">
            {title}
            {selectedCount > 0 ? (
              <span className="ml-2 font-normal text-gray-500 tabular-nums">
                {selectedCount}
                {maxItems ? ` of ${maxItems}` : ""}
              </span>
            ) : null}
          </h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
        <Button
          size="sm"
          icon={<FiPlus aria-hidden />}
          onClick={() => setIsSelectProductsModalOpen(true)}
        >
          {buttonLabel}
        </Button>
      </div>

      {/* Selected products */}
      {selectedCount > 0 ? (
        <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-x-6 sm:grid-cols-2">
          {selectedProducts?.map((product) => (
            <li
              key={product._id}
              className="mb-0 flex items-center gap-3 border-b border-line py-2"
            >
              <img
                src={productImage(product)}
                alt=""
                onError={showBlankImage}
                className="size-10 shrink-0 rounded-md border border-line bg-gray-50 object-cover"
              />
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm text-gray-900"
                  title={product.name}
                >
                  {product.name}
                </p>
                <p className="text-xs text-gray-500 tabular-nums">
                  ৳{product.discountPrice || product.price || "N/A"}
                  {product.size ? `, ${product.size}` : ""}
                </p>
              </div>
              <IconButton
                label={`Remove ${product.name}`}
                onClick={() => removeProduct(product._id)}
              >
                <FiX className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-gray-500">
          {emptyTitle}. {emptyDescription}
        </p>
      )}

      {/* Selection modal */}
      <Modal
        setShowModal={setIsSelectProductsModalOpen}
        showModal={isSelectProductsModalOpen}
      >
        <AdminFormModal
          title={modalTitle}
          subtitle={modalDescription}
          maxWidth="max-w-3xl"
          onClose={() => setIsSelectProductsModalOpen(false)}
          footer={
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div>
                {(products?.totalPage ?? 0) > 1 ? (
                  <CustomPagination
                    currentPage={page}
                    totalPages={products?.totalPage ?? 1}
                    handlePageChange={(value: number) => setPage(value)}
                  />
                ) : null}
              </div>
              <Button
                variant="primary"
                onClick={() => setIsSelectProductsModalOpen(false)}
              >
                Done
              </Button>
            </div>
          }
        >
          {/* Filters */}
          <div className="sticky -top-5 z-10 -mx-5 -mt-5 border-b border-line bg-white px-5 py-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              <SearchField
                placeholder="Product name"
                value={productName}
                onSubmit={(value) => applyFilter(() => setProductName(value))}
              />
              <SearchField
                placeholder="Product ID"
                value={productId}
                onSubmit={(value) => applyFilter(() => setProductId(value))}
              />
              <SelectField
                allLabel="All brands"
                options={brandOptions}
                value={brandSlug}
                onChange={(value) =>
                  applyFilter(() => setBrandSlugOverride(value))
                }
              />
              <SelectField
                allLabel="All categories"
                options={categoryOptions}
                value={categorySlug}
                onChange={(value) =>
                  applyFilter(() => setCategorySlugOverride(value))
                }
              />
            </div>

            <div className="mt-2 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              <span className="font-medium text-gray-900">
                {selectedCount} selected
                {maxItems ? ` (max ${maxItems})` : ""}
              </span>
              {typeof products?.totalCount === "number" && (
                <span>{products.totalCount} products found</span>
              )}
              {isLimitReached && (
                <span className="text-amber-700">
                  Limit reached, remove one to add another
                </span>
              )}
              {isFetching && !isLoading && <span>Updating...</span>}
              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>

          {/* Results */}
          {isLoading ? (
            <TableSkeleton />
          ) : products?.results?.length ? (
            <ul className="m-0 -my-5 list-none divide-y divide-line">
              {products.results.map((product: AdminSingleProductType) => {
                const selected = isSelected(product);
                const isSelf = isCurrentProduct(product);
                const blockedByLimit = !selected && !isSelf && isLimitReached;
                const disabled = isSelf || blockedByLimit;

                return (
                  <li
                    key={product._id}
                    className={`mb-0 flex items-center gap-3 py-2.5 ${
                      isSelf ? "opacity-60" : ""
                    }`}
                  >
                    <img
                      src={productImage(product)}
                      alt=""
                      onError={showBlankImage}
                      className="size-12 shrink-0 rounded-md border border-line bg-gray-50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-gray-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        ৳{product.discountPrice || product.price || "N/A"}
                        {product.size ? `, ${product.size}` : ""}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={selected ? "danger-soft" : "secondary"}
                      onClick={() => toggleProduct(product)}
                      disabled={disabled}
                      title={
                        isSelf
                          ? "This is the product you are editing"
                          : blockedByLimit
                            ? `Maximum ${maxItems} products`
                            : undefined
                      }
                    >
                      {isSelf ? "Current product" : selected ? "Remove" : "Add"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon={<FiSearch />}
              title="No products found"
              message="Try fewer or different filters."
            />
          )}
        </AdminFormModal>
      </Modal>
    </div>
  );
};

export default SelectProductsField;
