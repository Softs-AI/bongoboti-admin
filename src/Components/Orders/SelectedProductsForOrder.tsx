import { AWS_IMAGE_URL } from "@/environment/environment";
import toast from "react-hot-toast";
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { TbTrash } from "react-icons/tb";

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
          Selected Products
        </h2>
      ) : null}

      {!products?.length ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 p-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm">
            <FiShoppingBag />
          </span>
          <p className="text-sm font-semibold text-gray-700">No products yet</p>
          <p className="text-xs text-gray-500">
            Search and add products from the list.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200">
          {products.map((product) => {
            const hasDiscount =
              Number(product.discountPrice) < Number(product.price);
            return (
              <li key={product.id} className="flex gap-3 bg-white p-3">
                <img
                  src={`${AWS_IMAGE_URL}/${product.image}`}
                  alt={product.name}
                  loading="lazy"
                  className="size-14 shrink-0 rounded-lg border border-gray-200 bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-xs font-semibold text-gray-800">
                      {product.name}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => handleDeleteProduct(product.id)}
                      className="shrink-0 rounded-md p-1 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <TbTrash className="size-4" />
                    </button>
                  </div>
                  {product.size ? (
                    <span className="mt-0.5 inline-block rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                      {product.size}
                    </span>
                  ) : null}

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-lg border border-gray-200">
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
                        className="flex size-7 items-center justify-center rounded-l-lg text-gray-600 transition hover:bg-gray-100 disabled:text-gray-300"
                        disabled={product.quantity <= 1}
                      >
                        <FiMinus className="size-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-gray-800">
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
                        className="flex size-7 items-center justify-center rounded-r-lg text-gray-600 transition hover:bg-gray-100 disabled:text-gray-300"
                        disabled={product.quantity >= MAX_QUANTITY}
                      >
                        <FiPlus className="size-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        {money(product.discountPrice * product.quantity)}
                      </p>
                      <p className="text-[10px] text-gray-400">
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
