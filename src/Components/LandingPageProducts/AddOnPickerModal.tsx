import {
  Button,
  Checkbox,
  Dialog,
  EmptyState,
  ErrorState,
  formatTaka,
  Pagination,
  SearchField,
  TableSkeleton,
  Thumb,
} from "@/Components/ui";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const PAGE_SIZE = 12;

interface Props {
  open: boolean;
  onClose: () => void;
  /** Ids already added — those rows show as added and toggle off. */
  selectedIds: string[];
  /** The page's main product; it can't be its own add-on. */
  mainProductId?: string;
  onToggle: (product: AdminSingleProductType, add: boolean) => void;
}

/**
 * Pick add-on products for a landing page: search by name or SKU, browse
 * pages of results, add or remove several without closing.
 */
const AddOnPickerModal = ({
  open,
  onClose,
  selectedIds,
  mainProductId,
  onToggle,
}: Props) => {
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(term.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [term]);

  const isCode = /^gmk-|^\d+$/i.test(query);
  const { api, getKey } = getAdminProductListApi({
    name: isCode ? "" : query,
    id: isCode ? query : "",
    size: PAGE_SIZE,
    page,
  } as Parameters<typeof getAdminProductListApi>[0]);
  const { data, isFetching, isError, refetch } = useQuery(getKey(), api, {
    enabled: open,
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const products = (data?.results ?? []).filter(
    (product) => product._id !== mainProductId,
  );
  const totalPages = (data as { totalPage?: number } | undefined)?.totalPage;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Add-on products"
      description="Offered in the order form so customers can buy them in the same order."
      footer={
        <Button variant="primary" onClick={onClose}>
          Done, {selectedIds.length} selected
        </Button>
      }
    >
      <SearchField
        live
        autoFocus
        size="md"
        value={term}
        onSubmit={setTerm}
        placeholder="Search by product name or SKU"
        className="mb-4 w-full"
      />

      <div className="min-h-72">
        {isFetching && !products.length ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <ErrorState
            message="The products could not be loaded."
            onRetry={refetch}
          />
        ) : products.length ? (
          <ul
            className={`m-0 list-none divide-y divide-line rounded-md border border-line p-0 transition-opacity duration-150 ${
              isFetching ? "opacity-60" : ""
            }`}
          >
            {products.map((product) => {
              const added = selectedIds.includes(product._id);
              const inStock =
                product.isAvailable !== false &&
                Number(product.availableQuantity ?? 0) > 0;
              return (
                <li key={product._id} className="m-0">
                  <label
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors duration-150 ${
                      added ? "bg-brand-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <Checkbox
                      checked={added}
                      onChange={() => onToggle(product, !added)}
                    />
                    <Thumb src={product.mainImageUrl} className="size-10" />
                    <span className="min-w-0 flex-1">
                      <span
                        title={product.name}
                        className="block truncate text-ui font-medium text-gray-900"
                      >
                        {product.name}
                      </span>
                      <span className="block truncate text-xs text-gray-500">
                        {[product.id, product.brand].filter(Boolean).join(", ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-xs tabular-nums">
                      <span className="block text-ui text-gray-900">
                        {formatTaka(Number(product.discountPrice || product.price), 2)}
                      </span>
                      <span
                        className={inStock ? "text-gray-500" : "text-red-700"}
                      >
                        {inStock
                          ? `${product.availableQuantity} in stock`
                          : "Out of stock"}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title="No products found"
            message="Check the spelling or search by SKU."
          />
        )}
      </div>
      {totalPages && totalPages > 1 ? (
        <Pagination
          className="mt-3"
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      ) : null}
    </Dialog>
  );
};

export default AddOnPickerModal;
