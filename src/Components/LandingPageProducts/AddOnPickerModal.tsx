import Modal from "@/Components/ReusableComponents/Modal/Modal";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { getAdminProductListApi } from "@/services/adminProductsServices";
import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiPlus,
  FiSearch,
  FiX,
} from "react-icons/fi";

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
    <Modal showModal={open} setShowModal={() => onClose()}>
      <div className="flex max-h-[88vh] w-[95vw] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 bg-gray-50/80 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Add-on products
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Offered in the order form so customers can buy them in the same
              order ·{" "}
              <span className="font-semibold text-[#8a1538]">
                {selectedIds.length} selected
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          >
            <FiX className="size-4" />
          </button>
        </header>

        <div className="border-b border-gray-100 px-5 py-3">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-3 size-4 text-gray-400" />
            <input
              autoFocus
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search by product name or SKU (e.g. GMK-P2293)"
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
            />
          </div>
        </div>

        <div className="min-h-[300px] flex-1 overflow-y-auto px-5 py-3">
          {isFetching && !products.length ? (
            <p className="py-10 text-center text-sm text-gray-400">Loading…</p>
          ) : products.length ? (
            <ul
              className={`m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 ${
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
                    <button
                      type="button"
                      onClick={() => onToggle(product, !added)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        added
                          ? "border-[#8a1538] bg-[#8a1538]/[0.06] ring-1 ring-[#8a1538]/40"
                          : "border-gray-200 hover:border-[#8a1538]/40 hover:bg-gray-50"
                      }`}
                    >
                      <img
                        src={imageSrc(product.mainImageUrl)}
                        alt=""
                        loading="lazy"
                        className="size-14 shrink-0 rounded-lg border border-gray-100 bg-white object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-xs font-semibold text-gray-800">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-gray-500">
                          {product.id}
                          {product.brand ? ` · ${product.brand}` : ""}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                          <span className="font-bold text-gray-900">৳{price}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              inStock
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {inStock
                              ? `${product.availableQuantity} in stock`
                              : "Out of stock"}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm ${
                          added
                            ? "bg-[#8a1538] text-white"
                            : "border border-gray-200 text-gray-500"
                        }`}
                      >
                        {added ? <FiCheck /> : <FiPlus />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-gray-400">
              No products found
            </p>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-gray-100 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <FiChevronLeft />
            </button>
            <span className="text-xs text-gray-500">
              Page {page} of {totalPage}
            </span>
            <button
              type="button"
              disabled={page >= totalPage}
              onClick={() => setPage((p) => p + 1)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <FiChevronRight />
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-[#8a1538] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            Done · {selectedIds.length} selected
          </button>
        </footer>
      </div>
    </Modal>
  );
};

export default AddOnPickerModal;
