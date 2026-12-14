import ImageViewer from "@/Components/ReusableComponents/ImageViewer/ImageViewer";
import { getAdminUnsuccessCheckoutListApi } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
import {
  CustomerCell,
  OrderSummaryCell,
  RowActions,
  UnsuccessPageLayout,
} from "./UnsuccessShared";
import {
  formatAmount,
  formatDate,
  tdClasses,
  thClasses,
  toOrderDraft,
  usePageParams,
} from "./unsuccessUtils";

const UnsuccessCheckoutComponent = () => {
  const { page, size } = usePageParams();
  const { api, getKey } = getAdminUnsuccessCheckoutListApi({ page, size });

  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <UnsuccessPageLayout
      title="Unsuccessful Checkout Items"
      summary={data && `${data.totalCount} checkouts`}
      isLoading={isLoading}
      totalCount={data?.totalCount ?? 0}
      unit="checkouts"
    >
      <table className="min-w-full">
        <thead>
          <tr>
            <th className={thClasses}>#</th>
            <th className={thClasses}>Customer</th>
            <th className={thClasses}>Products</th>
            <th className={thClasses}>Value</th>
            <th className={thClasses}>Date</th>
            <th className={thClasses}>Order History</th>
            <th className={thClasses}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data?.result?.length ? (
            data.result.map((item, idx) => {
              const items = item.products.map((prod) => ({
                quantity: prod.quantity,
                product: prod.productDetails,
              }));
              const totalValue = items.reduce(
                (sum, { product, quantity }) =>
                  sum + Number(product?.discountPrice ?? 0) * (quantity || 1),
                0,
              );
              return (
                <tr
                  key={item._id}
                  className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                >
                  <td className={`${tdClasses} w-[40px] text-center`}>
                    {(page - 1) * size + idx + 1}
                  </td>
                  <td className={`${tdClasses} w-[200px]`}>
                    <CustomerCell user={item.userId} />
                  </td>
                  <td className={tdClasses}>
                    <ul className="ml-0 list-none space-y-1.5">
                      {item.products.map((prod) => (
                        <li key={prod._id} className="flex items-center gap-2">
                          <div className="w-[44px] shrink-0">
                            <ImageViewer
                              imageUrl={prod.productDetails?.mainImageUrl}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium">
                              {prod.productDetails?.name ?? (
                                <span className="text-slate-400">
                                  Deleted product
                                </span>
                              )}
                            </p>
                            {prod.productDetails && (
                              <p className="text-[11px] text-slate-500">
                                {formatAmount(prod.productDetails.discountPrice)}
                                {prod.productDetails.price !==
                                  prod.productDetails.discountPrice && (
                                  <span className="ml-1 line-through">
                                    {formatAmount(prod.productDetails.price)}
                                  </span>
                                )}
                                {` · Qty ${prod.quantity}`}
                                {prod.productDetails.isAvailable === false && (
                                  <span className="ml-1 font-semibold text-red-600">
                                    Out of stock
                                  </span>
                                )}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td
                    className={`${tdClasses} w-[80px] text-center font-semibold`}
                  >
                    {formatAmount(totalValue)}
                  </td>
                  <td className={`${tdClasses} w-[95px] text-center`}>
                    {formatDate(item.createdAt)}
                  </td>
                  <td className={`${tdClasses} w-[190px]`}>
                    <OrderSummaryCell summary={item.orderSummary} />
                  </td>
                  <td className={`${tdClasses} w-[110px]`}>
                    {item.userId && (
                      <RowActions
                        user={item.userId}
                        source="checkout"
                        buildDraft={() =>
                          toOrderDraft(item.userId!, item.createdAt, items)
                        }
                        onOrderCreated={refetch}
                      />
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={7}
                className="border border-slate-300 px-2 py-4 text-center text-sm"
              >
                No data found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </UnsuccessPageLayout>
  );
};

export default UnsuccessCheckoutComponent;
