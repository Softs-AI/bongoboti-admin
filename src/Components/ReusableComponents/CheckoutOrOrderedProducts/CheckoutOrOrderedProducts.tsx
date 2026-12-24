import {
  CellFigure,
  DataTable,
  EmptyState,
  Thumb,
  formatTaka,
} from "@/Components/ui";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";

interface Props {
  products?: SingleProductOfOrderOrCheckout[];
}

const CheckoutOrOrderedProducts = ({ products }: Props) => {
  const items = products ?? [];
  const totalQuantity = items.reduce(
    (total, product) => total + (product.quantity ?? 0),
    0,
  );
  const grandTotal = items.reduce(
    (total, product) => total + product.discountPrice * product.quantity,
    0,
  );

  return (
    <DataTable
      bare
      label="Ordered products"
      rows={items}
      rowKey={(product, index) => product._id ?? product.productId ?? index}
      empty={<EmptyState title="No products on this order" />}
      columns={[
        {
          key: "product",
          header: "Product",
          footer: `${items.length} ${items.length === 1 ? "product" : "products"}`,
          cell: (product) => (
            <div className="flex items-center gap-3 py-1">
              <Thumb src={product.image} className="size-12 max-sm:size-9" />
              <div className="min-w-0">
                <p className="line-clamp-2 font-medium break-words text-gray-900">
                  {product.name}
                </p>
                <p className="text-xs text-gray-500">
                  {[product.brand, product.variantLabel].filter(Boolean).join(", ")}
                </p>
              </div>
            </div>
          ),
        },
        {
          key: "quantity",
          header: "Qty",
          align: "right",
          footer: totalQuantity,
          cell: (product) => <CellFigure value={product.quantity} />,
        },
        {
          key: "subtotal",
          header: "Subtotal",
          align: "right",
          footer: formatTaka(grandTotal, 2),
          cell: (product) => (
            <CellFigure
              strong
              value={formatTaka(product.discountPrice * product.quantity, 2)}
              meta={
                <>
                  {formatTaka(product.discountPrice, 2)} each
                  {product.price > product.discountPrice ? (
                    <s className="ml-1.5 max-sm:hidden">{formatTaka(product.price, 2)}</s>
                  ) : null}
                </>
              }
            />
          ),
        },
      ]}
    />
  );
};

export default CheckoutOrOrderedProducts;
