import { GetUnsuccessGroupedItemsResponse } from "@/services/unsuccessItemsServices";
import {
  AdminTable,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import {
  CustomerCell,
  OrderSummaryCell,
  ProductLine,
  RowActions,
  UnsuccessPageLayout,
} from "./UnsuccessShared";
import {
  formatAmount,
  formatDate,
  toOrderDraft,
  usePageParams,
} from "./unsuccessUtils";

interface Props {
  title: string;
  /** Which list this is; saved on orders created from it. */
  source: "cart" | "wishlist";
  data?: GetUnsuccessGroupedItemsResponse;
  isLoading: boolean;
  isError: boolean;
  /** Called after an order is created so the list can refresh. */
  onOrderCreated: () => void;
}

/** Cart/wishlist leftovers, one row per customer with their products listed. */
const UnsuccessGroupedItemsTable = ({
  title,
  source,
  data,
  isLoading,
  isError,
  onOrderCreated,
}: Props) => {
  const { page, size } = usePageParams();
  const showQuantity = source === "cart";

  return (
    <UnsuccessPageLayout
      title={title}
      summary={
        data ? `${data.totalItems} items left by ${data.totalCount} customers` : undefined
      }
      isLoading={isLoading}
      isError={isError}
      onRetry={onOrderCreated}
      totalCount={data?.totalCount ?? 0}
    >
      <AdminTable minWidth="min-w-[1100px]">
        <thead>
          <tr>
            <th className={`${adminTh} w-10`}>#</th>
            <th className={adminTh}>Customer</th>
            <th className={adminTh}>Products</th>
            <th className={adminThRight}>Items</th>
            <th className={adminThRight}>Value</th>
            <th className={adminTh}>Last added</th>
            <th className={adminTh}>Past orders</th>
            <th className={adminThRight}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {data?.results?.map((group, idx) => (
            <tr
              key={group.user?._id ?? `deleted-${idx}`}
              className={`${adminRowClass()} *:align-top`}
            >
              <td className={`${adminTd} text-xs text-gray-500`}>
                {(page - 1) * size + idx + 1}
              </td>
              <td className={adminTd}>
                <CustomerCell user={group.user} />
              </td>
              <td className={adminTd}>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {group.items.map((item) => (
                    <ProductLine
                      key={item._id}
                      product={item.product}
                      quantity={showQuantity ? item.quantity : undefined}
                      date={item.createdAt}
                    />
                  ))}
                </ul>
              </td>
              <td className={adminTdRight}>
                {group.itemCount}
                {showQuantity && group.totalQuantity !== group.itemCount ? (
                  <span className="block text-xs text-gray-500">
                    {group.totalQuantity} pcs
                  </span>
                ) : null}
              </td>
              <td className={`${adminTdRight} font-medium text-gray-900`}>
                {formatAmount(group.totalValue)}
              </td>
              <td className={`${adminTd} whitespace-nowrap`}>
                {formatDate(group.lastAddedAt)}
              </td>
              <td className={adminTd}>
                <OrderSummaryCell summary={group.orderSummary} />
              </td>
              <td className={adminTdRight}>
                {group.user ? (
                  <RowActions
                    user={group.user}
                    source={source}
                    buildDraft={() =>
                      toOrderDraft(group.user!, group.lastAddedAt, group.items)
                    }
                    onOrderCreated={onOrderCreated}
                  />
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </UnsuccessPageLayout>
  );
};

export default UnsuccessGroupedItemsTable;
