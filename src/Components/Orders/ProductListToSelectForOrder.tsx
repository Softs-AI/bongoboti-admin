import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { FiCheck, FiPlus, FiSearch } from "react-icons/fi";

interface Props {
  products?: AdminSingleProductType[];
  handleSelectProduct: (product: AdminSingleProductType) => void;
  /** Ids already picked; those rows render as added instead of selectable. */
  selectedIds?: string[];
}

const money = (value?: number) => `৳${(value ?? 0).toLocaleString()}`;

const ProductListToSelectForOrder = ({
  products,
  handleSelectProduct,
  selectedIds,
}: Props) => {
  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 p-8 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm">
          <FiSearch />
        </span>
        <p className="text-sm font-semibold text-gray-700">No products found</p>
        <p className="text-xs text-gray-500">
          Try a different name, SKU, brand or category.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50/80">
            <th className="w-10 px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
              #
            </th>
            <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
              Product
            </th>
            <th className="w-28 px-3 py-2 text-right text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
              Price
            </th>
            <th className="w-24 px-3 py-2 text-center text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
              Stock
            </th>
            <th className="w-24 px-3 py-2 text-center text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {products.map((product: AdminSingleProductType, index) => (
            <SingleProductTableRow
              key={product._id}
              product={product}
              index={index}
              handleSelectProduct={handleSelectProduct}
              isSelected={selectedIds?.includes(product._id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductListToSelectForOrder;

interface SingleProductTableRowType {
  product: AdminSingleProductType;
  index: number;
  handleSelectProduct: (product: AdminSingleProductType) => void;
  isSelected?: boolean;
}

const SingleProductTableRow = ({
  product,
  index,
  handleSelectProduct,
  isSelected,
}: SingleProductTableRowType) => {
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.price;
  const inStock = product.availableQuantity > 0;

  return (
    <tr
      className={`transition-colors ${
        isSelected ? "bg-[#8a1538]/[0.05]" : "hover:bg-gray-50"
      }`}
    >
      <td className="px-3 py-2 text-xs font-medium text-gray-400">
        {index + 1}
      </td>

      <td className="px-3 py-2">
        <div className="flex items-center gap-2.5">
          <img
            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
            alt={product.name}
            loading="lazy"
            className="size-10 shrink-0 rounded-lg border border-gray-200 bg-white object-cover"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 text-xs font-semibold text-gray-800">
              {product.name}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              {product.brand ? (
                <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                  {product.brand}
                </span>
              ) : null}
              {product.size ? (
                <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                  {product.size}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </td>

      <td className="px-3 py-2 text-right">
        <p className="text-xs font-bold text-gray-900">
          {money(hasDiscount ? product.discountPrice : product.price)}
        </p>
        {hasDiscount ? (
          <p className="text-[10px] text-gray-400 line-through">
            {money(product.price)}
          </p>
        ) : null}
      </td>

      <td className="px-3 py-2 text-center">
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            inStock
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {inStock ? product.availableQuantity : "Out"}
        </span>
      </td>

      <td className="px-3 py-2">
        <div className="flex items-center justify-center">
          {isSelected ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <FiCheck className="size-3" /> Added
            </span>
          ) : (
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#8a1538] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:opacity-90"
              onClick={() => handleSelectProduct(product)}
            >
              <FiPlus className="size-3" /> Add
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};
