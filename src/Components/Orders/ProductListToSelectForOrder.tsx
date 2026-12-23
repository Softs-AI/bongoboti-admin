import { AdminSingleProductType } from "@/Types/adminProductsTypes";
import { FiCheck, FiPlus, FiSearch } from "react-icons/fi";
import {
  Badge,
  Button,
  CellFigure,
  DataTable,
  EmptyState,
  Thumb,
  formatNumber,
  formatTaka,
} from "../ui";

interface Props {
  products?: AdminSingleProductType[];
  handleSelectProduct: (product: AdminSingleProductType) => void;
  /** Ids already picked; those rows render as added instead of selectable. */
  selectedIds?: string[];
}

const hasDiscount = (product: AdminSingleProductType) =>
  product.discountPrice > 0 && product.discountPrice < product.price;

const ProductListToSelectForOrder = ({
  products,
  handleSelectProduct,
  selectedIds,
}: Props) => (
  <DataTable
    bare
    label="Products to add"
    rows={products ?? []}
    rowKey={(product) => product._id}
    empty={
      <EmptyState
        icon={<FiSearch />}
        title="No products found"
        message="Try a different name, SKU, brand or category."
      />
    }
    columns={[
      {
        key: "product",
        header: "Product",
        cell: (product) => (
          <div className="flex items-center gap-3">
            <Thumb
              src={product.mainImageUrl}
              className="size-10 max-sm:hidden"
            />
            <div className="min-w-0">
              <p className="line-clamp-2 font-medium break-words text-gray-900">
                {product.name}
              </p>
              <p className="text-xs text-gray-500">
                {[product.brand, product.size].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "price",
        header: "Price",
        align: "right",
        cell: (product) => (
          <CellFigure
            strong
            value={formatTaka(hasDiscount(product) ? product.discountPrice : product.price, 2)}
            meta={
              hasDiscount(product) ? <s>{formatTaka(product.price, 2)}</s> : undefined
            }
          />
        ),
      },
      {
        key: "stock",
        header: "Stock",
        align: "right",
        cell: (product) =>
          product.availableQuantity > 0 ? (
            <CellFigure value={formatNumber(product.availableQuantity)} />
          ) : (
            <Badge tone="danger">Out</Badge>
          ),
      },
      {
        key: "add",
        sticky: "right",
        header: <span className="sr-only">Add</span>,
        align: "right",
        cell: (product) =>
          selectedIds?.includes(product._id) ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap text-emerald-700">
              <FiCheck aria-hidden />
              <span className="max-sm:sr-only">Added</span>
            </span>
          ) : (
            <Button
              size="sm"
              icon={<FiPlus aria-hidden />}
              aria-label={`Add ${product.name}`}
              onClick={() => handleSelectProduct(product)}
            >
              <span className="max-sm:hidden">Add</span>
            </Button>
          ),
      },
    ]}
  />
);

export default ProductListToSelectForOrder;
