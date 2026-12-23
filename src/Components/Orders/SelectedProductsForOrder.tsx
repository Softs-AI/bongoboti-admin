import { AWS_IMAGE_URL } from "@/environment/environment";
import toast from "react-hot-toast";
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { EmptyState, IconButton } from "../ui";

export interface SelectedProductType {
  _id: string;
  id: string;
  name: string;
  price: number;
  discountPrice: number;
  quantity: number;
  image: string;
  size: string;
}

const MAX_QUANTITY = 5;

interface Props {
  /** Kept for callers that mutate the list in place and bump a counter. */
  refresh?: number;
  products?: SelectedProductType[];
  handleDeleteProduct: (id: string) => void;
  handleUpdateProductQuantity: (
    product: SelectedProductType,
    newQuantity: number,
  ) => void;
  /** Hide the built-in heading when the parent card already has one. */
  hideTitle?: boolean;
}

const money = (value: number) => `৳${(value || 0).toLocaleString()}`;

const SelectedProductsForOrder = ({
  products,
  handleDeleteProduct,
  handleUpdateProductQuantity,
  hideTitle,
}: Props) => {
  return (
    <div>
      {!hideTitle ? (
        <h2 className="mb-3 text-sm font-semibold text-gray-900">
          Order items
        </h2>
      ) : null}

      {!products?.length ? (
        <EmptyState
          icon={<FiShoppingBag />}
          title="No products yet"
          message="Search and add products from the list."
        />
      ) : (
        <ul className="m-0 list-none divide-y divide-line">
          {products.map((product) => {
            const hasDiscount =
              Number(product.discountPrice) < Number(product.price);
            return (
              <li key={product.id} className="mb-0 flex gap-3 py-3 first:pt-0 last:pb-0">
                <img
                  src={`${AWS_IMAGE_URL}/${product.image}`}
                  alt=""
                  loading="lazy"
                  className="size-12 shrink-0 rounded-md border border-line bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-medium text-gray-900">
                        {product.name}
                      </p>
                      {product.size ? (
                        <p className="text-xs text-gray-500">{product.size}</p>
                      ) : null}
                    </div>
                    <IconButton
                      label={`Remove ${product.name}`}
                      tone="danger"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      <FiTrash2 className="size-3.5" />
                    </IconButton>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-md border border-gray-300">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => {
                          if (product.quantity > 1) {
                            handleUpdateProductQuantity(
                              product,
                              product.quantity - 1,
                            );
                          } else {
                            toast.error("Minimum quantity is 1");
                          }
                        }}
                        className="flex size-8 items-center justify-center rounded-l-md text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                        disabled={product.quantity <= 1}
                      >
                        <FiMinus className="size-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-gray-900 tabular-nums">
                        {product.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => {
                          if (product.quantity < MAX_QUANTITY) {
                            handleUpdateProductQuantity(
                              product,
                              product.quantity + 1,
                            );
                          } else {
                            toast.error(`Can't add more than ${MAX_QUANTITY}`);
                          }
                        }}
                        className="flex size-8 items-center justify-center rounded-r-md text-gray-600 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300"
                        disabled={product.quantity >= MAX_QUANTITY}
                      >
                        <FiPlus className="size-3" />
                      </button>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-semibold text-gray-900">
                        {money(product.discountPrice * product.quantity)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {money(product.discountPrice)} each
                        {hasDiscount ? (
                          <span className="ml-1 line-through">
                            {money(product.price)}
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SelectedProductsForOrder;
