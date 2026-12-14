import ImageViewer from "@/Components/ReusableComponents/ImageViewer/ImageViewer";
import { GetUnsuccessGroupedItemsResponse } from "@/services/unsuccessItemsServices";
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

interface Props {
  title: string;
  /** Which list this is; saved on orders created from it. */
  source: "cart" | "wishlist";
  data?: GetUnsuccessGroupedItemsResponse;
  isLoading: boolean;
  /** Called after an order is created so the list can refresh. */
  onOrderCreated: () => void;
}

/** Cart/wishlist leftovers, one row per customer with their products listed. */
const UnsuccessGroupedItemsTable = ({
  title,
  source,
  data,
  isLoading,
  onOrderCreated,
}: Props) => {
  const { page, size } = usePageParams();
  const showQuantity = source === "cart";

  return (
    <UnsuccessPageLayout
      title={title}
      summary={
        data && `${data.totalCount} customers · ${data.totalItems} items`
      }
      isLoading={isLoading}
      totalCount={data?.totalCount ?? 0}
      unit="customers"
    >
      <table className="min-w-full">
        <thead>
          <tr>
            <th className={thClasses}>#</th>
            <th className={thClasses}>Customer</th>
            <th className={thClasses}>Products</th>
            <th className={thClasses}>Items</th>
            <th className={thClasses}>Value</th>
            <th className={thClasses}>Last Added</th>
            <th className={thClasses}>Order History</th>
            <th className={thClasses}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data?.results?.length ? (
            data.results.map((group, idx) => (
              <tr
                key={group.user?._id ?? `deleted-${idx}`}
                className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
              >
                <td className={`${tdClasses} w-[40px] text-center`}>
                  {(page - 1) * size + idx + 1}
                </td>
                <td className={`${tdClasses} w-[200px]`}>
                  <CustomerCell user={group.user} />
                </td>
                <td className={tdClasses}>
                  <ul className="ml-0 list-none space-y-1.5">
                    {group.items.map((item) => (
                      <li key={item._id} className="flex items-center gap-2">
                        <div className="w-[44px] shrink-0">
                          <ImageViewer imageUrl={item.product?.mainImageUrl} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">
                            {item.product?.name ?? (
                              <span className="text-slate-400">
                                Deleted product
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.product && (
                              <>
                                {formatAmount(item.product.discountPrice)}
                                {item.product.price !==
                                  item.product.discountPrice && (
                                  <span className="ml-1 line-through">
                                    {formatAmount(item.product.price)}
                                  </span>
                                )}
                                {" · "}
                              </>
                            )}
                            {showQuantity && `Qty ${item.quantity} · `}
                            {formatDate(item.createdAt)}
                            {item.product?.isAvailable === false && (
                              <span className="ml-1 font-semibold text-red-600">
                                Out of stock
                              </span>
                            )}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className={`${tdClasses} w-[60px] text-center`}>
                  {group.itemCount}
                  {showQuantity && group.totalQuantity !== group.itemCount && (
                    <span className="block text-[10px] text-slate-500">
                      {group.totalQuantity} pcs
                    </span>
                  )}
                </td>
                <td className={`${tdClasses} w-[80px] text-center font-semibold`}>
                  {formatAmount(group.totalValue)}
                </td>
                <td className={`${tdClasses} w-[95px] text-center`}>
                  {formatDate(group.lastAddedAt)}
                </td>
                <td className={`${tdClasses} w-[190px]`}>
                  <OrderSummaryCell summary={group.orderSummary} />
                </td>
                <td className={`${tdClasses} w-[110px]`}>
                  {group.user && (
                    <RowActions
                      user={group.user}
                      source={source}
                      buildDraft={() =>
                        toOrderDraft(group.user!, group.lastAddedAt, group.items)
                      }
                      onOrderCreated={onOrderCreated}
                    />
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={8}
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

export default UnsuccessGroupedItemsTable;
