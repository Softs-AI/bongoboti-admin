import { getAdminUnsuccessCheckoutListApi } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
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

const UnsuccessCheckoutComponent = () => {
  const { page, size } = usePageParams();
  const { api, getKey } = getAdminUnsuccessCheckoutListApi({ page, size });

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  return (
    <UnsuccessPageLayout
      title="Abandoned checkouts"
      summary="Customers who reached checkout but did not place the order."
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      totalCount={data?.totalCount ?? 0}
    >
      <AdminTable minWidth="min-w-[1040px]">
        <thead>
          <tr>
            <th className={`${adminTh} w-10`}>#</th>
            <th className={adminTh}>Customer</th>
            <th className={adminTh}>Products</th>
            <th className={adminThRight}>Value</th>
            <th className={adminTh}>Date</th>
            <th className={adminTh}>Past orders</th>
            <th className={adminThRight}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {data?.result?.map((item, idx) => {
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
                className={`${adminRowClass()} *:align-top`}
              >
                <td className={`${adminTd} text-xs text-gray-500`}>
                  {(page - 1) * size + idx + 1}
                </td>
                <td className={adminTd}>
                  <CustomerCell user={item.userId} />
                </td>
                <td className={adminTd}>
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {item.products.map((prod) => (
                      <ProductLine
                        key={prod._id}
                        product={prod.productDetails}
                        quantity={prod.quantity}
                      />
                    ))}
                  </ul>
                </td>
                <td className={`${adminTdRight} font-medium text-gray-900`}>
                  {formatAmount(totalValue)}
                </td>
                <td className={`${adminTd} whitespace-nowrap`}>
                  {formatDate(item.createdAt)}
                </td>
                <td className={adminTd}>
                  <OrderSummaryCell summary={item.orderSummary} />
                </td>
                <td className={adminTdRight}>
                  {item.userId ? (
                    <RowActions
                      user={item.userId}
                      source="checkout"
                      buildDraft={() =>
                        toOrderDraft(item.userId!, item.createdAt, items)
                      }
                      onOrderCreated={refetch}
                    />
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </AdminTable>
    </UnsuccessPageLayout>
  );
};

export default UnsuccessCheckoutComponent;
