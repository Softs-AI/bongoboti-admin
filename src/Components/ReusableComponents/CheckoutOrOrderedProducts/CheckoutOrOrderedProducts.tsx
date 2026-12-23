import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { AWS_IMAGE_URL } from "@/environment/environment";
import {
  adminTableClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../AdminTable/AdminTable";

interface Props {
  products?: SingleProductOfOrderOrCheckout[];
  handleDeleteProduct: (id: string) => void;
  status: string;
}

const resolveImage = (image?: string) =>
  image?.includes("http") ? image : `${AWS_IMAGE_URL}/${image}`;

const variant = (product: SingleProductOfOrderOrCheckout) =>
  [product.brand, product.size].filter(Boolean).join(", ");

const money = (value: number) => `৳${(value ?? 0).toLocaleString()}`;

const CheckoutOrOrderedProducts = ({ products }: Props) => {
  const items = products ?? [];

  const totalQuantity = items.reduce(
    (total, product) => total + (product.quantity ?? 0),
    0
  );
  const grandTotal = items.reduce(
    (total, product) => total + product.discountPrice * product.quantity,
    0
  );

  if (!items.length) {
    return (
      <p className="p-6 text-center text-sm text-gray-500">
        No products on this order.
      </p>
    );
  }

  return (
    <div className="w-full">
      {/* ------------------------------ desktop ------------------------------ */}
      <div className="hidden overflow-x-auto md:block">
        <table className={`${adminTableClass} min-w-[560px]`}>
          <thead>
            <tr>
              <th className={adminTh}>Product</th>
              <th className={adminThRight}>Unit price</th>
              <th className={adminThRight}>Qty</th>
              <th className={adminThRight}>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {items.map((product) => (
              <tr key={product._id ?? product.productId}>
                <td className={adminTd}>
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImage(product.image)}
                      alt=""
                      loading="lazy"
                      className="size-10 shrink-0 rounded-md border border-line bg-white object-cover"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-medium text-gray-900">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500">{variant(product)}</p>
                    </div>
                  </div>
                </td>
                <td className={adminTdRight}>
                  {money(product.discountPrice)}
                  {product.price > product.discountPrice ? (
                    <span className="block text-xs text-gray-500 line-through">
                      {money(product.price)}
                    </span>
                  ) : null}
                </td>
                <td className={adminTdRight}>{product.quantity}</td>
                <td className={`${adminTdRight} font-medium text-gray-900`}>
                  {money(product.discountPrice * product.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-sm text-gray-900 tabular-nums">
            <tr>
              <td className="border-t border-line px-3 py-2.5 text-gray-500">
                {items.length} {items.length === 1 ? "product" : "products"}
              </td>
              <td className="border-t border-line" />
              <td className="border-t border-line px-3 py-2.5 text-right text-gray-500">
                {totalQuantity} pcs
              </td>
              <td className="border-t border-line px-3 py-2.5 text-right font-semibold">
                {money(grandTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ------------------------------- mobile ------------------------------- */}
      <div className="divide-y divide-line md:hidden">
        {items.map((product) => (
          <div
            key={product._id ?? product.productId}
            className="flex gap-3 px-4 py-3"
          >
            <img
              src={resolveImage(product.image)}
              alt=""
              loading="lazy"
              className="size-14 shrink-0 rounded-md border border-line object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-gray-900">
                {product.name}
              </p>
              <p className="text-xs text-gray-500">{variant(product)}</p>
              <div className="mt-1 flex items-end justify-between text-sm tabular-nums">
                <span className="text-gray-500">
                  {money(product.discountPrice)} × {product.quantity}
                </span>
                <span className="font-medium text-gray-900">
                  {money(product.discountPrice * product.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between px-4 py-3 text-sm tabular-nums">
          <span className="text-gray-500">Total, {totalQuantity} pcs</span>
          <span className="font-semibold text-gray-900">
            {money(grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutOrOrderedProducts;
