import AdminFormModal from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { Button, EmptyState, IconButton, TableSkeleton } from "@/Components/ui";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiSearch } from "react-icons/fi";

const PAGE_SIZE = 12;

const imageSrc = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key}`;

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
  } as any);
  const { data, isFetching } = useQuery(getKey(), api, {
    enabled: open,
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const products = (data?.results ?? []).filter(
    (p: AdminSingleProductType) => p._id !== mainProductId,
  );
  const totalPage = (data as any)?.totalPage ?? 1;

  return (
    <Modal showModal={open} setShowModal={() => onClose()} dismissible>
      <AdminFormModal
        title="Add-on products"
        subtitle="Offered in the order form so customers can buy them in the same order."
        onClose={onClose}
        maxWidth="max-w-2xl"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <IconButton
                label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <FiChevronLeft className="size-4" />
              </IconButton>
              <span className="text-xs text-gray-500 tabular-nums">
                Page {page} of {totalPage}
              </span>
              <IconButton
                label="Next page"
                disabled={page >= totalPage}
                onClick={() => setPage((p) => p + 1)}
              >
                <FiChevronRight className="size-4" />
              </IconButton>
            </div>
            <Button variant="primary" onClick={onClose}>
              Done, {selectedIds.length} selected
            </Button>
          </div>
        }
      >
        <div className="relative">
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
          />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by product name or SKU (e.g. GMK-P2293)"
            aria-label="Search by product name or SKU"
            className={getFieldClass(false, "pr-3 pl-9")}
          />
        </div>

        <div className="min-h-72">
          {isFetching && !products.length ? (
            <TableSkeleton rows={6} />
          ) : products.length ? (
            <ul
              className={`m-0 list-none divide-y divide-line rounded-md border border-line p-0 ${
                isFetching ? "opacity-60" : ""
              }`}
            >
              {products.map((product: AdminSingleProductType) => {
                const added = selectedIds.includes(product._id);
                const inStock =
                  product.isAvailable !== false &&
                  Number(product.availableQuantity ?? 0) > 0;
                const price = product.discountPrice || product.price;
                return (
                  <li key={product._id} className="m-0">
                    <label
                      className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors ${
                        added ? "bg-brand-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={added}
                        onChange={() => onToggle(product, !added)}
                        className="size-4 shrink-0 accent-brand-600"
                      />
                      <img
                        src={imageSrc(product.mainImageUrl)}
                        alt=""
                        loading="lazy"
                        className="size-10 shrink-0 rounded-md border border-line bg-white object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-[13px] font-medium text-gray-900">
                          {product.name}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {product.id}
                          {product.brand ? ` · ${product.brand}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs tabular-nums">
                        <span className="block text-[13px] text-gray-900">
                          ৳{price}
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
            <EmptyState title="No products found" />
          )}
        </div>
      </AdminFormModal>
    </Modal>
  );
};

export default AddOnPickerModal;
