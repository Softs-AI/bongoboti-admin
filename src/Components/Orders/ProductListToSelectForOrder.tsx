import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { AWS_IMAGE_URL } from "@/environment/environment";
import { FiCheck, FiPlus, FiSearch } from "react-icons/fi";
import { Badge, Button, EmptyState } from "../ui";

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
      <EmptyState
        icon={<FiSearch />}
        title="No products found"
        message="Try a different name, SKU, brand or category."
      />
    );
  }

  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-line bg-gray-50 text-xs text-gray-500 [&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
          <th className="text-left">Product</th>
          <th className="text-right">Price</th>
          <th className="text-right">Stock</th>
          <th className="w-24">
            <span className="sr-only">Add</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {products.map((product: AdminSingleProductType) => (
          <SingleProductTableRow
            key={product._id}
            product={product}
            handleSelectProduct={handleSelectProduct}
            isSelected={selectedIds?.includes(product._id)}
          />
        ))}
      </tbody>
    </table>
  );
};

export default ProductListToSelectForOrder;

interface SingleProductTableRowType {
  product: AdminSingleProductType;
  handleSelectProduct: (product: AdminSingleProductType) => void;
  isSelected?: boolean;
}

const SingleProductTableRow = ({
  product,
  handleSelectProduct,
  isSelected,
}: SingleProductTableRowType) => {
  const hasDiscount =
    product.discountPrice > 0 && product.discountPrice < product.price;
  const inStock = product.availableQuantity > 0;

  return (
    <tr
      className={`transition-colors ${
        isSelected ? "bg-brand-50" : "hover:bg-gray-50"
      }`}
    >
      <td className="px-3 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={`${AWS_IMAGE_URL}/${product.mainImageUrl}`}
            alt=""
            loading="lazy"
            className="size-10 shrink-0 rounded-md border border-line bg-white object-cover"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 font-medium text-gray-900">
              {product.name}
            </p>
            <p className="text-xs text-gray-500">
              {[product.brand, product.size].filter(Boolean).join(", ")}
            </p>
          </div>
        </div>
      </td>

      <td className="px-3 py-2 text-right tabular-nums">
        <p className="font-medium text-gray-900">
          {money(hasDiscount ? product.discountPrice : product.price)}
        </p>
        {hasDiscount ? (
          <p className="text-xs text-gray-500 line-through">
            {money(product.price)}
          </p>
        ) : null}
      </td>

      <td className="px-3 py-2 text-right tabular-nums">
        {inStock ? (
          product.availableQuantity
        ) : (
          <Badge tone="danger">Out</Badge>
        )}
      </td>

      <td className="px-3 py-2 text-right">
        {isSelected ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <FiCheck aria-hidden /> Added
          </span>
        ) : (
          <Button
            size="sm"
            icon={<FiPlus aria-hidden />}
            aria-label={`Add ${product.name}`}
            onClick={() => handleSelectProduct(product)}
          >
            Add
          </Button>
        )}
      </td>
    </tr>
  );
};
