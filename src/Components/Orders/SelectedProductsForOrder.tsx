import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import {
  EmptyState,
  IconButton,
  SectionHeader,
  Thumb,
  formatTaka,
} from "../ui";

export interface SelectedProductType {
  _id: string;
  id: string;
  name: string;
  price: number;
  discountPrice: number;
  quantity: number;
  image: string;
  variantLabel?: string;
}

const MAX_QUANTITY = 5;

interface Props {
  products?: SelectedProductType[];
  handleDeleteProduct: (id: string) => void;
  handleUpdateProductQuantity: (
    product: SelectedProductType,
    newQuantity: number,
  ) => void;
}

/** The order's cart. Quantity runs from 1 to 5; the buttons stop at the ends. */
const SelectedProductsForOrder = ({
  products,
  handleDeleteProduct,
  handleUpdateProductQuantity,
}: Props) => (
  <section aria-label="Order items">
    <SectionHeader title="Order items" count={products?.length || undefined} />
    {!products?.length ? (
      <EmptyState
        icon={<FiShoppingBag />}
        title="No products yet"
        message="Search and add products from the list."
      />
    ) : (
      <ul className="m-0 list-none divide-y divide-line">
        {products.map((product) => (
          <li key={product.id} className="m-0 flex gap-3 py-3 first:pt-0 last:pb-0">
            <Thumb src={product.image} className="size-12" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-ui font-medium break-words text-gray-900">
                    {product.name}
                  </p>
                  {product.variantLabel ? (
                    <p className="text-xs text-gray-500">{product.variantLabel}</p>
                  ) : null}
                </div>
                <IconButton
                  label={`Remove ${product.name}`}
                  tone="danger"
                  size="sm"
                  onClick={() => handleDeleteProduct(product.id)}
                >
                  <FiTrash2 aria-hidden className="size-3.5" />
                </IconButton>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label={`Quantity of ${product.name}`}
                  className="flex items-center rounded-md border border-field bg-surface"
                >
                  <IconButton
                    label="Decrease quantity"
                    size="sm"
                    disabled={product.quantity <= 1}
                    onClick={() =>
                      handleUpdateProductQuantity(product, product.quantity - 1)
                    }
                  >
                    <FiMinus aria-hidden className="size-3" />
                  </IconButton>
                  <span
                    aria-live="polite"
                    className="w-7 text-center text-ui font-medium text-gray-900 tabular-nums"
                  >
                    {product.quantity}
                  </span>
                  <IconButton
                    label={
                      product.quantity >= MAX_QUANTITY
                        ? `At most ${MAX_QUANTITY} of one product`
                        : "Increase quantity"
                    }
                    size="sm"
                    disabled={product.quantity >= MAX_QUANTITY}
                    onClick={() =>
                      handleUpdateProductQuantity(product, product.quantity + 1)
                    }
                  >
                    <FiPlus aria-hidden className="size-3" />
                  </IconButton>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-ui font-semibold text-gray-900">
                    {formatTaka(product.discountPrice * product.quantity, 2)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatTaka(product.discountPrice, 2)} each
                    {Number(product.discountPrice) < Number(product.price) ? (
                      <s className="ml-1">{formatTaka(product.price, 2)}</s>
                    ) : null}
                  </p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default SelectedProductsForOrder;
