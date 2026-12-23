import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiSearch, FiX } from "react-icons/fi";
import {
  Button,
  Combobox,
  Dialog,
  EmptyState,
  ErrorState,
  FilterBar,
  formatTaka,
  IconButton,
  Pagination,
  SearchField,
  SelectOption,
  TableSkeleton,
  Thumb,
} from "../ui";

const PAGE_SIZE = 12;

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
  brandOptions: SelectOption[];
  categoryOptions: SelectOption[];
  // Slugs of the product being edited — the filters start here.
  defaultBrandSlug?: string;
  defaultCategorySlug?: string;
  // _id of the product being edited, so it can't be linked to itself.
  currentProductId?: string;
}

const productMeta = (product: AdminSingleProductType) =>
  `${formatTaka(product.discountPrice || product.price, 2)}${
    product.size ? `, ${product.size}` : ""
  }`;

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
  const [isOpen, setIsOpen] = useState(false);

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
    isError,
    refetch,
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

    if (isSelected(product)) {
      setSelectedProducts((previous) =>
        previous.filter((single) => single._id !== product._id),
      );
      toast.success(`Product removed from ${title.toLowerCase()}`);
      return;
    }
    if (isLimitReached) {
      toast.error(`You can select at most ${maxItems} products`);
      return;
    }
    setSelectedProducts((previous) => [...(previous ?? []), product]);
    toast.success(`Product added to ${title.toLowerCase()}`);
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
    <div>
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
          onClick={() => setIsOpen(true)}
        >
          {buttonLabel}
        </Button>
      </div>

      {selectedCount > 0 ? (
        <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-x-6 sm:grid-cols-2">
          {selectedProducts.map((product) => (
            <li
              key={product._id}
              className="m-0 flex items-center gap-3 border-b border-line py-2"
            >
              <Thumb src={product.mainImageUrl} className="size-10" />
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm text-gray-900"
                  title={product.name}
                >
                  {product.name}
                </p>
                <p className="text-xs text-gray-500 tabular-nums">
                  {productMeta(product)}
                </p>
              </div>
              <IconButton
                label={`Remove ${product.name}`}
                onClick={() => removeProduct(product._id)}
              >
                <FiX aria-hidden className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-gray-500">
          {emptyTitle}. {emptyDescription}
        </p>
      )}

      <Dialog
        open={isOpen}
        flush
        onClose={() => setIsOpen(false)}
        size="lg"
        title={modalTitle}
        description={modalDescription}
        footer={
          <>
            <p role="status" className="mr-auto text-xs text-gray-500">
              <span className="font-medium text-gray-900 tabular-nums">
                {selectedCount} selected{maxItems ? ` (max ${maxItems})` : ""}
              </span>
              {isLimitReached ? (
                <span className="ml-2 text-amber-700">
                  Remove one to add another
                </span>
              ) : null}
            </p>
            <Button variant="primary" onClick={() => setIsOpen(false)}>
              Done
            </Button>
          </>
        }
      >
        <div className="sticky top-0 z-10 border-b border-line bg-surface px-5 pt-4 pb-1">
          <FilterBar
            search={{
              placeholder: "Product name",
              value: productName,
              onSubmit: (value) => applyFilter(() => setProductName(value)),
              className: "w-full sm:w-44",
            }}
            onClear={hasFilters ? clearFilters : undefined}
          >
            <SearchField
              placeholder="Product ID"
              value={productId}
              onSubmit={(value) => applyFilter(() => setProductId(value))}
              className="max-sm:w-full sm:w-32"
            />
            <Combobox
              filter
              clearable
              size="sm"
              aria-label="Brand"
              placeholder="All brands"
              value={brandSlug}
              valueLabel={brandSlug}
              options={brandOptions}
              onChange={(value) =>
                applyFilter(() => setBrandSlugOverride(value))
              }
              className="max-sm:w-[calc(50%-0.25rem)] sm:w-36"
            />
            <Combobox
              filter
              clearable
              size="sm"
              aria-label="Category"
              placeholder="All categories"
              value={categorySlug}
              valueLabel={categorySlug}
              options={categoryOptions}
              onChange={(value) =>
                applyFilter(() => setCategorySlugOverride(value))
              }
              className="max-sm:w-[calc(50%-0.25rem)] sm:w-40"
            />
          </FilterBar>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Products could not be loaded."
            onRetry={() => refetch()}
          />
        ) : products?.results?.length ? (
          <>
            <ul
              aria-busy={isFetching}
              className={`m-0 list-none divide-y divide-line px-5 transition-opacity ${
                isFetching ? "opacity-60" : ""
              }`}
            >
              {products.results.map((product: AdminSingleProductType) => {
                const selected = isSelected(product);
                const isSelf = isCurrentProduct(product);
                const isBlocked = !selected && !isSelf && isLimitReached;
                return (
                  <li
                    key={product._id}
                    className="m-0 flex items-center gap-3 py-2.5"
                  >
                    <Thumb src={product.mainImageUrl} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium break-words text-gray-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {productMeta(product)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={selected ? "danger-soft" : "secondary"}
                      aria-label={
                        isSelf
                          ? undefined
                          : `${selected ? "Remove" : "Add"} ${product.name}`
                      }
                      onClick={() => toggleProduct(product)}
                      disabled={isSelf || isBlocked}
                      title={
                        isSelf
                          ? "This is the product you are editing"
                          : isBlocked
                            ? `At most ${maxItems} products`
                            : undefined
                      }
                    >
                      {isSelf ? "Current product" : selected ? "Remove" : "Add"}
                    </Button>
                  </li>
                );
              })}
            </ul>
            <Pagination
              className="border-t border-line px-5 py-2"
              page={page}
              pageSize={PAGE_SIZE}
              total={products.totalCount}
              totalPages={products.totalPage ?? 1}
              onPageChange={setPage}
            />
          </>
        ) : (
          <EmptyState
            icon={<FiSearch />}
            title="No products found"
            message="Try fewer or different filters."
          />
        )}
      </Dialog>
    </div>
  );
};

export default SelectProductsField;
