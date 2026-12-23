import ProductListToSelectForOrder from "@/Components/Orders/ProductListToSelectForOrder";
import {
  Button,
  Combobox,
  Dialog,
  ErrorState,
  Pagination,
  Panel,
  SearchField,
  TableSkeleton,
} from "@/Components/ui";
import {
  getAdminBrandsListApi,
  getAdminCategoryListApi,
} from "@/services/adminBannerBrandAndXategoryServices";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiPlus } from "react-icons/fi";
import SortableProductList, { PickedProduct } from "./SortableProductList";

const EMPTY_FILTERS = { id: "", name: "", brand: "", productCategory: "" };

const CatalogueDialog = ({
  count,
  selectedIds,
  onSelect,
  onClose,
}: {
  /** e.g. "3 of 10 selected". */
  count: string;
  selectedIds: string[];
  onSelect: (product: AdminSingleProductType) => void;
  onClose: () => void;
}) => {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { api: brandsApi, getKey: brandsKey } = getAdminBrandsListApi();
  const { data: brands } = useQuery(brandsKey(), brandsApi, {
    refetchOnWindowFocus: false,
  });
  const { api: categoriesApi, getKey: categoriesKey } = getAdminCategoryListApi(
    { categoryType: "product" },
  );
  const { data: categories } = useQuery(categoriesKey(), categoriesApi, {
    refetchOnWindowFocus: false,
  });

  const { api, getKey } = getAdminProductListApi({
    ...filters,
    isAvailable: "true",
    stock: "",
    size,
    page,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const filter = (changes: Partial<typeof EMPTY_FILTERS>) => {
    setFilters((previous) => ({ ...previous, ...changes }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <Dialog
      open
      onClose={onClose}
      size="xl"
      flush
      title="Add products"
      description="Only products that are available are listed."
      footer={
        <>
          <span
            role="status"
            className="mr-auto text-ui text-gray-500 tabular-nums"
          >
            {count}
          </span>
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </>
      }
    >
      <div className="grid gap-2 border-b border-line px-5 py-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchField
          autoFocus
          className="w-full"
          placeholder="Product name"
          value={filters.name}
          onSubmit={(name) => filter({ name })}
        />
        <SearchField
          className="w-full"
          placeholder="Product SKU"
          value={filters.id}
          onSubmit={(id) => filter({ id })}
        />
        <Combobox
          filter
          clearable
          size="sm"
          aria-label="Brand"
          placeholder="All brands"
          value={filters.brand}
          options={(brands?.results ?? []).map(({ name, slug }) => ({
            label: name,
            value: slug,
          }))}
          onChange={(brand) => filter({ brand })}
        />
        <Combobox
          filter
          clearable
          size="sm"
          aria-label="Category"
          placeholder="All categories"
          value={filters.productCategory}
          options={(categories?.results ?? []).map(({ name, slug }) => ({
            label: name,
            value: slug,
          }))}
          onChange={(productCategory) => filter({ productCategory })}
        />
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          message="Products could not be loaded."
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <ProductListToSelectForOrder
              products={data?.results}
              handleSelectProduct={onSelect}
              selectedIds={selectedIds}
            />
          </div>
          {!data?.results?.length && hasFilters ? (
            <div className="flex justify-center pb-6">
              <Button size="sm" onClick={() => filter(EMPTY_FILTERS)}>
                Clear all
              </Button>
            </div>
          ) : null}
          {data?.totalPage ? (
            <Pagination
              page={page}
              pageSize={size}
              totalPages={data.totalPage}
              onPageChange={setPage}
              onPageSizeChange={(value) => {
                setSize(value);
                setPage(1);
              }}
              className="border-t border-line px-5 py-2"
            />
          ) : null}
        </>
      )}
    </Dialog>
  );
};

/** Chosen products in order, with the catalogue behind "Add products". */
const ProductPickerPanel = ({
  id,
  description,
  products,
  onChange,
  max,
  ...list
}: {
  id?: string;
  description: string;
  products: PickedProduct[];
  onChange: (update: (products: PickedProduct[]) => PickedProduct[]) => void;
  /** Most products that can be picked. */
  max?: number;
  getPrice?: (product: PickedProduct) => number | undefined;
  limit?: number;
  overflowLabel?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (product: AdminSingleProductType) => {
    if (products.some(({ _id }) => _id === product._id))
      return toast.error("Already added");
    if (max !== undefined && products.length >= max)
      return toast.error(`You can select maximum ${max} products`);
    onChange((previous) => [...previous, product]);
    toast.success("Added");
  };

  const addButton = (
    <Button
      size="sm"
      icon={<FiPlus aria-hidden />}
      onClick={() => setIsOpen(true)}
    >
      Add products
    </Button>
  );

  return (
    <Panel
      id={id}
      flush
      title={
        <>
          Products
          <span className="ml-2 font-normal text-gray-500 tabular-nums">
            {products.length}
            {max !== undefined ? ` of ${max}` : ""}
          </span>
        </>
      }
      description={description}
      actions={products.length ? addButton : undefined}
    >
      <SortableProductList
        {...list}
        products={products}
        onReorder={(items) => onChange(() => items)}
        onRemove={(productId) =>
          onChange((previous) =>
            previous.filter(({ _id }) => _id !== productId),
          )
        }
        emptyAction={addButton}
      />
      {isOpen ? (
        <CatalogueDialog
          count={`${products.length}${max !== undefined ? ` of ${max}` : ""} selected`}
          selectedIds={products.map(({ _id }) => _id)}
          onSelect={handleSelect}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </Panel>
  );
};

export default ProductPickerPanel;
