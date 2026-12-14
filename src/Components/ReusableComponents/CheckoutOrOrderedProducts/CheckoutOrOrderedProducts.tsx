import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { AWS_IMAGE_URL } from "@/environment/environment";

interface Props {
  products?: SingleProductOfOrderOrCheckout[];
  handleDeleteProduct: (id: string) => void;
  status: string;
}

const resolveImage = (image?: string) =>
  image?.includes("http") ? image : `${AWS_IMAGE_URL}/${image}`;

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
      <p className="p-6 text-center text-xs text-gray-400 italic">
        No products on this order.
      </p>
    );
  }

  return (
    <div className="w-full">
      {/* ------------------------------ desktop ------------------------------ */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[560px] border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/60">
              <th className="px-4 py-2 text-left text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                Product
              </th>
              <th className="px-4 py-2 text-right text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                Unit Price
              </th>
              <th className="px-4 py-2 text-center text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                Qty
              </th>
              <th className="px-4 py-2 text-right text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((product) => (
              <tr
                key={product._id ?? product.productId}
                className="transition-colors hover:bg-[#8a1538]/[0.04]"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImage(product.image)}
                      alt={product.name}
                      loading="lazy"
                      className="size-11 shrink-0 rounded-lg border border-gray-200 bg-white object-cover"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-xs font-semibold text-gray-800">
                        {product.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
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
                <td className="px-4 py-2.5 text-right">
                  <span className="text-xs font-semibold text-gray-800">
                    {money(product.discountPrice)}
                  </span>
                  {product.price > product.discountPrice ? (
                    <span className="ml-1.5 text-[11px] text-gray-400 line-through">
                      {money(product.price)}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span className="inline-block min-w-7 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-700">
                    {product.quantity}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right text-sm font-bold text-gray-900">
                  {money(product.discountPrice * product.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-200 bg-gray-50/80">
              <td className="px-4 py-2.5 text-xs font-semibold text-gray-600">
                {items.length} {items.length === 1 ? "product" : "products"}
              </td>
              <td />
              <td className="px-4 py-2.5 text-center text-xs font-semibold text-gray-600">
                {totalQuantity} pcs
              </td>
              <td className="px-4 py-2.5 text-right text-sm font-bold text-[#8a1538]">
                {money(grandTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ------------------------------- mobile ------------------------------- */}
      <div className="flex flex-col gap-2 p-3 md:hidden">
        {items.map((product) => (
          <div
            key={product._id ?? product.productId}
            className="flex gap-3 rounded-xl border border-gray-200 bg-white p-2.5 shadow-sm"
          >
            <img
              src={resolveImage(product.image)}
              alt={product.name}
              loading="lazy"
              className="size-16 shrink-0 rounded-lg border border-gray-200 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-semibold text-gray-800">
                {product.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                {product.brand ? (
                  <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
                    {product.brand}
                  </span>
                ) : null}
                {product.size ? (
                  <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-600">
                    {product.size}
                  </span>
                ) : null}
              </div>
              <div className="mt-2 flex items-end justify-between">
                <span className="text-[11px] text-gray-500">
                  {money(product.discountPrice)} × {product.quantity}
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {money(product.discountPrice * product.quantity)}
                </span>
              </div>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between rounded-xl bg-[#8a1538]/10 px-3 py-2">
          <span className="text-xs font-semibold text-gray-700">
            Total ({totalQuantity} pcs)
          </span>
          <span className="text-sm font-bold text-[#8a1538]">
            {money(grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutOrOrderedProducts;
